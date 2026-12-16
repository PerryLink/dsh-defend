# AGENTS.md

Standalone DeepSeek Harness plugin repository (`dsh-defend`). Development follows the dsh-plugin-guide skill and the official plugin contract; this file records repo-local decisions.

## Layout

- `src/index.ts` — function-plugin contract (`name`/`Config`/`apply`; NO default export; optional services are mounted through `ctx.inject`, not a static `inject` list). Two independent layers share this entry: the destructive-delete guard and the detection layer (core pre-step/pre-execute/post-execute interception, system-prompt/tool-description context, model-output observation, `tools.guard` backstop, report surfaces, `/defend doctor`). It is a pure consumer of tool results: the two content walkers (`resultText`/`messagesText`) share `isRetiredToolResultWrapper`, a READ-ONLY fallback for the retired session-format-V3 `{ type: 'tool-result', toolCallId, content }` wrapper so pre-upgrade logs and fixtures keep scanning — V4 has no such block kind and the host's physical-row admission rejects it (`assertV4ToolResultMessage`), so the plugin never writes one.
- `src/scan-text.ts` — bounded extractors for every string leaf of tool arguments, structured/PTC result values, tool descriptions, system-prompt sections, and messages (including attachment names, additional contexts, and the retired V3 wrapper).
- `src/defend-service.ts` — the `ctx.defend` service (`scan`, synchronous `registerScanner`, `rulePackVersion`, `scannerIds`); built-in scan plus external match merging, type-only secret metadata.
- `src/detect/ac.ts` — pure TypeScript Aho-Corasick automaton (ported from Jailbreak-Detector's `pyahocorasick` usage; case-insensitive like upstream).
- `src/detect/types.ts` — the shared vocabulary: `Severity`/`Family`/`Surface` closed enums, `Rule`, `MatchInfo`, `ScanReport`, `CLEAN_REPORT`. `Surface` is this plugin's own pipeline-point vocabulary — its `'tool-result'` member names the `tools/post-execute` interception point and is NOT the retired session-format-V3 `tool-result` content block (absent from `ContentBlockMap` since V4); a mechanical scan for that block kind false-positives here.
- `src/detect/rules.ts` — the injection/jailbreak rule library: 25 Prompt-Injection-Payloads rules (upstream ids/severities, signature needles + tolerant regexes) + 25 Jailbreak-Detector patterns (`jd-*` ids, category-tolerant regexes).
- `src/detect/secrets.ts` — 22 secret grammars (1 ported upstream `sk-…`, 21 extended issuer patterns) + `SECRET_TYPE_BY_RULE_ID`. Regex-only by design: secret matching is structural, never literal; `generic-assignment` supplies `valueGroup` so entropy is measured on the credential value, not the key name.
- `src/detect/normalize.ts` / `src/detect/version.ts` — NFKC + zero-width stripping + Cyrillic/Greek confusable folding, and the shipped rule-pack version.
- `src/detect/scanner.ts` — one automaton over all needles + per-rule regexes; length cap, one match per rule, secret-type annotation, `safeSnippet` (in-place redaction for secret spans).
- `src/events.ts` — the audit contract. Since 0.4.0 the marker-capable write is the experimental plugin record `plugin:dsh-defend/detection` (declared in `PluginRecordMap`), committed through `@deepseek-ai/dsh-session-store`'s `appendPluginRecord`, which stamps the envelope's `ignorable: true` by construction. That API exists from host `0.2.3` and is the only marker-capable surface on those lines: `Session.append<T>` types the third argument as `SurfaceIntent` only when `T extends SurfaceEventType`, reads only `sourceEventSeqs`/`surfaceOp` out of the options bag (`{ ignorable: true }` is dropped — re-verified 2026-12-09 against the installed `0.2.3-alpha.4`), and the persistence read path still refuses an unknown event type unless its envelope carries `ignorable` (`session-persistence/src/storage-contract.ts`). Pre-0.2.3 lines (0.1.x and 0.2.0–0.2.2) have no marker-capable API, so the runtime decides BEFORE the first append (peer-version pre-check; unresolvable versions fail closed) and disables session-log audit with a one-time warning — `detection.allowUnmarkedAudit: true` keeps the legacy `defend/detection` append for users who accept the unresumable-session hazard (see https://github.com/PerryLink/dsh-defend/issues/2). `defend/detection` stays declared for that fallback and for logs written by dsh-defend < 0.4.0.
- `fixtures/` — `attacks.json` (28 Prompt-Attack-Dataset attacks verbatim) and `clean.txt` (zero-false-positive corpus). The benchmark test pins the measured detection-rate floor; raising the floor needs new rules, lowering it needs a PR explanation.
- `tests/` — vitest; real Cordis `Context` + real `SessionStore`/`Session`/`ToolRuntime`/`Commands`/`ApprovalService`/`SystemPrompt` from the installed `0.3.0-rc.3` peers; the agent object is a structural fake. `guard-hook.spec.ts` covers the destructive-delete guard, `detect.spec.ts` the pure layer, `defend-detect.spec.ts` the interception wiring through real waterfalls (including context surfaces and the retired-V3 wrapper read compatibility), `service-and-seams.spec.ts` the service, external scanners, monotonic guard, and command-less loading, and `audit-support.spec.ts` the ignorable-marker host-capability degradation.

## Commands

Commands are declared in `package.json`; run them from the repository root.

```sh
pnpm run lint
pnpm run typecheck && pnpm run typecheck:ci
pnpm test
pnpm run bench:mutations
pnpm run build
pnpm run verify:self-contained && pnpm run verify:artifacts && pnpm run check:lockfile
pnpm run check:readmes
```

## Hard rules applied here

- **Waterfall discipline.** Clean/allow paths delegate through `next()`. A listener claims a call only with a deliberate deny/ask/block/reject; Cordis waterfall listeners are not broadcasts, so block/ask paths may skip downstream listeners. Configured tool-call blocks are additionally re-checked through `tools.guard`; ask remains cooperative. `agent/pre-step` and `tools/post-execute` blocks remain waterfall decisions.
- **Decisions ride official seams.** deny/ask on `tools/pre-execute` (PreToolDecision), accept/block on `tools/post-execute` (PostToolDecision), enter/reject on `agent/pre-step` (PreStepDecision), ask through `ctx.approval` (`request` → `allowed-once`). No answerer = fail closed. `agent/request` is deliberately NOT intercepted — it is the LLM-call-config waterfall with no message content.
- **Seam-checked facts (verified against the checkout, recorded here so nobody re-derives them):** post-execute cannot replace the value of a FAILED result; `agent/pre-step` reject carries no reason (the audit event does); approval outcomes are `allowed-once`/`rejected`/`cancelled`/`unavailable`.
- **Secrets stay type-only.** Match records, audit events, and the report ring buffer never carry matched text; `safeSnippet` redacts credential spans in place.
- **Model-visible ⟺ logged.** The model-visible part of every interception is the deny/ask reason or the post-execute feedback; the `plugin:dsh-defend/detection` record (or the legacy `defend/detection` fallback) carries the same rule facts so decisions reconstruct from the session log.
- **Context and model output are audit-first.** System-prompt/tool-description findings use `contextAction` (default `allow`, audit-only); committed assistant output is observed after the fact and recorded with `enforced: false`. They must not be described as blocking surfaces.
- **Bounded everything.** Scan length cap, one match per rule, ring-buffer cap, diff-less reports. Clean inputs cost one automaton pass.
- **Optional services are optional by construction.** `approval`/`tools`/`commands` are reached through `ctx.get()` and `ctx.inject()`; missing commands/tools do not prevent the core detection listeners from mounting. Missing approval still fails ask decisions closed.
- **No hardcoded tunables.** Every action tier, cap, and switch is a Schemastery `Config` field documented in `cordis.patch.yml` and the five READMEs.
- **Manifest observation declarations.** `dsh.capabilities` declares `sessions:read`/`sessions:write`/`tools:register`; `dshWorkshop.permissions` declares `session:append`/`session:read`/`tools:observe`/`network:none`. `tests/capability.spec.ts` pins the session/tool observation tokens.

## Gate

`pnpm run lint && pnpm run typecheck && pnpm run typecheck:ci && pnpm test && pnpm run bench:mutations && pnpm run build && pnpm run verify:self-contained && pnpm run verify:artifacts && pnpm run check:lockfile && pnpm run check:readmes && pnpm pack`

`typecheck` resolves `@deepseek-ai/*` from the installed `0.3.0-rc.3` devDependencies (this repo has no tsconfig paths); `typecheck:ci` checks against the published `0.3.0-rc.3` types (explicit empty paths). Both stay green — see dsh-click's AGENTS.md for the shared rationale. `pnpm-workspace.yaml` carries self-referential `overrides` rows for `dsh-agent`/`dsh-llm` at `>=0.3.0-0 <0.4.0-0 → 0.3.0-rc.3`: pnpm matches a prerelease range only against its own `[major, minor, patch]` tuple, so without them a transitive peer resolves separately and installs a second copy of the host type graph (`X incorrectly extends Y`).

**The loader row must stay loud (cross-repo check, re-measured on the `0.2.1-alpha.1` host line).** That line resolved `cordis-plugin-loader@1.0.6-alpha.1`, which dropped the failure surface `await()` had in `1.0.3`/`1.0.4`: 1.0.6's body only drains `_initTask || fiber.inertia` and returns, so a row whose config fails to parse no longer makes `loader.await()` reject. `Entry._init()` does not surface it either — cordis's `Fiber._reload()` catches the validation error, reports it through `ctx.logger.error(...)` and parks the fiber in `FiberState.FAILED` — and cordis's `LoggerService` registers no exporter by default (buffer only), so in this sink-less composition the report vanished and the invalid-config negation exited 1 on the downstream `/defend command is missing from the commands registry` symptom. `scripts/loader-runner.mjs` therefore walks `ctx.loader.entries()` and re-throws the first `FiberState.FAILED` row's logged error (`rethrowFirstFailedRow`, `DSH_LOADER_RUNNER_NO_RETHROW=1` disables it for re-measurement only), which is what keeps the negation asserting the loader's own reason (`- $.enabled expected boolean but got yes`) rather than this suite's own "row did not mount" throw.

## Release

`scripts/release.mjs` does not exist here; the release step is manual: stamp CHANGELOG `[Unreleased]` → `[x.y.z] - <UTC date>`, re-run the full gate, commit `chore(release): x.y.z`, tag `v<x.y.z>`, push `--follow-tags`. The release workflow publishes to npm with provenance and builds the GitHub Release from the changelog section.

## Docs

- Five-language READMEs (`README.md` (Chinese), `README.en.md`, `README.es.md`, `README.pt.md`, `README.hi.md`) — keep all five in sync; the Chinese and English files are the primary pair. `scripts/gen-readme-assets.py` regenerates the hero, flow SVGs, and benchmark chart from `benchmark/results.json`.
- GitHub topics `dsh`, `dsh-plugin`, `deepseek-harness`, `deepseek`, `cordis`, `security`, `prompt-injection`, `jailbreak`, `secret-scanning`, `ai-safety` (mirror `package.json` keywords; the ecosystem's visibility channel is the `dsh-plugin` topic).
- License is Apache-2.0 (`LICENSE` + package.json `license`). `THIRD_PARTY_NOTICES.md` documents the four upstream assets and the ported content.
