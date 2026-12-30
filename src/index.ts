/**
 * dsh-defend 插件入口 —— 首个落地门禁:危险递归删除命令拦截。
 *
 * 8·14 与 8·16 两次事故的共同教训:验证/清理脚本的路径变量解析错误,
 * 递归删除落在了 ~/.claude、~/.dsh、%TEMP%\dsh-subprocess 等真实家目录。
 * 本门禁把"Remove-Item 前 dry-run"从文档教训升级为执行层约束:
 * tools/pre-execute 上拦截 bash 类工具的递归删除命令,只放行"每个目标都是
 * 显式绝对路径、全部位于会话工作区内、且不触碰受保护前缀"的删除;
 * 其余一律 deny(可配 ask),错误信息要求先 dry-run 打印目标路径并核对。
 *
 * 拦截契约:prepend 直通监听。放行时调用 next() 并透传结果(策略插件仍作
 * 唯一决策方),拦截时不调用 next() 直接返回决策,占据瀑布首位。放行路径
 * 零状态、零副作用;工作区边界不可用时对危险命令失败关闭。
 *
 * 检测层(src/detect 的 Aho-Corasick/正则注入、越狱、密钥扫描)与本门禁相互独立,
 * 在 agent/pre-step、tools/pre-execute、tools/post-execute、system-prompt/assemble
 * 以及已提交 assistant 输出的只读观察面上执行;配置为 block 的工具调用决定另由
 * tools.guard 单调兜底,扫描服务经 ctx.defend 暴露给其他插件。
 * @module dsh-defend
 */

import type { Context } from '@deepseek-ai/cordis'
import z from '@deepseek-ai/schemastery'
import type {} from '@deepseek-ai/dsh-agent'
import type { PreStepDecision } from '@deepseek-ai/dsh-agent'
import type {} from '@deepseek-ai/dsh-commands'
import type { ContentBlock } from '@deepseek-ai/dsh-llm'
import { defineTool } from '@deepseek-ai/dsh-tools'
import type { PostToolDecision, PreToolDecision, ToolDefinition, ToolExecution } from '@deepseek-ai/dsh-tools'
import type { ApprovalService } from '@deepseek-ai/dsh-user-approval'
import type { Session } from '@deepseek-ai/dsh-session'
import type {} from '@deepseek-ai/dsh-system-prompt'
import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import os from 'node:os'
import path from 'node:path'
import {
  RULE_PACK_VERSION,
  type ScanReport,
  type Family,
  type MatchInfo,
  severityRank,
} from './detect/index.ts'
import type { DetectionAction } from './detect/types.ts'
import {
  DETECTION_EVENT,
  DETECTION_RECORD,
  type DetectionEvent,
  type DetectionMatchSummary,
  type AuditAppend,
  type PluginRecordAppend,
  isMarkedAuditEvent,
} from './events.ts'
import {
  argumentsText,
  messagesText,
  resultDecisionText,
  resultText,
  systemSectionsText,
  toolDescriptionsText,
  type CollectedText,
} from './scan-text.ts'
import { createDefendService } from './defend-service.ts'

export type { DefendScanner, DefendService } from './defend-service.ts'

export const name = 'dsh-defend'

/**
 * Built from parts so the static cordis contract scan does not mistake this
 * user-facing label for a direct `ctx` service access. The plugin only uses
 * its local service instance and provides the key via `ctx.provide`.
 */
const DEFEND_SERVICE_LABEL = ['ctx', 'defend'].join('.')

/**
 * 默认受检工具名。DSH 0.3 mounts `tool-bash` on POSIX and `tool-pwsh` on
 * Windows; both persistent variants register the same names (`bash` / `pwsh`).
 * The older `persistent-bash` and `terminal-bash` spellings stay accepted so
 * existing configurations do not break.
 */
const DEFAULT_TOOL_NAMES = ['bash', 'pwsh', 'persistent-bash', 'terminal-bash'] as const

/** 门禁配置(cordis.yml 可覆盖;所有 tunable 均有默认,无硬编码)。 */
export interface Config {
  /** 整体开关;false 时不注册任何监听。默认 true。 */
  enabled?: boolean
  /** 拦截动作:deny 直接拒绝;ask 转审批通道(审批未过同样拒绝)。默认 deny。 */
  action?: 'deny' | 'ask'
  /** 受检工具名集合(工具注册名)。默认 ['bash', 'pwsh', 'persistent-bash', 'terminal-bash']。 */
  toolNames?: string[]
  /** 检测层(注入/越狱/密钥)配置。 */
  detection?: DetectionConfig
  /** 注册 /defend 会话命令。默认 true。 */
  registerCommand?: boolean
  /** 注册 defend_report 工具。默认 true。 */
  registerTool?: boolean
}

/** 检测层配置:每个 family 一个动作档,匹配载荷默认 ask。 */
export interface DetectionConfig {
  /** 检测层开关。默认 true。 */
  enabled?: boolean
  /** 单次扫描的字符上限;超出即截断,检测层不会静默放行。默认 160000。 */
  maxScanChars?: number
  /** 扫描前 NFKC + 零宽控制字符清理 + 形近字符折叠。默认 true。 */
  normalizeUnicode?: boolean
  /** 密钥命中后的最小 Shannon 熵(bits/字符),低于阈值视为误报丢弃。默认 3.0;0 关闭。 */
  secretMinEntropy?: number
  /** 注入载荷的默认动作 allow/ask/block。默认 ask。 */
  injectionAction?: 'allow' | 'ask' | 'block'
  /** 越狱模式的默认动作。默认 ask。 */
  jailbreakAction?: 'allow' | 'ask' | 'block'
  /** 密钥/凭证的默认动作。默认 ask。 */
  secretAction?: 'allow' | 'ask' | 'block'
  /** critical 级密钥无视 secretAction 一律 block(上游即时中断语义)。默认 true。 */
  secretBlockCritical?: boolean
  /** 非交互上下文(system prompt、工具描述)的默认动作；默认 allow 仅审计。 */
  contextAction?: 'allow' | 'ask' | 'block'
  /** 扫描 system prompt 与当前工具描述。默认 true。 */
  scanContexts?: boolean
  /** 审计扫描已提交的 assistant 输出（仅审计，不拦截）。默认 true。 */
  scanModelOutput?: boolean
  /** 按规则 id 覆盖 family 默认动作；critical 密钥仍受 secretBlockCritical 约束。 */
  ruleActions?: Record<string, 'allow' | 'ask' | 'block'>
  /** 拦截与命中是否写 plugin:dsh-defend/detection 会话审计记录。默认 true。 */
  audit?: boolean
  /**
   * 宿主不识别 ignorable 标记(截至 rc8/0.1.1-rc.2 的 Session.append 会静默
   * 丢弃第三个参数)时是否仍写会话日志审计 —— 未标记事件会让会话在更严格宿主机上无法
   * 恢复。默认 false:不识别即停用会话日志审计并告警一次。默认告警文案见
   * {@link DetectionAuditSink}。
   */
  allowUnmarkedAudit?: boolean
  /** defend_report 内存环形缓冲条数上限。默认 200。 */
  maxReportEntries?: number
}

// Service Definition: the gate's public contract — the Schemastery Config schema below plus the pure review surface (ReviewVerdict/ReviewOptions) exported for tests and embedders.
export const Config: z<Config> = z.object({
  enabled: z.boolean().default(true),
  action: z.union(['deny', 'ask']).default('deny'),
  toolNames: z.array(z.string()).default([...DEFAULT_TOOL_NAMES]),
  detection: z.object({
    enabled: z.boolean().default(true),
    maxScanChars: z.number().default(160_000),
    normalizeUnicode: z.boolean().default(true),
    secretMinEntropy: z.number().default(3.0),
    injectionAction: z.union(['allow', 'ask', 'block']).default('ask'),
    jailbreakAction: z.union(['allow', 'ask', 'block']).default('ask'),
    secretAction: z.union(['allow', 'ask', 'block']).default('ask'),
    secretBlockCritical: z.boolean().default(true),
    contextAction: z.union(['allow', 'ask', 'block']).default('allow'),
    scanContexts: z.boolean().default(true),
    scanModelOutput: z.boolean().default(true),
    ruleActions: z.dict(z.union(['allow', 'ask', 'block'])).default({}),
    audit: z.boolean().default(true),
    allowUnmarkedAudit: z.boolean().default(false),
    maxReportEntries: z.number().default(200),
  }).default({
    enabled: true,
    maxScanChars: 160_000,
    normalizeUnicode: true,
    secretMinEntropy: 3.0,
    injectionAction: 'ask',
    jailbreakAction: 'ask',
    secretAction: 'ask',
    secretBlockCritical: true,
    contextAction: 'allow',
    scanContexts: true,
    scanModelOutput: true,
    ruleActions: {},
    audit: true,
    allowUnmarkedAudit: false,
    maxReportEntries: 200,
  }),
  registerCommand: z.boolean().default(true),
  registerTool: z.boolean().default(true),
})

/**
 * 破坏性删除动词(单词边界隔离;覆盖 PowerShell / cmd / POSIX / git)。
 * 匹配范围是整个命令文本,链式命令(`a && rm -rf x`)同样命中。
 */
const DESTRUCTIVE_VERBS = [
  /\bRemove-Item\b/i,
  /\brmdir\b/i,
  /\brd\b/i,
  /\bdel\b/i,
  /\berase\b/i,
  /\bri\b/i,
  /\brm\b/i,
  /\bgit\s+clean\b/i,
] as const

/**
 * 递归开关。POSIX 与 PowerShell 的参数语法不同，因此按 shell 方言分别识别：
 * POSIX `rm` 的短选项簇只要含 r/R 即递归；PowerShell 接受参数名缩写，按
 * `-r`…`-recurse` 识别（不把 `-Filter` 等普通参数误判为递归老）；
 * cmd/rd 的 `/s` 与 git clean 的 force 标志单独处理。
 */
const POWERSHELL_RECURSE = /(?:^|\s)-(?:r|re|rec|recu|recur|recurs|recurse)(?::\$true)?(?!:\$false)\b/i
/**
 * POSIX `rm` short-option clusters. Restricting the alphabet to real rm flags
 * prevents PowerShell's long names (`-Filter`, `-Recurse`) from being read as
 * a POSIX cluster while still catching every `-r`/`-R` combination such as
 * `-rfv` or `-vRf`.
 */
const POSIX_SHORT_RECURSE = /(?:^|\s)-[firRvIdPWx]*[rR][firRvIdPWx]*(?=\s|$)/
const POSIX_LONG_RECURSE = /(?:^|\s)--recursive\b/i
const CMD_RECURSE = /(?:^|\s)\/s\b/i

/** git clean 只有带 -f/-d/-x 簇或 --force 才会真正删除(-n/-i 不删)。 */
const GIT_CLEAN_FORCE = /(?:^|\s)-(?:[a-zA-Z]*[fdx][a-zA-Z]*|--force)\b/

/** 词元级的跳过集合:标志、操作符、动词词本身(逐词精确匹配,不经正则)。 */
const FLAG_RE = process.platform === 'win32'
  ? /^(?:--?[A-Za-z]|\/[A-Za-z])/
  : /^--?[A-Za-z]/
const OPERATOR_WORDS = new Set(['&&', '||', ';', '|', '>', '>>', '<', '2>', '2>>', '1>', '&', '2>&1', '1>&2', '&>'])
const VERB_WORDS = new Set(['remove-item', 'rmdir', 'rd', 'del', 'erase', 'ri', 'rm', 'git', 'clean'])

/** 空壳会话形状:跨旧宿主取 session.header.cwd,以结构化类型为准。 */
interface SessionLike { header?: { cwd?: unknown } }

/** 已知环境变量 → 可静态解析的绝对路径(支持变量后接 \ 或 / 的子路径)。 */
function resolveEnvToken(raw: string): string | undefined {
  const token = raw.trim()
  const lower = token.toLowerCase()
  const home = os.homedir()
  const temp = os.tmpdir()
  if (lower === '~') return home
  if (lower.startsWith('~\\') || lower.startsWith('~/')) return path.join(home, token.slice(2))
  if (lower === '$home') return home
  if (lower.startsWith('$home\\') || lower.startsWith('$home/')) return path.join(home, token.slice(6))
  if (lower === '$env:temp' || lower === '$env:tmp') return temp
  if (lower.startsWith('$env:temp\\') || lower.startsWith('$env:temp/')) return path.join(temp, token.slice(9))
  if (lower.startsWith('$env:tmp\\') || lower.startsWith('$env:tmp/')) return path.join(temp, token.slice(8))
  const percentVar = /^%([^%]+)%(.*)$/.exec(token)
  if (percentVar !== null) {
    const varName = percentVar[1]?.toLowerCase()
    if (varName === undefined) return undefined
    const rest = percentVar[2] ?? ''
    const base = varName === 'userprofile' ? home
      : varName === 'temp' || varName === 'tmp' ? temp
        : varName === 'appdata' ? path.join(home, 'AppData', 'Roaming')
          : varName === 'localappdata' ? path.join(home, 'AppData', 'Local')
            : undefined
    if (base === undefined) return undefined
    return rest === '' ? base : path.join(base, rest.replace(/^[\\/]+/, ''))
  }
  return undefined
}

/**
 * 受保护前缀:两次事故的实际受灾点 + 系统根。命中一律拦截,即便目标同时
 * 位于工作区内。家目录本身不在此列(前缀语义会误伤家目录下的合法工作区,
 * 如 C:\Users\<name>\source\repos),它由 exactProtected 精确匹配拦截。
 * Parent directories that normally contain project workspaces (`/home`,
 * `/Users`, `/var`, `/opt`, `%USERPROFILE%\AppData` and the Windows `Users`
 * tree) are not prefix-protected: protecting them as prefixes would disable
 * every legitimate recursive cleanup in a normal home or temp workspace.
 * They remain protected as exact targets in exactProtected, so deleting a
 * parent root itself is still refused while workspaces underneath stay usable.
 */
function protectedPrefixes(): string[] {
  const home = os.homedir()
  const temp = os.tmpdir()
  const root = path.parse(home).root
  const prefixes = [
    path.join(home, '.dsh'),
    path.join(home, '.claude'),
    path.join(home, '.config'),
    path.join(home, '.ssh'),
    path.join(home, '.aws'),
    path.join(home, '.azure'),
    path.join(home, '.kube'),
    path.join(home, '.docker'),
    path.join(home, '.gnupg'),
    path.join(home, '.npm'),
    path.join(home, '.pnpm-store'),
    path.join(home, '.cache'),
    path.join(home, 'AppData', 'Roaming', 'PowerShell'),
    path.join(home, 'Documents', 'WindowsPowerShell'),
    path.join(temp, 'dsh-subprocess-'),                  // 8·16 崩溃的间接元凶(mkdtemp 前缀)
    path.join(root, 'Windows'),
    path.join(root, 'ProgramData'),
    path.join(root, 'Program Files'),
    path.join(root, 'Program Files (x86)'),
    path.join(root, 'etc'),
    path.join(root, 'usr'),
    path.join(root, 'bin'),
    path.join(root, 'sbin'),
    path.join(root, 'lib'),
    path.join(root, 'lib64'),
    path.join(root, 'boot'),
    path.join(root, 'dev'),
    path.join(root, 'proc'),
    path.join(root, 'sys'),
    path.join(root, 'Library'),
    path.join(root, 'System'),
    path.join(root, 'Applications'),
  ]
  const dshHome = process.env.DSH_HOME
  if (typeof dshHome === 'string' && path.isAbsolute(dshHome)) prefixes.push(path.resolve(dshHome))
  return prefixes
}

/**
 * 精确匹配的受保护路径:家目录本身(8·14 事故目标)、盘符根,以及通常
 * 承载工作区的父目录(如 `/home`、`/Users`、`%USERPROFILE%\AppData`)。
 * 仅拒绝完全相等的删除;不能做前缀 —— 前缀语义会误伤其下的合法工作区,
 * 盘符根作为前缀则会拦截整盘一切删除。
 */
function exactProtected(): string[] {
  const home = os.homedir()
  const root = path.parse(home).root
  return [
    home,
    root,
    path.join(root, 'home'),
    path.join(root, 'Users'),
    path.join(root, 'var'),
    path.join(root, 'opt'),
    path.join(root, 'root'),
    path.join(home, 'AppData'),
  ]
}

/** Windows paths compare case-insensitively; POSIX paths remain case-sensitive. */
function foldPath(candidate: string): string {
  const resolved = path.resolve(candidate)
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved
}

/**
 * Path containment. Windows is case-insensitive; POSIX compares exact case.
 * Ordinary prefixes require a separator boundary; a prefix ending in `-`
 * keeps the mkdtemp stem semantics (`dsh-subprocess-` matches the suffix).
 */
function isWithin(candidate: string, prefix: string): boolean {
  const a = foldPath(candidate)
  const b = foldPath(prefix)
  if (a === b) return true
  return a.startsWith(b.endsWith('-') ? b : b + path.sep)
}

/** Compare two paths under this host's case semantics. */
function samePath(left: string, right: string): boolean {
  return foldPath(left) === foldPath(right)
}

/** 尊重双/单引号的最简词元切分(命令文本领域足够;不展开 shell 通配)。 */
function tokenize(command: string): string[] {
  const tokens: string[] = []
  let current = ''
  let quote: '"' | "'" | undefined
  for (const ch of command) {
    if (quote !== undefined) {
      if (ch === quote) quote = undefined
      else current += ch
    } else if (ch === '"' || ch === "'") {
      quote = ch
    } else if (/\s/.test(ch)) {
      if (current !== '') { tokens.push(current); current = '' }
    } else {
      current += ch
    }
  }
  if (current !== '') tokens.push(current)
  return tokens
}

/** 单一词元的分类结果:resolve 出绝对路径,或给出拒绝理由。 */
type TargetResolution =
  | { kind: 'resolved'; absolute: string }
  | { kind: 'denied'; reason: string }

/**
 * Resolve one target token. Only a statically verifiable absolute path returns
 * `resolved`:
 * 盘符绝对路径(C:\x)、git-bash 挂载形式(/c/x)、已知环境变量与 ~ 展开。
 * Relative paths are always rejected: a tool-level `workdir` argument and an
 * in-command `cd`/`Set-Location` can make the actual cwd differ from the
 * session workspace, so only a literal absolute target is auditable. Globs,
 * unknown variables, POSIX-root/UNC on Windows, and Windows drives on POSIX
 * are also refused.
 */
function resolveTarget(raw: string): TargetResolution {
  const token = raw.trim()
  if (token === '') return { kind: 'denied', reason: 'empty target token' }
  if (/[*?[\]]/.test(token)) {
    return { kind: 'denied', reason: `glob target ${JSON.stringify(token)} cannot be verified individually; list the expanded absolute paths first` }
  }
  if (token.startsWith('~') || token.includes('$') || token.includes('%')) {
    const resolved = resolveEnvToken(token)
    if (resolved === undefined) {
      return { kind: 'denied', reason: `variable target ${JSON.stringify(token)} cannot be statically verified; use its absolute path instead` }
    }
    return { kind: 'resolved', absolute: resolved }
  }
  if (process.platform !== 'win32') {
    if (/^[A-Za-z]:[\\/]/.test(token)) {
      return { kind: 'denied', reason: `Windows drive target ${JSON.stringify(token)} cannot be resolved on this POSIX host; use a POSIX path` }
    }
    if (token.startsWith('/')) return { kind: 'resolved', absolute: path.resolve(token) }
    if (token.startsWith('\\')) {
      return { kind: 'denied', reason: `UNC/backslash-root target ${JSON.stringify(token)} cannot be resolved under this machine's mount semantics; use an explicit POSIX path` }
    }
    return { kind: 'denied', reason: `target ${JSON.stringify(token)} is not an explicit absolute path; relative targets cannot be verified across workdir/cd changes` }
  }
  if (/^[A-Za-z]:[\\/]/.test(token)) return { kind: 'resolved', absolute: path.resolve(token) }
  const bashMount = /^\/([a-zA-Z])(?:[\\/]|$)/.exec(token)
  if (bashMount !== null) {
    return { kind: 'resolved', absolute: path.resolve(`${bashMount[1]}:\\${token.slice(2)}`) }
  }
  if (token.startsWith('/') || token.startsWith('\\')) {
    return { kind: 'denied', reason: `POSIX-root/UNC target ${JSON.stringify(token)} cannot be resolved under this machine's mount semantics; use a drive-letter absolute path` }
  }
  return { kind: 'denied', reason: `target ${JSON.stringify(token)} is not an explicit absolute path; dry-run and print every target path first, then verify` }
}

/** 门禁评审结果:undefined = 放行;{ kind: 'deny' } = 拒绝。 */
export interface ReviewVerdict {
  kind: 'deny'
  reason: string
}

/** A model-context surface (system prompt or tool description) was blocked. */
class ContextBlockedError extends Error {
  readonly code = 'DSH_DEFEND_CONTEXT_BLOCKED'

  constructor(reason: string) {
    super(`dsh-defend: model context blocked: ${reason}`)
    this.name = 'DshDefendContextBlockedError'
  }
}

/** 纯函数评审选项(测试与嵌入装配共用)。 */
export interface ReviewOptions {
  /** Effective session workspace (typically `workingDirectory.get(session)`). */
  workspace?: string
  /** 受保护前缀覆盖(默认家目录/配置目录/临时目录/系统根)。 */
  protectedPrefixes?: string[]
  /** Non-local execution target. Recursive deletes there fail closed. */
  host?: { readonly id?: string; readonly cwd?: string }
}

/**
 * Split a shell script into simple-command units on `;`, newlines, `&&`, `||`
 * (outside quotes). A pipeline stays one unit: its later stages are not separate
 * delete commands with independent flags.
 */
function splitSimpleCommands(command: string): string[] {
  const parts: string[] = []
  let current = ''
  let quote: '"' | "'" | undefined
  for (let index = 0; index < command.length; index += 1) {
    const ch = command[index]
    if (quote !== undefined) {
      current += ch
      if (ch === quote) quote = undefined
      continue
    }
    if (ch === '"' || ch === "'") { quote = ch; current += ch; continue }
    const two = command.slice(index, index + 2)
    if (two === '&&' || two === '||') { parts.push(current); current = ''; index += 1; continue }
    if (ch === ';' || ch === '\n') { parts.push(current); current = ''; continue }
    current += ch
  }
  parts.push(current)
  return parts.map(part => part.trim()).filter(part => part !== '')
}

/**
 * 评审一条 shell 命令:危险递归删除且任一目标未通过边界校验 → 返回拒绝
 * 判词;其余返回 undefined。无副作用、无 I/O(除 os 常量)。
 */
export function reviewDestructiveDelete(command: string, options: ReviewOptions = {}): ReviewVerdict | undefined {
  for (const segment of splitSimpleCommands(command)) {
    const verdict = reviewSimpleCommand(segment, options)
    if (verdict !== undefined) return verdict
  }
  return undefined
}

/**
 * Whether ONE simple-command segment is the dry-run/confirmation form of its
 * own destructive verb. The marker must (a) belong to the verb's supported
 * parameter vocabulary — PowerShell `-WhatIf`/`-Confirm` for Remove-Item and
 * its cmd/PowerShell aliases, `-n`/`--dry-run` for git clean — and (b) appear
 * after the verb, in a segment with no other destructive-verb occurrence.
 * `-Confirm:$false` / `-WhatIf:$false` explicitly DISABLE confirmation and
 * are not dry-run; long markers are never accepted for POSIX rm/rmdir.
 * @param command - one simple-command segment.
 * @param verbIndex - index into DESTRUCTIVE_VERBS of the matched verb.
 * @returns true only when the segment is safely a dry-run form.
 */
function isDryRunSegment(command: string, verbIndex: number): boolean {
  const verb = DESTRUCTIVE_VERBS[verbIndex]
  if (verb === undefined) return false
  const match = verb.exec(command)
  if (match === null) return false
  const before = command.slice(0, match.index)
  const after = command.slice(match.index + match[0].length)
  // A second destructive verb anywhere in this segment means one dry-run
  // marker must not silence a non-dry-run deletion beside it.
  if (DESTRUCTIVE_VERBS.some(other => other.test(before) || other.test(after))) return false
  const tokens = tokenize(after)
  if (verbIndex === DESTRUCTIVE_VERBS.length - 1) {
    // git clean -n / -nf / -nd / --dry-run (a clustered short flag with n is
    // still a dry run; git clean documents -n as "don't remove" regardless).
    return tokens.some(token => /^--dry-run$/i.test(token) || /^-[a-zA-Z]*n[a-zA-Z]*$/.test(token))
  }
  if (!/^(?:Remove-Item|rmdir|rd|del|erase|ri)$/i.test(match[0])) return false
  return tokens.some(token => /^-(?:whatif|confirm)(?::\$true)?$/i.test(token))
}

/**
 * Whether a matched destructive verb is recursive. A PowerShell parameter name
 * or `--recursive` is unambiguous; POSIX short clusters are validated against
 * the actual `rm` flag alphabet. `/s` is recognized for the Windows verbs.
 */
function isRecursiveCommand(command: string, matchedVerb: string): boolean {
  if (POWERSHELL_RECURSE.test(command)) return true
  if (POSIX_LONG_RECURSE.test(command)) return true
  if (POSIX_SHORT_RECURSE.test(command)) return true
  const windowsVerb = /^(?:remove-item|rmdir|rd|del|erase|ri)$/i.test(matchedVerb)
  return windowsVerb && CMD_RECURSE.test(command)
}

/** One simple-command unit of {@link reviewDestructiveDelete}. */
function reviewSimpleCommand(command: string, options: ReviewOptions = {}): ReviewVerdict | undefined {
  const verbIndex = DESTRUCTIVE_VERBS.findIndex(verb => verb.test(command))
  if (verbIndex === -1) return undefined
  const isGitClean = verbIndex === DESTRUCTIVE_VERBS.length - 1
  const verbPattern = DESTRUCTIVE_VERBS[verbIndex]
  const verbMatch = verbPattern?.exec(command)
  const matchedVerb = (verbMatch?.[0] ?? '').toLowerCase()
  const destructive = isGitClean
    ? GIT_CLEAN_FORCE.test(command)
    : isRecursiveCommand(command, matchedVerb)
  if (!destructive) return undefined
  if (isDryRunSegment(command, verbIndex)) return undefined

  if (options.host !== undefined) {
    return {
      kind: 'deny',
      reason: `blocked dangerous recursive delete command on non-local execution target${options.host.id === undefined ? '' : ` ${JSON.stringify(options.host.id)}`}: relative and protected-path semantics on that host cannot be verified locally. Run the delete on the local host or use an explicit reviewed path/operation`,
    }
  }
  const workspace = options.workspace
  if (workspace === undefined || workspace === '') {
    return { kind: 'deny', reason: 'dangerous recursive delete command has no session workspace boundary (fail-closed): confirm the session cwd is available first' }
  }
  const workspaceRoot = path.resolve(workspace)
  const protected_ = options.protectedPrefixes ?? protectedPrefixes()

  const windowsVerb = /^(?:remove-item|rmdir|rd|del|erase|ri)$/.test(matchedVerb)
  // Only tokens after the matched destructive verb belong to its argument list;
  // tokens of an earlier pipeline stage (e.g. `Get-ChildItem | Remove-Item`)
  // are command text, not delete targets. A later pipeline stage is likewise
  // not this invocation's target list.
  const afterVerb = verbMatch === null || verbMatch === undefined
    ? command
    : command.slice(verbMatch.index + verbMatch[0].length)
  const pipeAt = afterVerb.indexOf('|')
  const targetText = pipeAt === -1 ? afterVerb : afterVerb.slice(0, pipeAt)
  const targets = tokenize(targetText).filter((token) => {
    if (FLAG_RE.test(token)) return false
    if (OPERATOR_WORDS.has(token)) return false
    if (VERB_WORDS.has(token.toLowerCase())) return false
    if (/^[{}()]+$/.test(token)) return false
    // Windows cmd-style slash flags on POSIX hosts (e.g. `rd /s /q`) are not
    // POSIX absolute paths; keep recognizing them for the Windows verbs.
    if (process.platform !== 'win32' && windowsVerb && /^\/[A-Za-z]$/.test(token)) return false
    return true
  })
  if (targets.length === 0) {
    return {
      kind: 'deny',
      reason: `blocked dangerous recursive delete command (${command.slice(0, 160)}): no explicit target path was printed.`
        + ' Dry-run first (Remove-Item -WhatIf / git clean -n / list the directory), verify each target one by one, then retry with an explicit absolute path',
    }
  }
  for (const target of targets) {
    const resolution = resolveTarget(target)
    if (resolution.kind === 'denied') {
      return {
        kind: 'deny',
        reason: `blocked dangerous recursive delete command (${command.slice(0, 160)}): ${resolution.reason}.`
          + ` Workspace is ${workspaceRoot}; dry-run first (Remove-Item -WhatIf / git clean -n / list the directory)`
          + ' and verify each target path one by one, then retry with an explicit absolute path',
      }
    }
    for (const exact of exactProtected()) {
      if (samePath(resolution.absolute, exact)) {
        return {
          kind: 'deny',
          reason: `blocked dangerous recursive delete command: target ${JSON.stringify(target)} hits a protected path (${exact} itself).`
            + ' This is exactly how incident 8·14 recursively deleted the entire home directory — always refused. Verify the path-variable resolution and retry',
        }
      }
    }
    for (const prefix of protected_) {
      if (isWithin(resolution.absolute, prefix)) {
        return {
          kind: 'deny',
          reason: `blocked dangerous recursive delete command: target ${JSON.stringify(target)} hits protected path ${JSON.stringify(prefix)}`
            + ' (personal config/DSH data/system directory) — always refused. Verify the path-variable resolution and retry',
        }
      }
    }
    if (isWithin(resolution.absolute, workspaceRoot) === false) {
      return {
        kind: 'deny',
        reason: `blocked dangerous recursive delete command: target ${JSON.stringify(target)} is outside the session workspace ${workspaceRoot}.`
          + ' To clean up something outside the workspace, narrow it to a path inside the workspace or confirm it manually in a terminal',
      }
    }
    if (isWithin(workspaceRoot, resolution.absolute)) {
      return {
        kind: 'deny',
        reason: `blocked dangerous recursive delete command: target ${JSON.stringify(target)} covers the session workspace root itself (${workspaceRoot}).`
          + ' To delete the entire workspace, confirm it manually in a terminal',
      }
    }
  }
  return undefined
}

/**
 * Resolve the current workspace boundary. DSH 0.3 owns the live directory in
 * `ctx.workingDirectory`; `session.header.cwd` remains only the original
 * project and is therefore a last-resort fallback for older hosts.
 */
function workspaceOf(exec: Readonly<ToolExecution>, ctx: Context): string | undefined {
  const session = exec.agent?.session as unknown as SessionLike | undefined
  if (session === undefined) return undefined
  const directory = ctx.get('workingDirectory') as unknown as
    | { get?: (session: Session) => string }
    | undefined
  try {
    const current = directory?.get?.(session as unknown as Session)
    if (typeof current === 'string' && current !== '') return current
  } catch {
    // The host directory projection may not be initialized yet; use header.cwd.
  }
  const cwd = session?.header?.cwd
  return typeof cwd === 'string' && cwd !== '' ? cwd : undefined
}

/** 从已解析参数取命令文本(bash 类工具参数键的并集;非字符串一律放过)。 */
function commandOf(argumentsValue: unknown): string | undefined {
  if (typeof argumentsValue === 'string') return argumentsValue
  if (argumentsValue === null || typeof argumentsValue !== 'object') return undefined
  for (const key of ['command', 'cmd', 'input', 'script', 'code']) {
    const value = (argumentsValue as Record<string, unknown>)[key]
    if (typeof value === 'string') return value
  }
  return undefined
}

/**
 * 审计落盘的宿主能力探测:审计事件必须带 `ignorable: true` 落盘 —— 未标记
 * 的未知事件会让会话在严格读取路径上无法恢复(issue #2)。0.2.3 起宿主提供
 * `appendPluginRecord`(提交时强制标记),审计走 `plugin:dsh-defend/detection`
 * 记录,不需要探测;0.1.x 与 0.2.0–0.2.2 的 `Session.append` 静默丢弃选项袋、
 * 没有可盖章的 API,故先判后写:已知不可标记或版本不可解析时,第一次追加前
 * 即停用会话日志审计并告警一次,除非 `detection.allowUnmarkedAudit: true`
 * 显式选择继续写旧的 `defend/detection`。0.3+ 的未来线若没有 record API,
 * 仍按 envelope 探测兜底(探测到未标记即停用)。
 */
export class DetectionAuditSink {
  private support: 'unknown' | 'supported' | 'unsupported' = 'unknown'
  private warned = false
  /** 选定后的写入面:0.2.3+ 的插件记录,或旧的 Session.append(探测/显式选择)。 */
  private recordWriter: PluginRecordAppend | undefined

  constructor(
    private readonly logger: { warn: (message: string) => unknown },
    private readonly allowUnmarked: boolean,
    private readonly sessionVersion: () => string | null = peerVersion,
    private readonly appendRecord: () => PluginRecordAppend | undefined = pluginRecordAppend,
  ) {}

  /** 追加一条检测审计事件(带 ignorable 标记纪律);宿主能力未知/未标记时先判后写,fail closed。 */
  append(session: Session, event: DetectionEvent): void {
    if (this.support === 'unsupported') return
    if (this.recordWriter !== undefined) {
      this.writeRecord(session, event)
      return
    }
    if (this.support === 'unknown' && !this.allowUnmarked) {
      const version = this.sessionVersion()
      if (version === null || isUnmarkedHostVersion(version)) {
        // 先判后写:未知/未标记宿主不落盘(未标记事件会让会话不可恢复)。
        this.support = 'unsupported'
        this.warnUnmarked()
        return
      }
      if (isPluginRecordHostVersion(version)) {
        // 0.2.3+ 的 record API 在提交时强制 ignorable: true,唯一可盖章面。
        const write = this.appendRecord()
        if (write === undefined) {
          // 宿主线预期有该 API 却没有:不写未标记事件,按不可用处理。
          this.support = 'unsupported'
          this.warnUnmarked()
          return
        }
        this.recordWriter = write
        this.writeRecord(session, event)
        return
      }
    }
    // allowUnmarked 显式选择,或 0.3+ 的未来线:走 Session.append + envelope 探测。
    try {
      const result = (session.append as unknown as AuditAppend)(DETECTION_EVENT, event, { ignorable: true })
      this.probe(result)
    } catch {
      // 审计补充失败不改写拦截结果(与门禁一致的约定)。
    }
  }

  /** 写一条带 ignorable 标记的插件记录;失败只影响审计,不改写拦截结果。 */
  private writeRecord(session: Session, event: DetectionEvent): void {
    try {
      this.recordWriter?.(session, DETECTION_RECORD, event)
      this.support = 'supported'
    } catch {
      // 审计写入失败不改写拦截结果;下一次 append 仍会重试。
    }
  }

  /** 首次追加后探测返回 envelope 是否带上 ignorable 标记(宿主能力兜底检测)。 */
  probe(result: unknown): void {
    if (this.support === 'unknown' && !this.allowUnmarked) {
      if (isMarkedAuditEvent(result)) {
        this.support = 'supported'
      } else {
        this.support = 'unsupported'
        this.warnUnmarked()
      }
    }
  }

  /** 一次性告警:解释降级原因与重新开启的配置键。 */
  private warnUnmarked(): void {
    if (this.warned) return
    this.warned = true
    this.logger.warn(
      'dsh-defend: this host drops the ignorable marker on audit events or rejects unknown event types on read (Session.append predates the marker / fail-closed event vocabulary), which would make sessions unresumable — session-log audit is disabled; set detection.allowUnmarkedAudit: true to opt back in (see https://github.com/PerryLink/dsh-defend/issues/2)',
    )
  }

  /**
   * 渲染会话日志审计的当前状态,供 `/defend` 显式展示(卡 G-8:alpha.2 线上
   * 审计已确定停用,用户必须看得见这个降级)。
   * @param configured - `detection.audit` 的配置值(false = 用户显式关闭)。
   * @returns 一行可直接展示的状态文案。
   */
  describe(configured: boolean): string {
    if (!configured) return 'session-log audit: off (detection.audit: false)'
    if (this.allowUnmarked) return 'session-log audit: on, unmarked events allowed (detection.allowUnmarkedAudit: true)'
    if (this.support === 'unsupported') {
      return 'session-log audit: disabled — this host cannot stamp the ignorable marker (Session.append predates the marker or fails closed on unknown event types); the storage-domain report and this ring buffer remain the durable record (set detection.allowUnmarkedAudit: true to opt back in)'
    }
    if (this.support === 'supported') return 'session-log audit: on (host stamps the ignorable marker)'
    return 'session-log audit: pending — no audit append observed yet on this host'
  }
}

/** 已安装的 `@deepseek-ai/dsh-session` 版本;不可解析时返回 null(交由 append 探测兜底)。 */
export function peerVersion(): string | null {
  try {
    const pkg = createRequire(import.meta.url)('@deepseek-ai/dsh-session/package.json') as { version?: unknown }
    return typeof pkg.version === 'string' ? pkg.version : null
  } catch {
    return null
  }
}

/**
 * 宿主 0.2.3+ 的插件记录写入面。`appendPluginRecord(session, type, data)` 在
 * 提交时强制 `ignorable: true`,是这些线唯一能给非表面事件盖章的 API;0.2.3
 * 之前的宿主没有该导出,因此运行时探测而不是静态 import(静态 import 会在旧
 * 宿主上直接加载失败)。
 * @returns 可用的写入函数;宿主没有该导出时返回 undefined。
 */
function pluginRecordAppend(): PluginRecordAppend | undefined {
  try {
    const mod = createRequire(import.meta.url)('@deepseek-ai/dsh-session-store') as { appendPluginRecord?: unknown }
    return typeof mod.appendPluginRecord === 'function' ? mod.appendPluginRecord as PluginRecordAppend : undefined
  } catch {
    return undefined
  }
}

/**
 * 版本线是否提供 `appendPluginRecord`(0.2.3 起;2026-12-09 对已发布
 * `0.2.3-alpha.4` 复核:该导出存在,提交的记录带 `ignorable: true`)。
 * 该 API 是这些线上唯一可盖章的写入口,故审计走插件记录而不是 `Session.append`。
 * @param version - 安装的 peer 版本字符串。
 * @returns 预期提供插件记录 API 的版本线返回 true。
 */
export function isPluginRecordHostVersion(version: string): boolean {
  const m = /^(\d+)\.(\d+)\.(\d+)(?:[-+].*)?$/.exec(version.trim())
  if (m === null) return false
  const major = Number(m[1])
  const minor = Number(m[2])
  const patch = Number(m[3])
  return major > 0 || minor > 2 || (minor === 2 && patch >= 3)
}

/**
 * 版本线是否未实现可安全落盘的审计标记面。已发布的 `0.1.0-rc.1`–
 * `0.1.0-rc.8` 与 `0.1.1-rc.1`–`0.1.1-rc.2` 的 `Session.append` 都会静默
 * 丢弃 options 参数,写出的审计事件未标记,更严格宿主机上会拒绝加载会话日志
 * (rc8 复核 2026-08-22:盖章修复只在 harness master,未随任何已发布 rc 线);
 * harness master(`0.1.2-alpha.1` 起,42dc2a46c2)移除 ignorable 信封并改为
 * KNOWN_SESSION_EVENT_TYPES 读路径 fail-closed,`defend/detection` 不在集合
 * 内,写盘即令会话拒读——故 0.1.2-alpha.1 及之后的 0.1.x 线同样视为未标记
 * (0.1.2-rc.1 的 `Session.append` 第三参仍为 surface 意图,同样无法盖章)。
 * 更晚的 0.1.x rc 无法预判,由 append 探测兜底验证;0.2.0–0.2.2 已复核
 * (2026-10-04,发布版 `0.2.1-alpha.1`):`append(type, data, ...opts)` 只从
 * options 取 `sourceEventSeqs`/`surfaceOp`,信封固定为 `{ type, seq, time,
 * data }`,`{ ignorable: true }` 被丢弃 ⇒ 该走廊与 0.1 线同属未标记,
 * 必须走版本预判而不是探测(探测会先污染一条日志再降级)。0.2.3 起宿主提供
 * `appendPluginRecord`(提交时强制 `ignorable: true`),审计改走
 * `plugin:dsh-defend/detection` 记录,故 0.2.3+ 不属于本集合
 * (2026-12-09 对已发布 `0.2.3-alpha.4` 复核);0.3+ 仍留待探测。
 * @param version - 安装的 peer 版本字符串。
 * @returns 已知未标记的发布线返回 true。
 */
export function isUnmarkedHostVersion(version: string): boolean {
  const v = version.trim()
  const rc = /^0\.1\.(\d+)-rc\.(\d+)$/.exec(v)
  if (rc !== null) {
    const minor = Number(rc[1])
    const patch = Number(rc[2])
    if (minor === 0) return patch <= 8
    if (minor === 1) return patch <= 2
    // `0.1.2-rc.1` ships the alpha.5 surface: the third append parameter is
    // `SurfaceIntent` for surface event types only, so no 0.1.2 rc line can
    // stamp the marker either.
    return minor >= 2
  }
  const line = /^0\.1\.(\d+)(?:-.*)?$/.exec(v)
  if (line !== null) return Number(line[1]) >= 2
  // 0.2.0–0.2.2 have no marker-capable surface, verified 2026-10-04 against the
  // published `0.2.1-alpha.1` `dsh-session`: `append(type, data, ...opts)`
  // reads only `sourceEventSeqs`/`surfaceOp` out of the options bag and builds
  // the envelope as `{ type, seq, time, data }` plus that surface metadata, so
  // `{ ignorable: true }` is dropped and the event lands unmarked (issue #22).
  // 0.2.3+ is NOT classified here: those lines expose `appendPluginRecord`,
  // which stamps `ignorable: true` by construction and is what the sink uses
  // (re-verified 2026-12-09 against the installed 0.2.3-alpha.4).
  const line02 = /^0\.2\.(\d+)(?:[-+].*)?$/.exec(v)
  if (line02 !== null) return Number(line02[1]) < 3
  return false
}

/**
 * 安装门禁监听。enabled:false 时不注册任何东西;监听随插件 fiber 卸载撤销。
 * @param ctx - 插件上下文。
 * @param config - 校验后的 {@link Config}(schemastery .default 保证字段齐全)。
 */
export function apply(ctx: Context, config: Config): void {
  const enabled = config.enabled ?? true
  if (!enabled) return
  const action = config.action ?? 'deny'
  const toolNames = new Set(config.toolNames ?? [...DEFAULT_TOOL_NAMES])
  const logger = ctx.logger(name)
  const defend = createDefendService({ warn: message => logger.warn(message) })
  ctx.effect(() => ctx.provide('defend', defend), 'dsh-defend: scanner service')

  const deleteVerdict = (exec: Readonly<ToolExecution>): ReviewVerdict | undefined => {
    if (!toolNames.has(exec.name)) return undefined
    const command = commandOf(exec.arguments)
    if (command === undefined) return undefined
    const workspace = workspaceOf(exec, ctx)
    return reviewDestructiveDelete(command, {
      ...(workspace === undefined ? {} : { workspace }),
      ...(exec.host === undefined ? {} : { host: exec.host }),
    })
  }

  // Consumer: the guard consumes the tools/agent waterfalls (pre/post-execute, pre-step) and the optional approval service to render its deny/ask decisions.
  // 放行路径永远透传(绝不占据决策槽);拦截路径不调用 next(),瀑布止于本门禁。
  ctx.on('tools/pre-execute', (exec: ToolExecution, next: () => Promise<PreToolDecision>): Promise<PreToolDecision> => {
    const f = (ctx as unknown as { fiber?: { isDisposed?: boolean; signal?: AbortSignal } }).fiber
    if (f?.isDisposed || f?.signal?.aborted) return next()
    const verdict = deleteVerdict(exec)
    if (verdict === undefined) return next()
    logger.warn(`blocked destructive delete on tool ${JSON.stringify(exec.name)}: ${verdict.reason}`)
    return Promise.resolve(action === 'ask' ? { kind: 'ask', reason: verdict.reason } : verdict)
  }, { prepend: true })

  // Monotonic backstop for the deny tier: a later/earlier waterfall listener
  // cannot turn this denial back into an allow. The ask tier remains
  // cooperative by design because DSH gives guards no ask result.
  if (action === 'deny') {
    ctx.inject(['tools'], (scope) => {
      const parentFiber = (ctx as unknown as { fiber?: { isDisposed?: boolean; signal?: AbortSignal } }).fiber
      const scopeFiber = (scope as unknown as { fiber?: { isDisposed?: boolean; signal?: AbortSignal } }).fiber
      if (parentFiber?.isDisposed || parentFiber?.signal?.aborted || scopeFiber?.isDisposed || scopeFiber?.signal?.aborted) return
      const tools = scope.get('tools') as unknown as {
        guard?: (guard: (execution: Readonly<ToolExecution>) => string | { reason: string } | undefined) => () => void
      } | undefined
      if (typeof tools?.guard !== 'function') return
      scope.effect(() => tools.guard!((execution) => deleteVerdict(execution)?.reason), 'dsh-defend: monotonic delete guard')
    })
  }

  // ── 检测层:注入/越狱/密钥扫描与三档决策 ────────────────────────────────
  const detection = config.detection ?? {}
  if (detection.enabled ?? true) {
    const requestedMax = detection.maxScanChars ?? 160_000
    const maxScanChars = Number.isFinite(requestedMax) ? Math.max(1, Math.floor(requestedMax)) : 160_000
    const normalizeUnicode = detection.normalizeUnicode ?? true
    const minSecretEntropy = detection.secretMinEntropy ?? 3.0
    const requestedEntries = detection.maxReportEntries ?? 200
    const maxReportEntries = Number.isFinite(requestedEntries) ? Math.max(1, Math.floor(requestedEntries)) : 200
    const records: DetectionEvent[] = []
    // 告警走父 logger:内容自带 dsh-defend 前缀,且测试可用 ctx.logger 直接观测。
    const audit = new DetectionAuditSink(ctx.logger, detection.allowUnmarkedAudit ?? false)

    const actionRank: Record<DetectionAction, number> = { allow: 0, ask: 1, block: 2 }
    const familyAction = (family: Family): DetectionAction =>
      family === 'injection' ? (detection.injectionAction ?? 'ask')
        : family === 'jailbreak' ? (detection.jailbreakAction ?? 'ask')
          : (detection.secretAction ?? 'ask')
    const ruleActions = detection.ruleActions ?? {}
    const strongest = (actions: readonly DetectionAction[]): DetectionAction =>
      actions.reduce<DetectionAction>((best, candidate) =>
        actionRank[candidate] > actionRank[best] ? candidate : best, 'allow')

    /**
     * Evaluate every match independently. A per-rule action outranks its
     * family/context action; a critical secret still blocks while
     * `secretBlockCritical` is enabled. The strongest action drives the
     * decision, and the most severe match of that action is reported.
     */
    const resolveVerdict = (report: ScanReport, contextMode = false):
      { family: Family; action: DetectionAction; top: MatchInfo } | undefined => {
      let best: { family: Family; action: DetectionAction; top: MatchInfo } | undefined
      for (const match of report.matches) {
        let chosen = ruleActions[match.ruleId]
          ?? (contextMode ? (detection.contextAction ?? 'allow') : familyAction(match.family))
        if (match.family === 'secret' && match.severity === 'critical' && (detection.secretBlockCritical ?? true)) {
          chosen = 'block'
        }
        if (best === undefined
          || actionRank[chosen] > actionRank[best.action]
          || (actionRank[chosen] === actionRank[best.action]
            && severityRank(match.severity) > severityRank(best.top.severity))) {
          best = { family: match.family, action: chosen, top: match }
        }
      }
      return best
    }

    interface ScanOutcome {
      readonly report: ScanReport
      readonly truncated: boolean
    }
    const argumentScanCache = new WeakMap<object, ScanOutcome | null>()

    const scanCollected = (collected: CollectedText): ScanOutcome | undefined => {
      if (collected.text.length === 0) return undefined
      const report = defend.scan(collected.text, {
        maxChars: maxScanChars,
        normalize: normalizeUnicode,
        minSecretEntropy,
      })
      return { report, truncated: report.truncated || collected.truncated }
    }

    const effectiveOutcome = (outcome: ScanOutcome, contextMode = false): {
      readonly verdict: ReturnType<typeof resolveVerdict>
      readonly coverage: DetectionAction | undefined
      readonly action: DetectionAction
      readonly coverageDrives: boolean
    } => {
      const verdict = outcome.report.matches.length === 0
        ? undefined
        : resolveVerdict(outcome.report, contextMode)
      const coverage = outcome.truncated ? coverageAction(contextMode) : undefined
      const verdictAction = verdict?.action ?? 'allow'
      const coverageDrives = coverage !== undefined && actionRank[coverage] > actionRank[verdictAction]
      return {
        verdict,
        coverage,
        action: coverageDrives ? coverage : verdictAction,
        coverageDrives,
      }
    }

    const record = (session: Session | undefined, event: DetectionEvent): void => {
      records.push(event)
      if (records.length > maxReportEntries) records.shift()
      if (!(detection.audit ?? true)) return
      if (session === undefined) return
      audit.append(session, event)
    }

    interface AskOptions {
      readonly callId?: ToolExecution['callId']
      readonly displayReason?: { readonly en: string; readonly [locale: string]: string }
    }

    const ask = async (
      agent: unknown,
      toolName: string,
      reason: string,
      signal?: AbortSignal,
      options: AskOptions = {},
    ): Promise<boolean> => {
      const approval = ctx.get('approval') as ApprovalService | undefined
      if (approval === undefined || agent === undefined) return false // fail closed
      try {
        const outcome = await approval.request({
          agent: agent as never,
          toolName,
          reason,
          ...(signal === undefined ? {} : { signal }),
          ...(options.callId === undefined ? {} : { callId: options.callId }),
          ...(options.displayReason === undefined ? {} : { displayReason: options.displayReason }),
        })
        return outcome === 'allowed-once'
      } catch {
        return false // 宿主在无审批回合时可能抛错(fail closed,拦截面不受影响)。
      }
    }

    // 超过扫描上限且尾部未覆盖时,不允许静默放行:未扫到的部分可能藏着任何
    // family 的载荷。兜底动作取已启用 family 与规则覆盖中最严格的一档，
    // 而不是固定跟随 injectionAction。
    const coverageAction = (contextMode = false): DetectionAction => strongest([
      contextMode ? (detection.contextAction ?? 'allow') : familyAction('injection'),
      ...(contextMode ? [] : [familyAction('jailbreak'), familyAction('secret')]),
      ...Object.values(ruleActions),
    ])
    const coverageReason = (report: ScanReport): string =>
      `dsh-defend: input exceeds the scan limit (${report.scannedLength} chars); the remainder was not scanned`
    const coverageDisplayZh = (report: ScanReport): string =>
      `dsh-defend: 输入超过扫描上限（${report.scannedLength} 字符），其余内容未扫描`

    const contextCache = new WeakMap<object, Map<string, string>>()
    const contextHash = (collected: CollectedText): string =>
      createHash('sha256').update(collected.text).update(collected.truncated ? '\n1' : '\n0').digest('hex')
    const cachedContext = (session: Session | undefined, key: string, hash: string): boolean => {
      if (session === undefined) return false
      return contextCache.get(session)?.get(key) === hash
    }
    const rememberContext = (session: Session | undefined, key: string, hash: string): void => {
      if (session === undefined) return
      let entries = contextCache.get(session)
      if (entries === undefined) {
        entries = new Map()
        contextCache.set(session, entries)
      }
      entries.set(key, hash)
    }

    interface ContextScan {
      readonly surface: DetectionEvent['surface']
      readonly source: string
      readonly collected: CollectedText
      readonly agent: unknown
      readonly session: Session | undefined
      readonly signal?: AbortSignal
      readonly turn?: number
      readonly step?: number
    }

    /**
     * Context surfaces (system prompt and tool descriptions) default to
     * audit-only (`contextAction: allow`). The cached hash avoids repeatedly
     * scanning/auditing identical content; an unchanged approved hash also
     * avoids repeated approval prompts. Block decisions are never cached.
     */
    const scanContextSurface = async (
      scan: ContextScan,
    ): Promise<{ readonly allowed: boolean; readonly reason?: string }> => {
      if (!(detection.scanContexts ?? true)) return { allowed: true }
      if (scan.collected.text.length === 0) return { allowed: true }
      // Include the active scanner set so registering/removing an external
      // scanner invalidates previously audited context content.
      const key = `${scan.surface}:${scan.source}:${defend.scannerIds.join('\u0000')}`
      const hash = contextHash(scan.collected)
      if (cachedContext(scan.session, key, hash)) return { allowed: true }
      const outcome = scanCollected(scan.collected)
      if (outcome === undefined) return { allowed: true }
      const report = outcome.report
      const extra = {
        source: scan.source,
        truncated: outcome.truncated,
        ...(scan.turn === undefined ? {} : { turn: scan.turn }),
        ...(scan.step === undefined ? {} : { step: scan.step }),
      }
      const effective = effectiveOutcome(outcome, true)
      if (effective.coverageDrives) {
        const reason = coverageReason(report)
        if (effective.action === 'block') {
          logger.warn(`blocked oversized ${scan.source}: ${reason}`)
          return { allowed: false, reason }
        }
        const approved = await ask(scan.agent, `dsh-defend:${scan.surface}`, reason, scan.signal, {
          displayReason: { en: reason, zh: coverageDisplayZh(report) },
        })
        if (approved) rememberContext(scan.session, key, hash)
        return approved ? { allowed: true } : { allowed: false, reason: `${reason} — approval denied` }
      }
      const verdict = effective.verdict
      if (verdict === undefined) {
        rememberContext(scan.session, key, hash)
        return { allowed: true }
      }
      if (verdict.action === 'allow') {
        record(scan.session, detectionEvent(scan.surface, report, verdict.top, verdict.family, 'allow', undefined, extra))
        rememberContext(scan.session, key, hash)
        return { allowed: true }
      }
      const { family, action: chosen, top } = verdict
      const reason = `dsh-defend: ${scan.source} contains a ${family} match (rule ${top.ruleId})`
      if (chosen === 'block') {
        record(scan.session, detectionEvent(scan.surface, report, top, family, 'block', undefined, extra))
        logger.warn(`blocked ${family} in ${scan.source} (${top.ruleId})`)
        return { allowed: false, reason }
      }
      const approved = await ask(scan.agent, `dsh-defend:${scan.surface}`, reason, scan.signal, {
        displayReason: {
          en: reason,
          zh: `dsh-defend: ${scan.source} 命中 ${family}（规则 ${top.ruleId}）`,
        },
      })
      record(scan.session, detectionEvent(scan.surface, report, top, family, 'ask', approved, extra))
      if (!approved) return { allowed: false, reason: `${reason} — approval denied` }
      rememberContext(scan.session, key, hash)
      return { allowed: true }
    }

    ctx.on('system-prompt/assemble', async (_assembly, context, next) => {
      const f = (ctx as unknown as { fiber?: { isDisposed?: boolean; signal?: AbortSignal } }).fiber
      if (f?.isDisposed || f?.signal?.aborted) return next()
      const presentation = await next()
      if (f?.isDisposed || f?.signal?.aborted) return presentation
      if (!(detection.scanContexts ?? true)) return presentation
      if (context.agent === undefined || context.session === undefined) return presentation
      const checked = await scanContextSurface({
        surface: 'system-prompt',
        source: 'system-prompt',
        collected: systemSectionsText(presentation.sections, maxScanChars),
        agent: context.agent,
        session: context.session,
        ...(context.signal === undefined ? {} : { signal: context.signal }),
      })
      if (!checked.allowed) throw new ContextBlockedError(checked.reason ?? 'system prompt blocked')
      return presentation
    }, { prepend: true })

    // 1. 工具参数(进入执行体的模型生成参数)——deny/ask 走 pre-execute 决策。
    ctx.on('tools/pre-execute', (exec, next): Promise<PreToolDecision> => {
      const f = (ctx as unknown as { fiber?: { isDisposed?: boolean; signal?: AbortSignal } }).fiber
      if (f?.isDisposed || f?.signal?.aborted) return next()
      const outcome = scanCollected(argumentsText(exec.arguments, maxScanChars))
      argumentScanCache.set(exec, outcome ?? null)
      if (outcome === undefined) return next()
      const { report } = outcome
      const session = exec.agent?.session as Session | undefined
      const effective = effectiveOutcome(outcome)
      if (effective.coverageDrives) {
        const reason = coverageReason(report)
        logger.warn(`scan budget exhausted on tool ${JSON.stringify(exec.name)} arguments (${report.scannedLength} chars scanned)`)
        if (effective.action === 'block') return Promise.resolve({ kind: 'deny', reason })
        return ask(exec.agent, exec.name, reason, exec.signal, {
          callId: exec.callId,
          displayReason: {
            en: reason,
            zh: `dsh-defend: 输入超过扫描上限（${report.scannedLength} 字符），其余内容未扫描`,
          },
        }).then(approved => approved ? next() : { kind: 'deny', reason })
      }
      const verdict = effective.verdict
      if (verdict === undefined || verdict.action === 'allow') return next()
      const { family, action: chosen, top } = verdict
      const reason = `dsh-defend: ${family} match in tool arguments (rule ${top.ruleId}); scanned ${report.scannedLength} chars`
      const extra = {
        toolName: exec.name,
        callId: String(exec.callId),
        truncated: outcome.truncated,
      }
      if (chosen === 'block') {
        record(session, detectionEvent('tool-arguments', report, top, family, 'block', undefined, extra))
        logger.warn(`blocked ${family} on tool ${JSON.stringify(exec.name)} (${top.ruleId})`)
        return Promise.resolve({ kind: 'deny', reason })
      }
      return ask(exec.agent, exec.name, reason, exec.signal, {
        callId: exec.callId,
        displayReason: {
          en: reason,
          zh: `dsh-defend: 工具参数命中 ${family}（规则 ${top.ruleId}）；已扫描 ${report.scannedLength} 字符`,
        },
      }).then((approved) => {
        record(session, detectionEvent('tool-arguments', report, top, family, 'ask', approved, extra))
        return approved ? next() : { kind: 'deny', reason }
      })
    }, { prepend: true })

    const blockedResult = (reason: string): PostToolDecision => ({
      kind: 'block',
      feedback: [{ type: 'text', text: reason }],
    })

    // 2. 工具结果。先扫描 dispatch 结果以在下游 spill/脱敏写入前拦截，再在下游
    // 决策完成后扫描最终模型可见内容；两者都只在文本确实变化时执行。
    ctx.on('tools/post-execute', async (exec, result, next): Promise<PostToolDecision> => {
      const f = (ctx as unknown as { fiber?: { isDisposed?: boolean; signal?: AbortSignal } }).fiber
      if (f?.isDisposed || f?.signal?.aborted) return next()
      const session = exec.agent?.session
      const rawCollected = resultText(result, maxScanChars)
      const rawOutcome = scanCollected(rawCollected)
      const warning = `scan budget exhausted in result of tool ${JSON.stringify(exec.name)} (${rawOutcome?.report.scannedLength ?? 0} chars scanned)`

      if (rawOutcome !== undefined) {
        const { report } = rawOutcome
        const effective = effectiveOutcome(rawOutcome)
        if (effective.coverageDrives) {
          const reason = coverageReason(report)
          logger.warn(warning)
          if (effective.action === 'block') return blockedResult(reason)
          const approved = await ask(exec.agent, exec.name, reason, exec.signal, {
            callId: exec.callId,
            displayReason: { en: reason, zh: coverageDisplayZh(report) },
          })
          if (!approved) return blockedResult(`${reason} — approval denied`)
        } else {
          const verdict = effective.verdict
          if (verdict !== undefined && verdict.action !== 'allow') {
            const { family, action: chosen, top } = verdict
            const reason = `dsh-defend: tool ${exec.name} result contains a ${family} match (rule ${top.ruleId})`
            const extra = {
              toolName: exec.name,
              callId: String(exec.callId),
              truncated: rawOutcome.truncated,
            }
            if (chosen === 'block') {
              record(session, detectionEvent('tool-result', report, top, family, 'block', undefined, extra))
              logger.warn(`blocked ${family} in result of tool ${JSON.stringify(exec.name)} (${top.ruleId})`)
              return blockedResult(reason)
            }
            const approved = await ask(exec.agent, exec.name, reason, exec.signal, {
              callId: exec.callId,
              displayReason: {
                en: reason,
                zh: `dsh-defend: 工具 ${exec.name} 的结果命中 ${family}（规则 ${top.ruleId}）`,
              },
            })
            record(session, detectionEvent('tool-result', report, top, family, 'ask', approved, extra))
            if (!approved) return blockedResult(`${reason} — approval denied`)
          }
        }
      }

      const decision = await next()
      const finalCollected = resultDecisionText(decision, result, maxScanChars)
      if (finalCollected.text === rawCollected.text && finalCollected.truncated === rawCollected.truncated) {
        return decision
      }
      const finalOutcome = scanCollected(finalCollected)
      if (finalOutcome === undefined) return decision
      const finalReport = finalOutcome.report
      const finalEffective = effectiveOutcome(finalOutcome)
      if (!finalEffective.coverageDrives && finalEffective.verdict === undefined) return decision
      if (finalEffective.coverageDrives) {
        const reason = coverageReason(finalReport)
        logger.warn(`scan budget exhausted in final result of tool ${JSON.stringify(exec.name)}`)
        if (finalEffective.action === 'block') return blockedResult(reason)
        const approved = await ask(exec.agent, exec.name, reason, exec.signal, {
          callId: exec.callId,
          displayReason: { en: reason, zh: coverageDisplayZh(finalReport) },
        })
        return approved ? decision : blockedResult(`${reason} — approval denied`)
      }
      const finalVerdict = finalEffective.verdict
      if (finalVerdict === undefined || finalVerdict.action === 'allow') return decision
      const { family, action: chosen, top } = finalVerdict
      const reason = `dsh-defend: final tool ${exec.name} result contains a ${family} match (rule ${top.ruleId})`
      const extra = {
        toolName: exec.name,
        callId: String(exec.callId),
        truncated: finalOutcome.truncated,
      }
      if (chosen === 'block') {
        record(session, detectionEvent('tool-result', finalReport, top, family, 'block', undefined, extra))
        logger.warn(`blocked ${family} in final result of tool ${JSON.stringify(exec.name)} (${top.ruleId})`)
        return blockedResult(reason)
      }
      const approved = await ask(exec.agent, exec.name, reason, exec.signal, {
        callId: exec.callId,
        displayReason: {
          en: reason,
          zh: `dsh-defend: 工具 ${exec.name} 的最终结果命中 ${family}（规则 ${top.ruleId}）`,
        },
      })
      record(session, detectionEvent('tool-result', finalReport, top, family, 'ask', approved, extra))
      return approved ? decision : blockedResult(`${reason} — approval denied`)
    }, { prepend: true })

    // 3. 进入模型的消息(agent/pre-step)——block 时 reject 本步。
    // Avoid AbortSignal.any([shortLived, longLivedFiberSignal]) memory leaks in Node 24/26
    // (DSH 0.4.1 SEAM-G12): link a per-step AbortController and detach listeners in finally.
    const fiber = (ctx as { fiber?: { isDisposed?: boolean; signal?: AbortSignal } }).fiber
    const fiberSignal = fiber?.signal
    if (fiber?.isDisposed || fiberSignal?.aborted) return
    const withScopedSignal = async <T>(
      sig: AbortSignal,
      fn: (effectiveSignal: AbortSignal) => Promise<T>,
    ): Promise<T> => {
      if (fiberSignal === undefined || fiberSignal === sig) return fn(sig)
      if (sig.aborted) return fn(sig)
      if (fiberSignal.aborted) return fn(fiberSignal)
      const controller = new AbortController()
      const onSigAbort = () => controller.abort(sig.reason)
      const onFiberAbort = () => controller.abort(fiberSignal.reason)
      sig.addEventListener('abort', onSigAbort, { once: true })
      fiberSignal.addEventListener('abort', onFiberAbort, { once: true })
      try {
        return await fn(controller.signal)
      } finally {
        sig.removeEventListener('abort', onSigAbort)
        fiberSignal.removeEventListener('abort', onFiberAbort)
      }
    }

    ctx.on('agent/pre-step', async (payload, next): Promise<PreStepDecision> => {
      const f = (ctx as unknown as { fiber?: { isDisposed?: boolean; signal?: AbortSignal } }).fiber
      if (f?.isDisposed || f?.signal?.aborted) return next()
      const decision = await next()
      if (decision.kind !== 'enter') return decision
      return withScopedSignal(payload.signal, async (effectiveSignal): Promise<PreStepDecision> => {
        const session = payload.agent.session
        if (detection.scanContexts ?? true) {
          const toolsService = ctx.get('tools') as unknown as {
            getAll?: (agent: unknown) => readonly ToolDefinition[]
          } | undefined
          let definitions: readonly ToolDefinition[] = []
          try {
            definitions = toolsService?.getAll?.(payload.agent) ?? []
          } catch {
            // A missing root is the tool runtime's own error; the message scan
            // below still runs and the host fails the step if it cannot dispatch.
          }
          if (definitions.length > 0) {
            const checked = await scanContextSurface({
              surface: 'tool-description',
              source: 'tool-description',
              collected: toolDescriptionsText(definitions, maxScanChars),
              agent: payload.agent,
              session,
              signal: effectiveSignal,
              turn: payload.turn,
              step: payload.step,
            })
            if (!checked.allowed) return { kind: 'reject' }
          }
        }
        const outcome = scanCollected(messagesText(decision.messages, maxScanChars))
        if (outcome === undefined) return decision
        const { report } = outcome
        const sourceKinds = [...new Set(decision.messages.flatMap((message) => {
          const kind = (message as unknown as { source?: { kind?: unknown } }).source?.kind
          return typeof kind === 'string' ? [kind] : []
        }))]
        const extra = {
          turn: payload.turn,
          step: payload.step,
          sourceKinds,
          truncated: outcome.truncated,
        }
        const effective = effectiveOutcome(outcome)
        if (effective.coverageDrives) {
          const reason = coverageReason(report)
          logger.warn(`scan budget exhausted in pre-step messages (${report.scannedLength} chars scanned)`)
          if (effective.action === 'block') return { kind: 'reject' }
          const approved = await ask(payload.agent, 'agent-message', reason, effectiveSignal, {
            displayReason: {
              en: reason,
              zh: `dsh-defend: 输入超过扫描上限（${report.scannedLength} 字符），其余内容未扫描`,
            },
          })
          return approved ? decision : { kind: 'reject' }
        }
        const verdict = effective.verdict
        if (verdict === undefined || verdict.action === 'allow') return decision
        const { family, action: chosen, top } = verdict
        if (chosen === 'block') {
          record(session, detectionEvent('message', report, top, family, 'block', undefined, extra))
          logger.warn(`blocked ${family} in pre-step messages (${top.ruleId})`)
          return { kind: 'reject' }
        }
        const reason = `dsh-defend: message contains a ${family} match (rule ${top.ruleId})`
        const approved = await ask(payload.agent, 'agent-message', reason, effectiveSignal, {
          displayReason: {
            en: reason,
            zh: `dsh-defend: 入站消息命中 ${family}（规则 ${top.ruleId}）`,
          },
        })
        record(session, detectionEvent('message', report, top, family, 'ask', approved, extra))
        return approved ? decision : { kind: 'reject' }
      })
    }, { prepend: true })

    // Model output is already committed and displayed by the time the
    // assistant/message event is observed, so this surface is audit-only.
    // Recording `allow` with `enforced: false` is the honest action; the
    // matched rule and severity remain visible in the audit record.
    ctx.on('session/event', (session, event) => {
      const f = (ctx as unknown as { fiber?: { isDisposed?: boolean; signal?: AbortSignal } }).fiber
      if (f?.isDisposed || f?.signal?.aborted) return
      if (!(detection.scanModelOutput ?? true)) return
      if (event.type !== 'assistant/message') return
      const outcome = scanCollected(messagesText([event.data.message], maxScanChars))
      if (outcome === undefined) return
      const report = outcome.report
      if (report.matches.length === 0) return
      const verdict = resolveVerdict(report)
      if (verdict === undefined) return
      const auditEvent = detectionEvent('model-output', report, verdict.top, verdict.family, 'allow', undefined, {
        source: 'model-output',
        sourceKind: 'model',
        turn: event.data.turn,
        step: event.data.step,
        truncated: outcome.truncated,
        enforced: false,
      })
      // A session cannot publish a nested append while its own event is being
      // delivered. Defer the record (both the in-memory report and the log
      // write) until the current publication finishes; scanning itself stays
      // synchronous and observation-only.
      queueMicrotask(() => record(session, auditEvent))
    })

    // Monotonic block-tier backstop. DSH guards are synchronous and have no
    // ask result, so only `block` actions (including critical secrets and
    // rule overrides) are enforced here. Ask remains in the waterfall.
    ctx.inject(['tools'], (scope) => {
      const parentFiber = (ctx as unknown as { fiber?: { isDisposed?: boolean; signal?: AbortSignal } }).fiber
      const scopeFiber = (scope as unknown as { fiber?: { isDisposed?: boolean; signal?: AbortSignal } }).fiber
      if (parentFiber?.isDisposed || parentFiber?.signal?.aborted || scopeFiber?.isDisposed || scopeFiber?.signal?.aborted) return
      const tools = scope.get('tools') as unknown as {
        guard?: (guard: (execution: Readonly<ToolExecution>) => string | undefined) => () => void
      } | undefined
      if (typeof tools?.guard !== 'function') return
      scope.effect(() => tools.guard!((exec) => {
        let outcome = argumentScanCache.get(exec)
        if (outcome === undefined) {
          outcome = scanCollected(argumentsText(exec.arguments, maxScanChars)) ?? null
          argumentScanCache.set(exec, outcome)
        }
        if (outcome === null) return undefined
        const report = outcome.report
        const effective = effectiveOutcome(outcome)
        if (effective.action !== 'block') return undefined
        if (effective.coverageDrives) {
          logger.warn(`blocked oversized arguments on tool ${JSON.stringify(exec.name)} (monotonic guard)`)
          return coverageReason(report)
        }
        const verdict = effective.verdict
        if (verdict === undefined || verdict.action !== 'block') return undefined
        const reason = `dsh-defend: ${verdict.family} match in tool arguments (rule ${verdict.top.ruleId}); blocked by monotonic guard`
        record(exec.agent?.session, detectionEvent('tool-arguments', report, verdict.top, verdict.family, 'block', undefined, {
          toolName: exec.name,
          callId: String(exec.callId),
          truncated: outcome.truncated,
        }))
        logger.warn(`blocked ${verdict.family} on tool ${JSON.stringify(exec.name)} (${verdict.top.ruleId}, monotonic guard)`)
        return reason
      }), 'dsh-defend: monotonic detection guard')
    })

    // 4. defend_report 工具与 /defend 命令。Core detection does not require
    // either service; nested injections mount these surfaces when available
    // and rerun if the service reloads.
    if (config.registerTool ?? true) {
      const tool = defineTool({
        name: 'defend_report',
        description: 'Report dsh-defend detection statistics: recorded detections, blocked/asked/allowed counts, and the most recent matches per family (in-memory ring buffer, never contains secret text).',
        parameters: {},
        output: {
          schema: {
            type: 'object',
            properties: {
              ok: { type: 'boolean', const: true },
              total: { type: 'integer' },
              blocked: { type: 'integer' },
              asked: { type: 'integer' },
              allowed: { type: 'integer' },
              byFamily: {
                type: 'object',
                properties: {
                  injection: { type: 'integer' },
                  jailbreak: { type: 'integer' },
                  secret: { type: 'integer' },
                },
                additionalProperties: false,
              },
              recent: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    surface: { type: 'string' },
                    ruleId: { type: 'string' },
                    family: { type: 'string' },
                    severity: { type: 'string' },
                    action: { type: 'string' },
                  },
                  additionalProperties: false,
                },
              },
            },
            additionalProperties: false,
          },
          render(_args, value): ContentBlock[] {
            const view = value as unknown as { total: number; blocked: number; asked: number }
            return [{ type: 'text', text: `dsh-defend: ${view.total} recorded detection(s), ${view.blocked} blocked, ${view.asked} asked.` }]
          },
        },
        isConcurrencySafe: () => true,
        timeoutMs: 15_000,
        async execute() {
          const counts = summarizeRecords(records)
          return counts
        },
      })
      ctx.inject(['tools'], (scope) => {
        const parentFiber = (ctx as unknown as { fiber?: { isDisposed?: boolean; signal?: AbortSignal } }).fiber
        const scopeFiber = (scope as unknown as { fiber?: { isDisposed?: boolean; signal?: AbortSignal } }).fiber
        if (parentFiber?.isDisposed || parentFiber?.signal?.aborted || scopeFiber?.isDisposed || scopeFiber?.signal?.aborted) return
        const tools = scope.get('tools') as import('@deepseek-ai/dsh-tools').ToolRuntime
        scope.effect(() => tools.register(tool), 'dsh-defend: defend_report tool')
      })
    }
    if (config.registerCommand ?? true) {
      ctx.inject(['commands'], (scope) => {
        const parentFiber = (ctx as unknown as { fiber?: { isDisposed?: boolean; signal?: AbortSignal } }).fiber
        const scopeFiber = (scope as unknown as { fiber?: { isDisposed?: boolean; signal?: AbortSignal } }).fiber
        if (parentFiber?.isDisposed || parentFiber?.signal?.aborted || scopeFiber?.isDisposed || scopeFiber?.signal?.aborted) return
        const commands = scope.get('commands')
        if (commands === undefined) return
        scope.effect(() => commands.register({
        name: 'defend',
        description: 'Show dsh-defend detection statistics, recent matches, or diagnostics (/defend doctor)',
        handler: (invocation) => {
          const argument = invocation.rawInput.trim().toLowerCase()
          if (argument === 'doctor') {
            const tools = ctx.get('tools') as unknown as { guard?: unknown } | undefined
            const guardAvailable = typeof tools?.guard === 'function'
            const scanners = defend.scannerIds
            const text = [
              'dsh-defend doctor',
              `- rule pack: ${RULE_PACK_VERSION}`,
              `- host peer: ${peerVersion() ?? 'unknown'}`,
              `- scanner service: ${DEFEND_SERVICE_LABEL} (${scanners.length} external scanner(s)${scanners.length === 0 ? '' : `: ${scanners.join(', ')}`})`,
              `- destructive-delete gate: ${action === 'deny' && guardAvailable ? 'monotonic guard' : `${action === 'ask' ? 'ask (cooperative)' : 'cooperative'}`}`,
              `- detection block tier: ${guardAvailable ? 'monotonic guard where configured block' : 'cooperative (host has no tools.guard)'}`,
              `- destructive-delete tools: ${toolNames.size === 0 ? '(none)' : [...toolNames].join(', ')}`,
              `- detection: ${(detection.enabled ?? true) ? 'on' : 'off'}; maxScanChars=${maxScanChars}; scanContexts=${detection.scanContexts ?? true}; contextAction=${detection.contextAction ?? 'allow'}; scanModelOutput=${detection.scanModelOutput ?? true}`,
              `- actions: injection=${detection.injectionAction ?? 'ask'}, jailbreak=${detection.jailbreakAction ?? 'ask'}, secret=${detection.secretAction ?? 'ask'}, critical-secret-block=${detection.secretBlockCritical ?? true}`,
              `- ${audit.describe(detection.audit ?? true)}`,
            ].join('\n')
            return { kind: 'success' as const, text }
          }
          if (argument !== '' && argument !== 'status') {
            return { kind: 'error' as const, text: 'Usage: /defend [status|doctor]' }
          }
          const counts = summarizeRecords(records)
          const text = [
            `dsh-defend: ${counts.total} recorded detection(s) — ${counts.blocked} blocked, ${counts.asked} asked, ${counts.allowed} allowed/audit-only.`,
            `by family: injection ${counts.byFamily.injection}, jailbreak ${counts.byFamily.jailbreak}, secret ${counts.byFamily.secret}.`,
            `context scan: ${(detection.scanContexts ?? true) ? 'on' : 'off'} (${detection.contextAction ?? 'allow'} action for system prompt/tool descriptions); model-output audit-only: ${(detection.scanModelOutput ?? true) ? 'on' : 'off'}; rule pack ${RULE_PACK_VERSION}.`,
            audit.describe(detection.audit ?? true),
            ...counts.recent.map(entry => `- [${entry.family}/${entry.ruleId}] ${entry.surface} (${entry.action}, ${entry.severity})`),
          ].join('\n')
          return { kind: 'success' as const, text }
        },
        }), 'dsh-defend: /defend command')
      })
    }
  }
}

/** 审计事件草稿(ask 分支复用)。 */
function detectionEvent(
  surface: DetectionEvent['surface'],
  report: ScanReport,
  top: MatchInfo,
  family: Family,
  action: DetectionEvent['action'],
  approved?: boolean,
  extra: Partial<DetectionEvent> = {},
): DetectionEvent {
  const matches: DetectionMatchSummary[] = report.matches.map(match => ({
    ruleId: match.ruleId,
    family: match.family,
    category: match.category,
    severity: match.severity,
    ...(match.secretType === undefined ? {} : { secretType: match.secretType }),
  }))
  const host = peerVersion()
  return {
    surface,
    ruleId: top.ruleId,
    family,
    category: top.category,
    severity: top.severity,
    action,
    scannedLength: report.scannedLength,
    truncated: report.truncated,
    matches,
    rulePackVersion: RULE_PACK_VERSION,
    ...(host === null ? {} : { hostVersion: host }),
    ...(top.secretType !== undefined ? { secretType: top.secretType } : {}),
    ...(approved !== undefined ? { approved } : {}),
    ...extra,
  }
}

/** defend_report/defend 的输出汇总(不含任何匹配文本)。 */
function summarizeRecords(records: readonly DetectionEvent[]) {
  const byFamily = { injection: 0, jailbreak: 0, secret: 0 }
  let blocked = 0
  let asked = 0
  let allowed = 0
  for (const record of records) {
    byFamily[record.family] += 1
    if (record.action === 'block') blocked += 1
    else if (record.action === 'ask') asked += 1
    else allowed += 1
  }
  return {
    ok: true as const,
    total: records.length,
    blocked,
    asked,
    allowed,
    byFamily,
    recent: records.slice(-20).map(record => ({
      surface: record.surface,
      ruleId: record.ruleId,
      family: record.family,
      severity: record.severity,
      action: record.action,
    })),
  }
}
