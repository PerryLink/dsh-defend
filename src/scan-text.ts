/**
 * Bounded text extraction for every model-visible surface the detector scans.
 *
 * The collector never copies credential material into audit records; its
 * output exists only in memory for one scan. JSON values are traversed so PTC
 * canonical values, nested arguments, and non-leading text fields are covered
 * rather than only a documented single key.
 * @module dsh-defend/scan-text
 */

import type { UserMessage } from '@deepseek-ai/dsh-llm'
import type { PostToolDecision, ToolDefinition, ToolExecutionResult } from '@deepseek-ai/dsh-tools'

/** Bounded extraction result. `truncated` means more non-empty text existed. */
export interface CollectedText {
  readonly text: string
  readonly truncated: boolean
}

const MAX_VALUE_DEPTH = 32

/** The retired session-format-V3 wrapper is read-only compatibility. */
function isRetiredToolResultWrapper(record: Record<string, unknown>): boolean {
  return record.type === 'tool-result' && Array.isArray(record.content)
}

class Collector {
  private readonly parts: string[] = []
  private length = 0
  private truncated = false
  private readonly seen = new WeakSet<object>()

  constructor(private readonly limit: number) {}

  push(text: string): void {
    if (this.truncated || text.length === 0) return
    const separator = this.parts.length === 0 ? 0 : 1
    const room = this.limit - this.length - separator
    if (text.length > room) {
      if (room > 0) {
        this.parts.push(text.slice(0, room))
        this.length += separator + room
      }
      this.truncated = true
      return
    }
    this.parts.push(text)
    this.length += separator + text.length
  }

  strings(value: unknown, depth = 0): void {
    if (this.truncated) return
    if (typeof value === 'string') {
      this.push(value)
      return
    }
    if (value === null || typeof value !== 'object' || depth >= MAX_VALUE_DEPTH) return
    if (this.seen.has(value)) return
    this.seen.add(value)
    if (Array.isArray(value)) {
      for (const item of value) this.strings(item, depth + 1)
      return
    }
    for (const item of Object.values(value as Record<string, unknown>)) this.strings(item, depth + 1)
  }

  blocks(blocks: readonly unknown[]): void {
    for (const block of blocks) {
      if (this.truncated) return
      if (block === null || typeof block !== 'object') continue
      const record = block as Record<string, unknown>
      if ((record.type === 'text' || record.type === 'reasoning') && typeof record.text === 'string') {
        this.push(record.text)
      } else if (isRetiredToolResultWrapper(record)) {
        this.blocks(record.content as unknown[])
      } else if (record.type === 'image' || record.type === 'file') {
        const attachment = record.attachment
        if (attachment !== null && typeof attachment === 'object') {
          const name = (attachment as Record<string, unknown>).name
          if (typeof name === 'string') this.push(name)
        }
      }
    }
  }

  messages(messages: readonly Pick<UserMessage, 'content'>[]): void {
    for (const message of messages) this.blocks(message.content)
  }

  result(result: Readonly<ToolExecutionResult>): void {
    this.blocks(result.content)
    this.strings(result.value)
    if (result.additionalContexts !== undefined) this.messages(result.additionalContexts)
  }

  decision(decision: PostToolDecision, result: Readonly<ToolExecutionResult>): void {
    if (decision.kind === 'block') {
      this.blocks(decision.feedback)
      if (decision.additionalContexts !== undefined) this.messages(decision.additionalContexts)
      return
    }
    this.blocks(decision.content ?? result.content)
    if (Object.hasOwn(decision, 'value')) this.strings(decision.value)
    else this.strings(result.value)
    if (result.additionalContexts !== undefined) this.messages(result.additionalContexts)
    if (decision.additionalContexts !== undefined) this.messages(decision.additionalContexts)
  }

  finish(): CollectedText {
    return { text: this.parts.join('\n'), truncated: this.truncated }
  }
}

/** Extract every string leaf from tool arguments, including all nested fields. */
export function argumentsText(value: unknown, maxChars: number): CollectedText {
  const collector = new Collector(maxChars)
  collector.strings(value)
  return collector.finish()
}

/** Extract model-visible content, canonical value strings, and context from a tool result. */
export function resultText(result: Readonly<ToolExecutionResult>, maxChars: number): CollectedText {
  const collector = new Collector(maxChars)
  collector.result(result)
  return collector.finish()
}

/** Extract what the model will receive after a post-execute decision is applied. */
export function resultDecisionText(
  decision: PostToolDecision,
  result: Readonly<ToolExecutionResult>,
  maxChars: number,
): CollectedText {
  const collector = new Collector(maxChars)
  collector.decision(decision, result)
  return collector.finish()
}

/** Extract pre-step message text, including retired V3 wrappers and attachment names. */
export function messagesText(messages: readonly Pick<UserMessage, 'content'>[], maxChars: number): CollectedText {
  const collector = new Collector(maxChars)
  collector.messages(messages)
  return collector.finish()
}

/** Extract model-visible tool descriptions and parameter schemas of the current scope. */
export function toolDescriptionsText(tools: readonly ToolDefinition[], maxChars: number): CollectedText {
  const collector = new Collector(maxChars)
  for (const tool of tools) {
    collector.push(tool.name)
    collector.push(tool.description)
    try {
      collector.push(JSON.stringify(tool.parameters))
    } catch {
      // Parameter schemas are validated JSON; a failed stringification simply
      // leaves that field unscanned and keeps the rest of the schema in view.
    }
  }
  return collector.finish()
}

/** Extract system-prompt section text from an assembled presentation. */
export function systemSectionsText(sections: readonly { readonly text?: unknown }[], maxChars: number): CollectedText {
  const collector = new Collector(maxChars)
  for (const section of sections) {
    if (typeof section.text === 'string') collector.push(section.text)
  }
  return collector.finish()
}
