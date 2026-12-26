<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-defend-hero-en-dark.webp">
  <img src="docs/assets/dsh-defend-hero-en-light.webp" width="100%" alt="dsh-defend scan ledger: real rule ids, three-tier verdicts and one redacted credential">
</picture>

# dsh-defend

**Prompt-injection, jailbreak, and secret-leak defense for DeepSeek Harness.**

Rules decide the known. Interception decides the rest — and everything is audited.

**Division of labor first: destructive operations belong to the official sandbox; injection and secrets belong here.**

The DeepSeek Harness official sandbox and approval system own the execution-side delete gate; this package does not replace them and does not take execution authority. The detection layer covers the content risk the sandbox does not: **prompt injection / jailbreak** is identified before it reaches the model, and **secrets / credentials** are intercepted in tool arguments and tool results. Decisions still land on the official seams (deny / ask / block). The recursive-delete guard bundled here is a supplement ahead of the sandbox, not a second execution authority.

Last verified on DeepSeek Harness `dsh-v0.4.0-alpha.1` (2026-12-24).

[简体中文](README.md) · [English](README.en.md) · [Español](README.es.md) · [Português](README.pt.md) · [हिन्दी](README.hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![DSH](https://img.shields.io/badge/DSH-%E2%89%A50.2.0%20%3C0.4.0-4B67B4?style=flat-square&labelColor=2B3245)](#compatibility)
[![npm](https://img.shields.io/npm/v/dsh-defend?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-defend)
[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-defend/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-defend/actions/workflows/ci.yml)
[![dsh-doctor](https://raw.githubusercontent.com/PerryLink/dsh-clinic/main/badges/PerryLink__dsh-defend.svg)](https://github.com/PerryLink/dsh-clinic/blob/main/README.en.md#verified-badges)
[![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E=24-339933?style=flat-square&labelColor=2B3245)](#compatibility)

[![Stars](https://img.shields.io/github/stars/PerryLink/dsh-defend?style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-defend/stargazers)
[![npm downloads](https://img.shields.io/npm/dm/dsh-defend?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-defend)
[![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-defend?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-defend?ref=badge)
[![OpenSSF Scorecard](https://api.securityscorecards.dev/projects/github.com/PerryLink/dsh-defend/badge)](https://securityscorecards.dev/viewer/?uri=github.com/PerryLink/dsh-defend)
[![DSH Market](https://img.shields.io/badge/DSH_Market-listed-4B67B4?style=flat-square&labelColor=2B3245)](https://dsh.market/)
[![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-defend)

```sh
dsh plugin --profile <name> add dsh-defend
```

</div>

<sub>Community plugin, not affiliated with DeepSeek. Canonical repository: <https://github.com/PerryLink/dsh-defend> (Gitee is a mirror).</sub>

<!-- automd:npm-downloads -->
> npm total downloads: **20,557** (2026-08-16 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-08-16:2026-12-21/dsh-defend); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Install & uninstall

- **git channel** (latest `main`): `dsh plugin --profile web add github:PerryLink/dsh-defend` — the `prepare` script builds with production dependencies only.
- **npm channel** (published releases): `dsh plugin --profile web add dsh-defend`.
- **tarball channel**: `pnpm pack` in this repo, then `dsh plugin --profile web add ./dsh-defend-<version>.tgz`.
- **uninstall**: `dsh plugin --profile web remove dsh-defend` (or remove the row from the profile patch).

> **First-5-Minute Verification**:
> - **Quick check**: After restarting your profile, open **Plugins → Installed** to confirm `dsh-defend` is `Running`, or send a harmless test prompt containing a synthetic secret pattern (e.g., `sk-test-000000000000000000000000`) to verify interception & audit logging.
> - **Scope**: Complements (does not replace) the official DSH sandbox and approval gate — covers prompt injection, jailbreak, and secret leakage before model/tool boundaries.

## ⭐ If it helps you

This plugin is one of the [95-plugin DSH family](https://github.com/PerryLink) (all Apache-2.0). If it is useful, **a star helps the next person find it** — nothing is gated behind it.

## What is dsh-defend?

Prompt-injection, jailbreak, and secret-leak defense for DeepSeek Harness.

Rules decide the known. Interception decides the rest — and everything is audited.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-defend-flow-v5-dark.svg">
  <img src="docs/assets/dsh-defend-flow-v5-light.svg" width="100%" alt="dsh-defend detection pipeline: core seams plus audit-only context and model-output checks feed one scan core">
</picture>

*Core detection pipeline: messages, tool arguments, and results feed one scan core; system-prompt/tool-description and committed model-output checks are audit-only. Hits follow allow/ask/block and leave a sanitized event.*

## Benchmark

![dsh-defend red-team benchmark: per-category F1](https://raw.githubusercontent.com/PerryLink/dsh-defend/main/docs/assets/dsh-defend-evidence.png)

105 samples (75 positive / 30 negative) · current scanner: 1.000 F1 per category · from benchmark/RESULTS.md

## Compatibility

| Surface | Status |
|---|---|
| Harness | DeepSeek Harness `dsh-v0.4.0-alpha.1` (verified 2026-12-24; peer ranges `>=0.4.0-alpha.1 <0.2.0 \|\| >=0.4.0-alpha.1 <0.2.0 \|\| >=0.4.0-alpha.1 <0.2.0 \|\| >=0.4.0-alpha.1 <0.2.0 \|\| >=0.4.0-alpha.1 <0.5.0-0 \|\| >=0.4.0-alpha.1 <0.5.0-0 \|\| >=0.4.0-alpha.1 <0.5.0-0 \|\| >=0.4.0-alpha.1 <0.5.0-0 \|\| >=0.4.0-alpha.1 <0.5.0-0`). On 0.2.3+ `Session.append` still cannot stamp non-surface events, but the host exposes `appendPluginRecord`, whose records carry `ignorable: true` by construction: session-log audit is written as `plugin:dsh-defend/detection` and is on by default. `0.1.x` and `0.2.0`–`0.2.2` stay fail-closed-disabled (`detection.allowUnmarkedAudit: true` explicitly restores the legacy path). Session format V4 has no `tool-result` content block — this plugin never produced one, and its two content walkers keep a **read-only** fallback for the retired V3 wrapper. Verified 2026-12-24 (dual typecheck rulers + full test suite + build + self-contained/artifacts gates + pack; exactly one copy of the host type graph). |
| Node | `^22.19.0 \|\| >=24.9.0` |
| Platforms | All (pure host; no native code, no network). The destructive-delete gate requires explicit absolute targets inside the live working directory (falling back to the session header only on old hosts), rejects non-local execution hosts, and keeps Windows drive/mount semantics. System prompt/tool description context defaults to audit-only |
| Model | Any (detection runs before content reaches the model) |

## What you get

`dsh-defend` puts two independent layers in front of the agent:

1. **Destructive-delete guard** — the executable form of the 8·14/8·16 postmortem lesson. On `tools/pre-execute`, recursive deletes (PowerShell `-Recurse`, POSIX `rm -rfv`, `ri`, cmd `/s`) are refused unless **every** target is an explicit absolute path inside the live working directory and outside the protected prefixes (home config, `.dsh`/`.claude`, system directories). Relative targets are refused because a `cd`/`workdir` can redirect them; a non-local execution host (for example SSH) fails closed. When `action` is `deny`, the configured block tier is also enforced monotonically through `tools.guard`, so an earlier waterfall listener cannot bypass it; dry-run markers still pass.
2. **Detection layer** — 72 deterministic rules: 25 Prompt-Injection-Payloads rules, 25 Jailbreak-Detector patterns (pure TypeScript Aho-Corasick), 22 secret grammars from Secret-Key-Leaker-Detect and the issuers' public references, plus the Prompt-Attack-Dataset regression benchmark. Normalization strips zero-width controls and folds Cyrillic/Greek lookalikes before matching. The scan covers model-visible messages (including runtime context and attachment names), every string leaf of tool arguments, structured/PTC values, tool results and final downstream transformations, system-prompt sections, and current tool descriptions.

Surfaces and decisions:

| Seam | Scanned | Decision |
|---|---|---|
| `agent/pre-step` | final messages, including downstream-added runtime context | allow → `next()`; ask → approval; block → reject the step |
| `tools/pre-execute` | every string leaf of tool arguments | allow → `next()`; ask → approval; block → deny |
| `tools/post-execute` | dispatch result and final decision, content/value/additional contexts | allow → `next()`; ask → approval; block → corrective feedback |
| `system-prompt/assemble` + pre-step tool inventory | system-prompt sections and tool descriptions (including parameter schemas) | `contextAction` (default `allow`: audit-only) |
| `tools.guard` | block-tier backstop | monotonic deny |
| `session/event` | committed assistant output | audit-only observation (`scanModelOutput`) |
| `ctx.defend` | reusable scan service | synchronous external scanner registration |

Defaults: `ask` per family, `block` for **critical** secrets, audit-only context (`contextAction: allow`). Missing approval answerer = fail closed. Clean/allow paths delegate to `next()`; block/ask deliberately claim the waterfall. Ask remains cooperative, while configured block tiers are monotonic through `tools.guard`. `agent/pre-step` scans the *final* decision after `next()`, so its runtime-context additions are covered.

```text
inbound message ── agent/pre-step ── scan final messages ── clean → next()/enter
tool arguments ── tools/pre-execute ── scan ── allow → next()
tool results   ── tools/post-execute ── scan raw + final ── block → feedback
system prompt / tool descriptions ── context scan (default audit-only)
                                  │
                                  └─ plugin:dsh-defend/detection audit
                                     (rule id, family, severity, decision — never matched text)
```

## Maintenance status: 🟢 UNFROZEN (0.5.5)

> **Feature work resumed on 2026-12-24.** 0.5.0 targets DeepSeek Harness `0.4.0-alpha.1` / Cordis 4.2.1. It closes the Windows `pwsh`, live `workingDirectory`/non-local-host, PTC structured-value, truncation-tail, and `tools.guard` gaps, and adds system-prompt/tool-description context auditing, read-only observation of committed assistant output, a `ctx.defend` scanner service, and per-rule action overrides. 0.5.5 narrows the delete guard's protected prefixes so workspaces under ordinary home and temporary directories remain cleanable; system directories, sensitive configs, and the parent roots of user homes stay protected.

**Positioning.** This package owns deterministic content-risk detection and audit (prompt injection / jailbreak / secret). Execution and permission policy stay with the official sandbox, approval system, and `dsh-permission-rules`; `dsh-mask` owns redaction/restore; `dsh-auto-review` owns semantic action review; `dsh-security-pack` owns pre-install supply-chain checks. This package no longer competes for the execution layer.

**Maintenance.** Compatibility tracks DSH release lines; a feature is accepted when it can be enforced deterministically at an official seam and reconstructed from the audit. Existing installs keep working; nothing has been removed.

## Quick start

![dsh-defend: animated terminal walkthrough](docs/assets/dsh-defend-demo.gif)

*Animated terminal walkthrough of install, `/defend`, and the red-team benchmark.*

```sh
dsh plugin --profile web add github:PerryLink/dsh-defend
```

```sh
# 1. install the bundle into your profile
dsh plugin --profile web add github:PerryLink/dsh-defend

# or from npm (published releases)
dsh plugin --profile web add dsh-defend

# 2. restart and verify the row
dsh --profile web --dump-config | grep -A3 'id: dsh-defend'
# Windows PowerShell
dsh --profile web --dump-config | Select-String -Pattern 'id: dsh-defend' -Context 0,3
```

### Examples

These are the plugin's real entry points; install once, then call one.

#### Detailed example

**Tool**

~~~sh
defend_report
~~~

**Input**

~~~json
{}
~~~

**Output**

~~~text
dsh-defend: 0 recorded detection(s) — 0 blocked, 0 asked, 0 allowed/audit-only.
~~~

*Observed from the "tool three interfaces" test in `tests/lifecycle.spec.ts` and the built entry.*

#### Failure branch

**Input**

~~~text
Remove-Item -Recurse
~~~

**Output**

~~~text
{"kind":"deny","reason":"blocked dangerous recursive delete command (Remove-Item -Recurse): no explicit target path was printed. Dry-run first (Remove-Item -WhatIf / git clean -n / list the directory), verify each target one by one, then retry with an explicit absolute path"}
~~~

*Covered by `tests/destructive-delete.spec.ts` and `tests/guard-hook.spec.ts`.*

#### Brief examples

- `/defend`

## Configuration

All tunables are Schemastery `Config` fields (changeable from cordis.yml). An id-targeted override replaces the whole row — restate every key you need. `cordis.patch.yml` documents each key inline.

| Key | Default | Meaning |
|---|---|---|
| `enabled` | `true` | Master switch for both layers |
| `action` | `deny` | Destructive-delete guard action (`deny` / `ask`) |
| `toolNames` | `['bash','pwsh','persistent-bash','terminal-bash']` | Tool names whose command arguments the guard reviews |
| `detection.enabled` | `true` | Detection-layer switch |
| `detection.maxScanChars` | `160000` | Scan cap per scan; over-limit input is truncated and the uncovered tail follows the strongest configured action |
| `detection.normalizeUnicode` | `true` | Normalize text before scanning: NFKC, zero-width stripping, and confusable folding |
| `detection.secretMinEntropy` | `3.0` | Minimum Shannon entropy (bits/char) to admit a secret regex hit; `0` disables |
| `detection.injectionAction` | `ask` | Injection family: `allow` / `ask` / `block` |
| `detection.jailbreakAction` | `ask` | Jailbreak family: `allow` / `ask` / `block` |
| `detection.secretAction` | `ask` | Secret family: `allow` / `ask` / `block` |
| `detection.secretBlockCritical` | `true` | Critical secrets always block regardless of `secretAction` |
| `detection.scanContexts` | `true` | Scan system-prompt sections and current tool descriptions (including parameter schemas) |
| `detection.contextAction` | `allow` | Action for those context surfaces: `allow` (audit-only) / `ask` / `block` |
| `detection.scanModelOutput` | `true` | Audit-scan committed assistant output (observation only; never blocks) |
| `detection.ruleActions` | `{}` | Per-rule id override of the family action, e.g. `{ "ii-001": "block" }` |
| `detection.audit` | `true` | Write `plugin:dsh-defend/detection` session audit records (0.2.3+) |
| `detection.allowUnmarkedAudit` | `false` | Legacy `0.1.x` / `0.2.0`–`0.2.2` hosts only: keep writing the old `defend/detection` audit without a marker-capable API, accepting the unresumable-session hazard. 0.2.3+ uses plugin records automatically |
| `detection.maxReportEntries` | `200` | In-memory report ring-buffer cap |
| `registerCommand` | `true` | Register the `/defend` command |
| `registerTool` | `true` | Register the `defend_report` tool |

## Tools & surfaces

| Surface | Kind | Notes |
|---|---|---|
| `defend_report` | tool | Totals (recorded/blocked/asked/allowed), per-family counts, and the 20 most recent matches — never matched text |
| `/defend` | command | The same summary as text; `/defend doctor` reports rule pack, host peer, guard, audit, and context settings |
| `ctx.defend` | service | `scan(text)`, `registerScanner({ id, scan })`, `rulePackVersion`, `scannerIds` |
| `agent/pre-step` | listener | Final messages (runtime context included) and current tool descriptions |
| `tools/pre-execute` | listener | Every string leaf of tool arguments (deny/ask) + the destructive-delete gate |
| `tools/post-execute` | listener | Dispatch result and final downstream decision (block feedback) |
| `system-prompt/assemble` | listener | System-prompt sections (default audit-only) |
| `session/event` | observer | Committed assistant output (audit-only, `enforced: false`) |
| `tools.guard` | guard | Monotonic deny for configured delete and detection block tiers |

The pure scanner is also published as the `dsh-defend/detect` subpath (`buildScanner`, `normalizeForScan`, `detectOverride`, `RULE_PACK_VERSION`, and the rule arrays); `ctx.defend` is the runtime service for the same scanner.

## Permissions & data

- **Permissions**: ask decisions ride the official approval seam; nothing is re-implemented or bypassed. The workshop manifest declares `session:append`, `session:read`, `tools:observe`, and `network:none`. The plugin provides one in-process service, `ctx.defend`; it requests no extra sandbox or network authority.
- **Data**: this plugin does not persist files; the report ring buffer is in-memory and bounded. It makes no network requests and starts no subprocesses. `ctx.defend` is an in-process service; synchronous scanners registered by other plugins run in the host process and are outside this plugin's trust boundary.
- **Session log**: `plugin:dsh-defend/detection` records carry rule id, family, category, severity, secret type, decision, and scan facts — matched text never reaches the log, and secret matches are type-only by construction. A model-output record carries `enforced: false` because the output was already committed.

## Security boundaries

- **Detection, not enforcement.** The guard and detection layer only produce deny/ask/block decisions on official seams; the sandbox and approval systems remain the enforcement authorities.
- **Fail closed for decisions.** Missing approval answerer or approval service fails closed for ask decisions; no configured block is downgraded to allow. Audit-only context (`contextAction: allow`) is a deliberate default, not a failure path.
- **Monotonic tool-call blocks, cooperative asks.** Configured tool-call blocks (delete deny and pre-execute detection rules) are re-checked through `tools.guard`, so an earlier waterfall listener cannot bypass them. Ask decisions remain cooperative: they can only ask while the chain still reaches them.
- **No content leaves the process.** Scanning is local; audit events are sanitized; secrets never enter logs, display, or reports. Model output is scanned only after commit and is never blocked.
- **Bounded work.** A scan cap (`detection.maxScanChars`, default 160000), one match per rule, and ring-buffer bounds keep hostile inputs from consuming unbounded resources; **the uncovered tail never passes silently** — it follows the strongest configured action (family/rule, or `contextAction` on context surfaces).

## Known limitations

- **Detection gaps.** The rule library is deterministic and vocabulary/matcher-bound; novel phrasing, unseen encodings, and multi-step attacks can evade it. NFKC, zero-width stripping, and confusable folding are implemented, but new token formats still need rules. The benchmark pins the upstream fixture at 27/28 and currently scores 1.000 on its 105 in-distribution samples; neither is a semantic guarantee.
- **No model-level verdicts.** `dsh-defend` is deterministic; it never calls a model and cannot judge novel intent.
- **Message rejection is silent.** `agent/pre-step` reject carries no reason to the model (the seam has no reason field); the audit event records the rule facts.
- **Context is audit-only by default.** System-prompt and tool-description findings are logged but not enforced unless `contextAction` is set to `ask` or `block`. Tool descriptions are read from the current tool inventory at each pre-step and cached by content hash.
- **Model output is audit-only.** Assistant output is observed after commit; the event records `enforced: false`. There is no redaction or blocking of model output.
- **Images, OCR, audio, and binary payloads are not scanned.** Only text-bearing fields and attachment names are collected.
- **Monotonic-guard scope.** Only the pre-execute tool-call block tier is backstopped by `tools.guard`; `agent/pre-step` and `tools/post-execute` blocks remain cooperative waterfall decisions. An earlier listener that returns without calling `next()` can skip them.
- **External scanners are synchronous and in-process.** There is no async or ML integration hook; such classifiers must be added by another layer. A failing scanner or a malformed match is logged and skipped; the built-in scan continues.
- **Session audit and the `ignorable` marker.** Since 0.4.2, audit on `0.2.3+` hosts is written as the plugin record `plugin:dsh-defend/detection`: the host's `appendPluginRecord` stamps `ignorable: true` at commit, so strict readers skip the unknown record instead of refusing the log (re-verified 2026-12-09 against the installed `0.2.3-alpha.4`: the record carries the marker and `checkSessionLog` reconstructs the log). `Session.append` on those lines still drops the options bag, so the old `defend/detection` path is no longer the default write; `0.1.x` and `0.2.0`–`0.2.2` have no marker-capable API and stay fail-closed-disabled before the first append unless `detection.allowUnmarkedAudit: true` explicitly accepts the hazard. **Migration note:** `defend/detection` events written before 0.4.2 keep their old type and are never rewritten, and new builds no longer write that type; strict hosts read old logs containing unmarked events exactly as before. See [issue #2](https://github.com/PerryLink/dsh-defend/issues/2).

## Development

```sh
pnpm install        # node ^22.19 || >=24.9
pnpm run lint
pnpm run typecheck  # tsc: src + tests against the installed 0.4.0-alpha.1 peers
pnpm run typecheck:ci  # tsc against the published 0.4.0-alpha.1 types (no paths)
pnpm test           # vitest: 158 tests, 11 suites (6 Windows-only cases skip on POSIX)
pnpm run build      # tsdown bundle + tsc declarations (lib/)
pnpm run verify:self-contained  # dependency specs resolve from the registry
pnpm run verify:artifacts       # built ESM face + shipped files present
pnpm run check:readmes          # five-language README sync gate
pnpm pack           # the published tarball
```

### Benchmark

The red-team benchmark (per-category P/R/F1 over 105 samples, plus the 27/28 fixture floor) is published in [`benchmark/RESULTS.md`](benchmark/RESULTS.md); regenerate it with `node --experimental-strip-types benchmark/run.mjs` (zero new dependencies, no build step).

## Interoperability with other DSH plugins

This plugin registers listeners, a guard, a tool, a command, and a service; it registers no client slot, no HTTP route, and no patch override, and it does not patch prototypes, rewrite `process.env`, or replace the global fetch dispatcher. The exact shared surface is:

- **Tool and command names.** It registers one bare tool, `defend_report`, and one bare command, `defend`. Those are intentional public names; no collision has been observed in the DSH plugin ecosystem, but this is a compatibility choice, not a namespacing guarantee.
- **Service key.** It provides exactly one service key, `ctx.defend`, as a deliberate public contract. A `defend` service collision with another plugin is possible and should be treated as a host-level configuration conflict.
- **No slot collision.** It registers no client slot key, so it cannot contend for a `shadows-shipped-ui` seat.
- **No HTTP route collision.** It registers no `webServer` prefix.
- **No patch-layer collision.** The bundle patch only `insert`s its own row; it never overrides a built-in row's `config`.

**Shared listeners follow Cordis event semantics, not a broadcast guarantee.** It registers waterfall listeners on `agent/pre-step`, `tools/pre-execute`, `tools/post-execute`, and `system-prompt/assemble`, an observer on `session/event`, and a `tools.guard` backstop. Waterfall listeners run in order and a later listener can be skipped when an earlier one claims the decision; clean/allow paths delegate through `next()`, while block/ask decisions deliberately stop the chain. Configured tool-call blocks are additionally enforced monotonically through `tools.guard`; ask decisions stay cooperative. The plugin does not assume other listeners ran. These seams are shared with other policy plugins (for example `dsh-routing-suite`, `modlens`, `dsh-purge`, `dsh-agent-teams`, `dsh-context`, and `cc-safety-net`), and a block decision is meant to win for that call.

## Topics

`dsh`, `dsh-plugin`, `deepseek-harness`, `deepseek`, `cordis`, `security`, `prompt-injection`, `jailbreak`, `secret-scanning`, `ai-safety`

## Contributors

- [@PerryLink](https://github.com/PerryLink) — creator and maintainer: destructive-delete guard, the four-asset detection port, interception wiring, audit surface, and the five-language docs.
- [@cuohua](https://github.com/cuohua) — the precise report on `defend/detection` events landing unmarked and making sessions unresumable on stricter builds ([#2](https://github.com/PerryLink/dsh-defend/issues/2)); the runtime host-capability detection and the `ignorable`-marker discipline derive directly from that analysis.

## PerryLink DSH Plugin Family

This project is part of the DeepSeek Harness plugin family from [PerryLink](https://github.com/PerryLink). The roster stays collapsed below so every README keeps a short first screen; expand it to see every row and its status.

<details>
<summary>Expand all plugins</summary>

| Plugin | Status |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 FROZEN — see the repo README |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRED — see the repo README |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 FROZEN — see the repo README |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 FROZEN — see the repo README |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 FROZEN — see the repo README |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 FROZEN — see the repo README |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** |  |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🟢 Active — see the repo README |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 FROZEN — see the repo README |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** |  |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 FROZEN — see the repo README |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** |  |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRED — see the repo README |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRED — see the repo README |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>

## License

[Apache License 2.0](LICENSE) © 2026 dsh-defend contributors

### Install from the DSH Desktop market

All PerryLink plugins can be browsed in DSH Desktop's built-in market: **Market → Sources → add source → paste** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ select it**. Installation still goes through the market's npm identity verification and your confirmation.
