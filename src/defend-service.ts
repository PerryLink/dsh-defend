/**
 * Public deterministic scanner service exposed as `ctx.defend`.
 *
 * A host plugin can call `ctx.defend.scan(...)` for its own content, or add a
 * synchronous text scanner (for example a domain-specific rule pack). External
 * scanners run beside the built-in Aho-Corasick/regex engine and feed the same
 * allow/ask/block policy.
 * @module dsh-defend/defend-service
 */

import {
  buildScanner,
  FAMILIES,
  RULE_PACK_VERSION,
  severityRank,
  type Family,
  type MatchInfo,
  type ScanOptions,
  type ScanReport,
  type Scanner,
  type Severity,
} from './detect/index.ts'
import type { Context } from '@deepseek-ai/cordis'

/** Context type carrying the `defend` service. */
export type DefendContext = Context

/** A synchronous detector contributed by another plugin. */
export interface DefendScanner {
  /** Stable unique id; use rule-id prefixes scoped to this id. */
  readonly id: string
  /**
   * Scan one text and return either a full report or just its bounded matches.
   * Must be synchronous and total (no I/O/network wait).
   */
  scan(text: string, options?: ScanOptions): ScanReport | readonly MatchInfo[]
}

/** Service exposed on the Cordis context as `ctx.defend`. */
export interface DefendService {
  /** Built-in rule/normalization version in audit records. */
  readonly rulePackVersion: string
  /** Scan text with built-in rules and every registered scanner. */
  scan(text: string, options?: ScanOptions): ScanReport
  /** Register a synchronous scanner; returns its disposer. */
  registerScanner(scanner: DefendScanner): () => void
  /** Ids of scanners currently registered by other plugins. */
  readonly scannerIds: readonly string[]
}

/** Optional diagnostics hook for scanner failures and invalid contributions. */
export interface DefendServiceOptions {
  readonly warn?: (message: string) => void
}

declare module '@deepseek-ai/cordis' {
  interface Context {
    defend: DefendService
  }
}

const VALID_FAMILIES = new Set<Family>(FAMILIES)
const VALID_SEVERITIES = new Set<Severity>(['low', 'medium', 'high', 'critical'])

function validMatch(match: unknown): match is MatchInfo {
  if (match === null || typeof match !== 'object') return false
  const candidate = match as Partial<MatchInfo>
  return typeof candidate.ruleId === 'string'
    && candidate.ruleId.length > 0
    && typeof candidate.category === 'string'
    && VALID_FAMILIES.has(candidate.family as Family)
    && VALID_SEVERITIES.has(candidate.severity as Severity)
}

function combinedReport(
  matches: readonly MatchInfo[],
  scannedLength: number,
  truncated: boolean,
): ScanReport {
  let severity: Severity | undefined
  for (const match of matches) {
    if (severityRank(match.severity) > severityRank(severity)) severity = match.severity
  }
  const families = FAMILIES.filter(family => matches.some(match => match.family === family))
  const only = matches[0]
  const confidence = matches.length === 0 ? 0
    : matches.some(match => match.family === 'secret') ? 1
      : matches.length >= 2 ? 0.9
        : (only?.severity === 'high' || only?.severity === 'critical') ? 0.7 : 0.5
  return {
    scannedLength,
    truncated,
    matches,
    severity,
    confidence,
    families,
  }
}

/** Build the built-in service with an empty external-scanner registry. */
export function createDefendService(options: DefendServiceOptions = {}): DefendService {
  const base: Scanner = buildScanner()
  const extras = new Map<string, DefendScanner>()
  const warn = (message: string): void => options.warn?.(message)

  return {
    rulePackVersion: RULE_PACK_VERSION,
    get scannerIds() {
      return [...extras.keys()]
    },
    registerScanner(scanner) {
      if (typeof scanner.id !== 'string' || scanner.id.trim() === '') {
        throw new TypeError('dsh-defend: scanner id must be a non-empty string')
      }
      if (extras.has(scanner.id)) {
        throw new Error(`dsh-defend: scanner "${scanner.id}" is already registered`)
      }
      extras.set(scanner.id, scanner)
      return () => {
        if (extras.get(scanner.id) === scanner) extras.delete(scanner.id)
      }
    },
    scan(text, options) {
      const report = base.scan(text, options)
      if (extras.size === 0) return report
      const matches = [...report.matches]
      const seen = new Set(matches.map(match => match.ruleId))
      let truncated = report.truncated
      for (const scanner of extras.values()) {
        let contribution: ScanReport | readonly MatchInfo[]
        try {
          contribution = scanner.scan(text, options)
        } catch {
          // Never echo the thrown value: a third-party scanner may include
          // scanned text (and therefore credentials) in its error message.
          warn(`dsh-defend: scanner "${scanner.id}" failed`)
          continue
        }
        let candidate: readonly MatchInfo[]
        if (Array.isArray(contribution)) {
          candidate = contribution as readonly MatchInfo[]
        } else if (contribution !== null && typeof contribution === 'object'
          && Array.isArray((contribution as ScanReport).matches)) {
          candidate = (contribution as ScanReport).matches
          if ((contribution as ScanReport).truncated) truncated = true
        } else {
          warn(`dsh-defend: scanner "${scanner.id}" returned an invalid report`)
          continue
        }
        for (const match of candidate) {
          if (!validMatch(match)) {
            warn(`dsh-defend: scanner "${scanner.id}" returned an invalid match`)
            continue
          }
          if (seen.has(match.ruleId)) continue
          seen.add(match.ruleId)
          matches.push(match)
        }
      }
      return combinedReport(matches, report.scannedLength, truncated)
    },
  }
}
