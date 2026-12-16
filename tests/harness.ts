/**
 * Shared test harness for the detection layer: REAL Cordis `Context`,
 * REAL `SessionStore`/`Session`, REAL `SessionProjectionRegistry`,
 * REAL `ToolRuntime` + `NativeToolRegistry`, REAL `Commands`, and
 * REAL `ApprovalService` from the 0.2.3-alpha.4 peers — plus a structurally
 * complete fake agent. Interceptions run the real waterfalls; only the
 * agent object is a driver-shaped fake (like dsh-click's harness).
 *
 * @module dsh-defend/test/harness
 */

import { Context, type Fiber } from '@deepseek-ai/cordis'
import type { Agent } from '@deepseek-ai/dsh-agent'
import CommandRuntime from '@deepseek-ai/dsh-commands'
import { buildSessionHeader, checkSessionLog, SessionId, type Session } from '@deepseek-ai/dsh-session'
import { ArraySessionData } from '@deepseek-ai/dsh-session-data'
import PersistedSessionDataService from '@deepseek-ai/dsh-session-data-persisted'
import SessionProjectionRegistry from '@deepseek-ai/dsh-session-projection'
import SessionStore from '@deepseek-ai/dsh-session-store'
import SystemPrompt from '@deepseek-ai/dsh-system-prompt'
import * as NativeToolRegistry from '@deepseek-ai/dsh-tool-registry-native'
import ToolRuntime from '@deepseek-ai/dsh-tools'
import ApprovalService, { type ApprovalRequest } from '@deepseek-ai/dsh-user-approval'

/** How the approval answerer behaves in the harness. */
export type ApprovalPolicy = 'grant' | 'deny' | 'absent'

/** Build a structurally complete fake agent over a real session. */
export function makeAgent(session: Session): Agent {
  const fake = {
    id: session.id,
    options: { provider: 'deepseek', model: 'demo-model' },
    session,
    inbox: {},
    status: 'idle',
    ctx: new Context(),
    cancel: () => undefined,
    whenIdle: async () => undefined,
    runMaintenance: async (task: (signal: AbortSignal) => Promise<unknown>) => task(new AbortController().signal),
    send: () => undefined,
    followup: () => undefined,
    steer: () => undefined,
    inject: () => undefined,
  }
  return fake as unknown as Agent
}

/** Everything a mounted harness hands back to a test. */
export interface Harness {
  readonly ctx: Context
  readonly session: Session
  readonly agent: Agent
  /** The fiber this plugin was mounted under; dispose it to prove HMR safety. */
  readonly pluginFiber: Fiber
  /** Approval requests observed by the answerer chain, in call order. */
  readonly approvalRequests: readonly ApprovalRequest[]
}

/** Harness assembly options. */
export interface HarnessOptions {
  /** Raw plugin config. */
  config?: Record<string, unknown>
  /** Approval answerer policy. */
  approval?: ApprovalPolicy
  /** Mount the commands service (default true). */
  commands?: boolean
  /** When set, a minimal workingDirectory service reports this current cwd. */
  workingDirectory?: string
}

/**
 * Create a live, store-owned Session on the alpha.4 Session API.
 *
 * Alpha.4 removed `ctx.sessions.create`. A harness that only needs an
 * in-memory Session (no fork, no resume) can hand array-backed data to
 * `ctx.sessions.prepare`, keeping the old synchronous create +
 * `session/created` semantics (B-SESSION-RESEARCH R6); no `ctx.sessionData`
 * provider is needed.
 * @param ctx - context owning the mounted `SessionStore`.
 * @param id - explicit session id (the new API has no auto-id).
 * @returns the entered and announced session.
 */
export function createSession(ctx: Context, id: SessionId): Session {
  const sessionData = ctx.get('sessionData')
  if (sessionData === undefined) throw new Error('createSession requires the sessionData service (mount PersistedSessionDataService first)')
  const data = new ArraySessionData(checkSessionLog(id, buildSessionHeader(id), undefined, undefined, 'snapshot'), sessionData)
  const session = ctx.sessions.prepare(data, { mode: 'create' })
  ctx.effect(function* () {
    yield ctx.sessions.enter(session)
    ctx.sessions.announce(session)
  }, 'test: createSession')
  return session
}

/**
 * Mount real session/tools/commands/approval services and this plugin, and
 * open one turn so approval asks and session appends work.
 * @param options - assembly options.
 * @returns the mounted harness.
 */
export async function mountHarness(options: HarnessOptions = {}): Promise<Harness> {
  const ctx = new Context()
  await ctx.plugin(SessionStore)
  await ctx.plugin(PersistedSessionDataService)
  // 0.2.2: ApprovalService statically injects `sessionProjections` and mounts
  // only once the registry is present; without it every ask fails closed.
  await ctx.plugin(SessionProjectionRegistry)
  const session = createSession(ctx, SessionId('dsh-defend-harness'))
  session.append('turn/start', { turn: 1 })
  await ctx.plugin(ToolRuntime)
  // alpha.4 folded raw execution into the native root registry: without a
  // selected root, `ctx.tools.getAll()`/`execute` have no registry to dispatch.
  await ctx.plugin(NativeToolRegistry)
  // 0.2.2's ApprovalService registers its policy section through the prompt
  // service at init (`getContextOrder` + `context`), so the real service has to
  // be mounted instead of the former minimal stub.
  await ctx.plugin(SystemPrompt)
  if (options.commands !== false) await ctx.plugin(CommandRuntime)
  if (options.workingDirectory !== undefined) {
    ctx.provide('workingDirectory', {
      get: () => options.workingDirectory,
      host: () => undefined,
    })
  }

  const approvalRequests: ApprovalRequest[] = []
  if (options.approval !== 'absent') {
    await ctx.plugin(ApprovalService)
    const policy = options.approval ?? 'grant'
    ctx.on('approval/request', (request) => {
      approvalRequests.push(request)
      if (policy === 'grant') return Promise.resolve('allowed-once' as const)
      if (policy === 'deny') return Promise.resolve('rejected' as const)
      throw new Error('no answerer')
    })
  }

  const plugin = await import('../src/index.ts')
  const pluginFiber = await ctx.plugin(plugin as unknown as import('@deepseek-ai/cordis').Plugin, options.config ?? {})

  const agent = makeAgent(session)
  return { ctx, session, agent, pluginFiber, approvalRequests }
}
