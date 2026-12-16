/**
 * `capability.json` inventory consistency: the published rule counts must be
 * the counts the scanner actually builds. The file once said `total: 51`
 * while the library held 25 Prompt-Injection-Payloads rules + 25
 * Jailbreak-Detector patterns + 22 secret grammars = 72, so the registry
 * advertised less than the package detects. This test pins the total to the
 * rule arrays and the ported/extended split to the upstream attribution
 * recorded in `src/detect/rules.ts` / `src/detect/secrets.ts` (50 ported
 * payload/pattern rules + 1 ported secret grammar = 51 ported, 21 extended
 * secret grammars).
 *
 * @module dsh-defend/test/capability.spec
 */

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { INJECTION_JAILBREAK_RULES, SECRET_RULES } from '../src/detect/index.ts'

const root = resolve(fileURLToPath(new URL('..', import.meta.url)))

interface Capability {
  readonly schemaVersion: number
  readonly tier: string
  readonly input_formats: readonly string[]
  readonly outputs: readonly string[]
  readonly rules: {
    readonly total: number
    readonly ported: number
    readonly extended: number
    readonly local_predicates: number
  }
}

interface PackageManifest {
  readonly dsh?: { readonly capabilities?: readonly string[] }
  readonly dshWorkshop?: { readonly permissions?: readonly string[] }
}

const capability = JSON.parse(readFileSync(resolve(root, 'capability.json'), 'utf8')) as Capability
const manifest = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')) as PackageManifest

describe('capability.json rule inventory', () => {
  it('counts every rule the scanner builds', () => {
    expect(INJECTION_JAILBREAK_RULES).toHaveLength(50) // 25 payloads + 25 JD patterns
    expect(SECRET_RULES).toHaveLength(22) // 1 ported upstream + 21 extended
    const total = INJECTION_JAILBREAK_RULES.length + SECRET_RULES.length
    expect(total).toBe(72)
    expect(capability.rules.total).toBe(total)
  })

  it('splits the total into ported and extended rules', () => {
    expect(capability.rules.ported).toBe(51)
    expect(capability.rules.extended).toBe(21)
    expect(capability.rules.ported + capability.rules.extended).toBe(capability.rules.total)
    // The order-agnostic override predicate is a local matcher, not a rule row.
    expect(capability.rules.local_predicates).toBe(1)
  })

  it('declares the detection tier and its output surfaces', () => {
    expect(capability.schemaVersion).toBe(1)
    expect(capability.tier).toBe('L1-detect')
    expect(capability.input_formats).toEqual(['text'])
    expect(capability.outputs).toEqual(['scan-report', 'audit-event', 'block/ask'])
  })
})

describe('package manifest observation permissions', () => {
  it('declares the session and tool observation surfaces added in 0.5.0', () => {
    expect(manifest.dsh?.capabilities).toEqual(expect.arrayContaining([
      'sessions:read',
      'sessions:write',
      'tools:register',
    ]))
    expect(manifest.dshWorkshop?.permissions).toEqual(expect.arrayContaining([
      'session:append',
      'session:read',
      'tools:observe',
      'network:none',
    ]))
  })
})
