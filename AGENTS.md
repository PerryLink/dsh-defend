# AGENTS.md

Standalone DeepSeek Harness plugin repository (`dsh-defend`). Development follows the dsh-plugin-guide skill and the official plugin contract; this file records repo-local decisions.

## Layout

- `src/index.ts` — function-plugin contract (`name`/`inject`/`Config`/`apply`; NO default export). Two independent layers share this entry: the destructive-delete guard (prepend listener on `tools/pre-execute`, deny/ask only) and the detection layer (three interception points + report surfaces). It is a pure consumer of tool results: the two content walkers (`resultText`/`messagesText`) share `isRetiredToolResultWrapper`, a READ-ONLY fallback for the retired session-format-V3 `{ type: 'tool-result', toolCallId, content }` wrapper so pre-upgrade logs and fixtures keep scanning — V4 has no such block kind and the host's physical-row admission rejects it (`assertV4ToolResultMessage`), so the branch is unreachable on 0.1.7 hosts and the plugin never writes one.
- `src/detect/ac.ts` — pure TypeScript Aho-Corasick automaton (ported from Jailbreak-Detector's `pyahocorasick` usage; case-insensitive like upstream).
- `src/detect/types.ts` — the shared vocabulary: `Severity`/`Family`/`Surface` closed enums, `Rule`, `MatchInfo`, `ScanReport`, `CLEAN_REPORT`. `Surface` is this plugin's own pipeline-point vocabulary — its `'tool-result'` member names the `tools/post-execute` interception point and is NOT the retired session-format-V3 `tool-result` content block (absent from `ContentBlockMap` since V4); a mechanical scan for that block kind false-positives here.
- `src/detect/rules.ts` — the injection/jailbreak rule library: 25 Prompt-Injection-Payloads rules (upstream ids/severities, signature needles + tolerant regexes) + 25 Jailbreak-Detector patterns (`jd-*` ids, category-tolerant regexes).
- `src/detect/secrets.ts` — 12 secret grammars (1 ported upstream `sk-…`, 11 extended issuer patterns) + `SECRET_TYPE_BY_RULE_ID`. Regex-only by design: secret matching is structural, never literal.
- `src/detect/scanner.ts` — one automaton over all needles + per-rule regexes; length cap, one match per rule, secret-type annotation, `safeSnippet` (in-place redaction for secret spans).
- `src/events.ts` — `defend/detection` `SessionEventMap` member (declaration merging) + payload type + `AuditAppend`, the append surface that requests the envelope's `ignorable: true` marker. Pre-marker hosts (every released line so far — rc8 and 0.1.1-rc.x re-verified) silently drop the options bag, and host master (0.1.2-alpha.1+, 42dc2a46c2) removed the envelope and fail-closes on unknown event types — so the runtime decides BEFORE the first append (peer-version pre-check; unresolvable versions fail closed) and disables session-log audit with a one-time warning — `detection.allowUnmarkedAudit: true` opts back in (see https://github.com/PerryLink/dsh-defend/issues/2). 0.1.2-rc.1 retains the envelope field for stored-log read compatibility only; its `Session.append` third argument is a `SurfaceIntent` for surface events and still cannot stamp the marker, so the fail-closed classification holds for alpha.5 as well. `0.1.7-alpha.1` and the `0.2` corridor re-verified against the published `0.2.1-alpha.1`: `Session.append<T>` still types the third argument as `SurfaceIntent` only when `T extends SurfaceEventType`, `append` reads only `sourceEventSeqs`/`surfaceOp` out of the options bag (`{ ignorable: true }` is dropped), and the read path still refuses an unknown event type unless its envelope carries `ignorable` — `defend/detection` being an out-of-repo plugin event is outside `KNOWN_SESSION_EVENT_TYPES` by construction, so the classification is unchanged on this line.
- `fixtures/` — `attacks.json` (28 Prompt-Attack-Dataset attacks verbatim) and `clean.txt` (zero-false-positive corpus). The benchmark test pins the measured detection-rate floor; raising the floor needs new rules, lowering it needs a PR explanation.
- `tests/` — vitest; real Cordis `Context` + real `SessionStore`/`Session`/`ToolRuntime`/`Commands`/`ApprovalService` from the installed `0.1.7-rc.2` peers; the agent object is a structural fake. `guard-hook.spec.ts` covers the destructive-delete guard, `detect.spec.ts` the pure layer, `defend-detect.spec.ts` the interception wiring through real waterfalls (including the retired-V3 wrapper read compatibility), `audit-support.spec.ts` the ignorable-marker host-capability degradation.

## Commands

Commands are declared in `package.json`; run them from the repository root.

```sh
pnpm run lint
pnpm run typecheck && pnpm run typecheck:ci
pnpm test
pnpm run build
pnpm run verify:self-contained && pnpm run verify:artifacts && pnpm run check:lockfile
```

## Hard rules applied here

- **Waterfall discipline.** Every interception listener calls `next()` on every pass-through — including the `allow` tier — and only claims a call with a deliberate deny/ask/block/reject. The guard's deny path is the one intentional short-circuit (prepend, occupies the first slot).
- **Decisions ride official seams.** deny/ask on `tools/pre-execute` (PreToolDecision), accept/block on `tools/post-execute` (PostToolDecision), enter/reject on `agent/pre-step` (PreStepDecision), ask through `ctx.approval` (`request` → `allowed-once`). No answerer = fail closed. `agent/request` is deliberately NOT intercepted — it is the LLM-call-config waterfall with no message content.
- **Seam-checked facts (verified against the checkout, recorded here so nobody re-derives them):** post-execute cannot replace the value of a FAILED result; `agent/pre-step` reject carries no reason (the audit event does); approval outcomes are `allowed-once`/`rejected`/`cancelled`/`unavailable`.
- **Secrets stay type-only.** Match records, audit events, and the report ring buffer never carry matched text; `safeSnippet` redacts credential spans in place.
- **Model-visible ⟺ logged.** The model-visible part of every interception is the deny/ask reason or the post-execute feedback; the `defend/detection` event carries the same rule facts so decisions reconstruct from the session log.
- **Bounded everything.** Scan length cap, one match per rule, ring-buffer cap, diff-less reports. Clean inputs cost one automaton pass.
- **Optional services fail closed.** `approval`/`tools`/`commands` are read with `ctx.get()`; missing services degrade (deny instead of ask, skip the report surfaces) instead of breaking the guard.
- **No hardcoded tunables.** Every action tier, cap, and switch is a Schemastery `Config` field documented in `cordis.patch.yml` and the five READMEs.

## Gate

`pnpm run typecheck && pnpm run typecheck:ci && pnpm test && pnpm run build && pnpm run verify:self-contained && pnpm run verify:artifacts && pnpm run check:lockfile && pnpm pack`

`typecheck` resolves `@deepseek-ai/*` from the installed `0.1.7-rc.2` devDependencies (this repo has no tsconfig paths); `typecheck:ci` checks against the published `0.1.7-rc.2` types (explicit empty paths). Both stay green — see dsh-click's AGENTS.md for the shared rationale. `pnpm-workspace.yaml` carries self-referential `overrides` rows for `dsh-agent`/`dsh-llm` at `^0.1.7-rc.2`: pnpm matches a prerelease range only against its own `[major, minor, patch]` tuple, so without them a transitive peer resolves separately and installs a second copy of the host type graph (`X incorrectly extends Y`).

**The loader row must stay loud (cross-repo check, re-measured on the `0.2.1-alpha.1` host line).** The repo now resolves `cordis-plugin-loader@1.0.6-alpha.1`, which dropped the failure surface `await()` had in `1.0.3`/`1.0.4`: 1.0.6's body only drains `_initTask || fiber.inertia` and returns, so a row whose config fails to parse no longer makes `loader.await()` reject. `Entry._init()` does not surface it either — cordis's `Fiber._reload()` catches the validation error, reports it through `ctx.logger.error(...)` and parks the fiber in `FiberState.FAILED` — and cordis's `LoggerService` registers no exporter by default (buffer only), so in this sink-less composition the report vanished and the invalid-config negation exited 1 on the downstream `/defend command is missing from the commands registry` symptom. `scripts/loader-runner.mjs` therefore walks `ctx.loader.entries()` and re-throws the first `FiberState.FAILED` row's logged error (`rethrowFirstFailedRow`, `DSH_LOADER_RUNNER_NO_RETHROW=1` disables it for re-measurement only), which is what keeps the negation asserting the loader's own reason (`- $.enabled expected boolean but got yes`) rather than this suite's own "row did not mount" throw.

## Release

`scripts/release.mjs` does not exist here; the release step is manual: stamp CHANGELOG `[Unreleased]` → `[x.y.z] - <UTC date>`, re-run the full gate, commit `chore(release): x.y.z`, tag `v<x.y.z>`, push `--follow-tags`. The release workflow publishes to npm with provenance and builds the GitHub Release from the changelog section.

## Docs

- Five-language READMEs (`README.md`, `README-zh.md`, `README-es.md`, `README-pt.md`, `README-hi.md`) — keep all five in sync; the English file is the source of truth.
- GitHub topics `dsh`, `dsh-plugin`, `deepseek-harness`, `deepseek`, `cordis`, `security`, `prompt-injection`, `jailbreak`, `secret-scanning`, `ai-safety` (mirror `package.json` keywords; the ecosystem's visibility channel is the `dsh-plugin` topic).
- License is Apache-2.0 (`LICENSE` + package.json `license`). `THIRD_PARTY_NOTICES.md` documents the four upstream assets and the ported content.
