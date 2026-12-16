/**
 * Session audit events for the detection layer. The audit is log-only: the
 * model-visible part of every interception is the deny/ask reason
 * materialized by the tools registry (or the post-execute feedback), and the
 * audit event carries the same rule facts so the decision can be reconstructed
 * from the session log. Never carries matched text — secret matches are
 * type-only.
 *
 * WRITE PATH (0.4.0). Since `@deepseek-ai/dsh-session-store` 0.2.3 the host
 * exposes `appendPluginRecord(session, type, data)`: an experimental plugin
 * record committed with the envelope's `ignorable: true` marker by
 * construction. `Session.append` still has no marker parameter for
 * non-surface event types on that line (verified 2026-12-09 against the
 * installed 0.2.3-alpha.4: the logged envelope drops the third argument), so
 * the record API is the only marker-capable surface. dsh-defend therefore
 * writes {@link DETECTION_RECORD} through that API on 0.2.3+ hosts; the
 * `plugin:` type prefix is part of the host's plugin-record grammar and is
 * what lets any reader skip the record it does not know.
 *
 * OLDER LINES. `0.1.x` and `0.2.0`–`0.2.2` have no marker-capable API: their
 * `Session.append` drops the options bag and the persistence read path
 * (`session-persistence/src/storage-contract.ts`) refuses unknown event types
 * unless the envelope marks them `ignorable`, so an unmarked write makes the
 * session unresumable. On those lines the runtime disables session-log audit
 * before the first append (peer-version pre-check; unresolvable versions fail
 * closed) with a one-time warning;
 * `detection.allowUnmarkedAudit: true` keeps the legacy
 * {@link DETECTION_EVENT} append for users who explicitly accept that risk.
 * The `defend/detection` type stays declared for that fallback and for logs
 * written by dsh-defend < 0.4.0 — newer builds never write it.
 * See https://github.com/PerryLink/dsh-defend/issues/2.
 * @module dsh-defend/events
 */

import type { DetectionAction, Family, Severity, Surface } from './detect/types.ts'

/** Compact per-match audit facts. Matched text and offsets never leave the scanner. */
export interface DetectionMatchSummary {
  ruleId: string
  family: Family
  category: string
  severity: Severity
  secretType?: string
}

/** Payload type of one detection audit event. */
export type DetectionEvent = {
  /** Where the scanned content entered the pipeline. */
  surface: Surface
  /** The rule that matched (stable upstream-derived id). */
  ruleId: string
  /** Detector family. */
  family: Family
  /** Upstream category the rule was ported from. */
  category: string
  /** Rule severity. */
  severity: Severity
  /** Secret subtype, present only for secret matches. */
  secretType?: string
  /** The decision taken on this match. */
  action: DetectionAction
  /** False when the surface was observed only after it became immutable (model output). */
  enforced?: boolean
  /** Whether the interception was approved (only when `action` is `ask`). */
  approved?: boolean
  /** Characters actually scanned. */
  scannedLength: number
  /** Whether the input exceeded the scan cap. */
  truncated: boolean
  /** Every match from the same scan (bounded, rule ids and type facts only). */
  matches?: readonly DetectionMatchSummary[]
  /** Tool whose arguments/result were scanned. */
  toolName?: string
  /** Tool-call identity for correlation with tool/call and tool/result events. */
  callId?: string
  /** Message source kind (`user`, `agent-instructions`, `runtime-context`, …). */
  sourceKind?: string
  /** Unique message source kinds represented in one scan. */
  sourceKinds?: readonly string[]
  /** Prompt section, context name, or other non-message source label. */
  source?: string
  /** Step position for message/context scans. */
  turn?: number
  step?: number
  /** Stable rule-pack identifier from the scanner module. */
  rulePackVersion?: string
  /** Installed DSH peer version that produced the event, when resolvable. */
  hostVersion?: string
}

declare module '@deepseek-ai/dsh-session/types' {
  interface PluginRecordMap {
    /**
     * One detection decision or scan hit recorded by the detection layer —
     * log-only audit, written through `appendPluginRecord` (which stamps the
     * envelope's `ignorable: true` marker). `action` is the decision taken
     * (`allow`/`ask`/`block`), `surface` the pipeline point that was scanned.
     */
    'plugin:dsh-defend/detection': DetectionEvent
  }

  interface SessionEventMap {
    /**
     * Retired audit type (dsh-defend < 0.4.0, or the
     * `detection.allowUnmarkedAudit: true` opt-in on pre-0.2.3 hosts). Hosts
     * without the plugin-record API cannot stamp `ignorable` here, so an
     * unmarked record makes the session unresumable on strict readers.
     * @deprecated use {@link DetectionEvent} through `plugin:dsh-defend/detection`.
     */
    'defend/detection': DetectionEvent
  }
}

/** The plugin-record audit type written on 0.2.3+ hosts (marker by construction). */
export const DETECTION_RECORD = 'plugin:dsh-defend/detection' as const

/** The retired audit type, kept for the `allowUnmarkedAudit` fallback and old logs. */
export const DETECTION_EVENT = 'defend/detection' as const

/**
 * `appendPluginRecord` narrowed to this plugin's audit record. The host stamps
 * `ignorable: true` internally; the return value (the record's seq) carries no
 * envelope to probe.
 */
export type PluginRecordAppend = (
  session: unknown,
  type: typeof DETECTION_RECORD,
  data: DetectionEvent,
) => unknown

/**
 * `Session.append` narrowed to the retired audit event. The options bag
 * exists only on host builds that expose the `ignorable` envelope-marker
 * surface (no released line so far); a pre-marker host accepts the call but
 * silently drops the third argument — the event is appended WITHOUT the
 * marker, which is exactly what breaks later resume on stricter hosts. The
 * runtime treats the marker as optional-but-probed on the pre-0.2.3 corridor:
 * see {@link isMarkedAuditEvent}.
 */
export type AuditAppend = (
  type: 'defend/detection',
  data: DetectionEvent,
  options?: { ignorable?: true },
) => unknown

/**
 * Whether an `append` call actually honored the `ignorable` marker: the
 * logged event returned by the host carries `ignorable === true` on
 * marker-aware builds and nothing on pre-marker builds. `false` (or any
 * non-event return) means the host dropped the marker and the event landed
 * unmarked — the runtime then degrades instead of polluting further logs.
 * @param result - the return value of the audit append.
 * @returns true only when the marker is present on the returned envelope.
 */
export function isMarkedAuditEvent(result: unknown): boolean {
  return typeof result === 'object' && result !== null && (result as { ignorable?: unknown }).ignorable === true
}
