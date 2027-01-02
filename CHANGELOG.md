# Changelog

## [Unreleased]

## [0.5.7] - 2027-01-02

- Docs: standardize the 11-language READMEs, market docs, and documentation gate.
- Release: patch version bump.

## [0.5.6] - 2026-12-24

- Compatibility: align with DeepSeek Harness 0.4.0-alpha.1 (`dsh-v0.4.0-alpha.1`); refresh devDependencies/toolchain pins, append-only peer/engines clauses, and the five-language README verification stamps.

## [0.5.5] - 2026-12-23

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.5.4] - 2026-12-21

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.5.3] - 2026-12-20

- Add v2 modules, tests and main-entry wiring.

## [0.5.2] - 2026-12-18

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.4 and refresh the README verification stamps; devDependencies/toolchain pins are aligned to 0.3.0-rc.4 (engines.dsh/peers only append >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.5.1] - 2026-12-16

### Fixed

- The delete guard no longer prefix-protects parent directories that normally contain project workspaces (`/home`, `/Users`, `/var`, `/opt`, `/root`, `%USERPROFILE%\AppData`, and the Windows `Users` tree). Those exact parent roots, sensitive config directories, and system directories remain protected, so recursive cleanup inside a normal home or temporary workspace works again on macOS, Windows, and Linux. The same patch adds cross-platform regression tests and updates the README test count to 158.

## [0.5.0] - 2026-12-16

### Added

- **DeepSeek Harness 0.3.0-rc.3 / Cordis 4.2.1 support.** The `./detect` subpath exports the pure scanner (rules, normalization, rule-pack version). `ctx.defend` provides `scan(text)`, synchronous `registerScanner({ id, scan })`, `rulePackVersion`, and `scannerIds`. `/defend doctor` reports the rule pack, host peer, guard, audit, and context settings.
- **New coverage.** `contextAction` (default `allow`, audit-only), `scanContexts`, `scanModelOutput`, and per-rule `ruleActions`. Scans system-prompt sections, current tool descriptions/parameter schemas, every string leaf of tool arguments, structured/PTC result values, additional contexts and attachment names, final downstream post-execute decisions, and committed assistant output (audit-only, `enforced: false`).
- **Monotonic block backstops.** `tools.guard` re-checks configured pre-execute detection blocks and delete-deny decisions even if an earlier waterfall listener skips the prepended gate.
- **Audit and report facts.** Detection events carry all matches, `toolName`/`callId`, `rulePackVersion`, and host version; `defend_report` exposes an allowed/audit-only count.
- **Normalization and rules.** NFKC plus zero-width stripping and Cyrillic/Greek confusable folding; 22 secret grammars (up from 12) and a rule-pack version constant. The generic-assignment entropy gate measures the captured value, not the key name.

### Changed

- **Services are optional by construction.** The static `inject = ['commands']` was removed; commands and tools mount through `ctx.inject`, so core detection still loads without them. The READMEs and package metadata no longer describe the plugin as frozen; 0.5.0 resumes feature work.
- **Delete-gate paths are stricter.** Relative targets are refused (the `cd`/`workdir` ambiguity); POSIX comparisons are case-sensitive; the live `workingDirectory` service replaces `session.header.cwd` when present; non-local hosts fail closed for recursive deletes; the default tool set includes `pwsh` and the `ri` alias. The guard also recognizes PowerShell `-r`…`-recurse`, POSIX option clusters, and `cmd /s`.
- **Old README claims corrected.** Tool-call waterfall listeners are not a broadcast guarantee; only pre-execute block tiers are monotonic; model output and context surfaces are audit-only. The five READMEs still share 19 sections and 20 config keys.
- **Manifest observation metadata.** `dsh.capabilities` now declares `sessions:read`; workshop permissions add `session:read` and `tools:observe` for the session/event model-output observer and pre-step tool-description scan. README examples were refreshed to the current `/defend` output, and brittle source-line citations were replaced with test names.
- **Capture and doc gates.** The demo GIF and test-run hero screenshot were regenerated with current counts; `screenshots.json` captions were updated, `check:readmes` now requires the shared visual assets in every language, and `verify:artifacts` checks those shipped files.
- **Doctor gate refreshed.** `.github/workflows/plugin-doctor.yml` now uses the renamed `dsh-clinic` gate and README badge links point to the clinic; the local static R/K run passes with no warnings.
- **Dependencies:** DSH devDependencies/peers to 0.3.0-rc.3, Cordis 4.2.1, loader/include 1.2.1, schemastery 3.20.1; added `@deepseek-ai/dsh-system-prompt` and `@deepseek-ai/dsh-user-approval` peers.

### Fixed

- Coverage truncation now combines the visible match action and the hidden-tail action through `effectiveOutcome` instead of only checking coverage when no matches were visible. Pre-execute, pre-step, post-execute, context surfaces, and the guard all use the strongest configured action.
- `generic-assignment` no longer false-positives on `password: passwordpasswordpa`; the benchmark now reports 1.000 precision/recall/F1 on all three categories of the 105-sample in-distribution set. The upstream fixture floor remains 27/28.
- A failing external scanner or malformed match is logged and skipped; thrown error text is not echoed because it may contain scanned credentials.

## [0.4.3] - 2026-12-15

### Fixed

- Security, correctness, documentation, and DSH 0.3.x compatibility fixes from the 2026-12-14 audit; peer dependencies aligned to the 0.3 line.
- Docs: refresh the verified-host row in all five READMEs to `dsh-v0.3.0-rc.1` (2026-12-12) and add the missing DSH Desktop market install section to `README.en.md`. No code/API change (frozen repository).

## [0.4.2] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-rc.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.4.1] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-alpha.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-alpha.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.4.0] - 2026-12-09

### Breaking

- **The session audit event type is now `plugin:dsh-defend/detection`.** On
  hosts that expose `appendPluginRecord` (`@deepseek-ai/dsh-session-store`
  0.2.3+), the audit is written as an experimental plugin record through that
  API, because it is the only surface on those lines that stamps the
  envelope's `ignorable: true` marker by construction — `Session.append` still
  drops the options bag for non-surface event types (verified 2026-12-09
  against the installed `0.2.3-alpha.4`), and the persistence reader refuses
  unknown unmarked event types, so the previous append path could not turn
  session-log audit on there without making sessions unresumable. Records
  written by dsh-defend < 0.4.0 keep the old `defend/detection` type and are
  not rewritten; new builds never write the old type. Tooling that reads the
  session log must accept the `plugin:` record name (it is skipped by any
  reader that does not know it, because the marker is present).
- **`isUnmarkedHostVersion` no longer classifies the 0.2.3+ line as
  unmarked.** `0.2.3-alpha.4` is auditable again via the record API;
  `0.1.x` and `0.2.0`–`0.2.2` remain fail-closed-disabled unless
  `detection.allowUnmarkedAudit: true` (which keeps the legacy
  `defend/detection` append and its documented risk).

### Fixed

- **The 10k scan cap no longer silently drops an appended payload.**
  `detection.maxScanChars` now defaults to `160000` and the runtime treats an
  input that exceeds it as uncovered: the injection action tier decides
  ask/block instead of passing the message, tool arguments, or tool result
  through unexamined. The regression test appends an injection after 10,050
  filler characters and requires a hit.
- **`capability.json` rule inventory corrected.** `rules.total` is 62 (25
  Prompt-Injection-Payloads rules + 25 Jailbreak-Detector patterns + 12
  secret grammars), split into 51 ported and 11 extended rules; a consistency
  test derives the total from the rule arrays.

### Changed

- README first screen now states the division of labor with the official
  sandbox (destructive operations there, injection/secrets here); the frozen
  status and the competitor comparison moved below the feature description.
  No product un-freeze.

## [0.3.32] - 2026-12-05

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.4 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.3.27] - 2026-11-05

### Changed

- **Host 0.2.2 line support.** devDependencies move from 0.2.1-rc.2 to 0.2.2-rc.1; `@deepseek-ai/cordis` moves to 4.1.0, `cordis-plugin-include`/`cordis-plugin-loader` to 1.1.0, and `@deepseek-ai/schemastery` to ~3.19.0 so a single copy resolves against `@deepseek-ai/dsh-llm` 0.2.2. `engines.dsh` appends `>=0.2.2-0 <0.3.0` (append-only) and `engines.node` becomes `^22.19.0 || >=24.9.0`. No behaviour change in `src/`: only the pinned host family and the test harness move.

### Fixed

- Add `@deepseek-ai/dsh-package-manifest`: `@deepseek-ai/dsh-llm` 0.2.2's published types import it but its manifest does not declare it.
- The test harness mounts `@deepseek-ai/dsh-tool-executor-native` and `@deepseek-ai/dsh-session-projection`: 0.2.2 moved raw batch execution behind a pluggable executor (`tools.execute` rejects until one is selected) and `ApprovalService` statically injects `sessionProjections`. It also mounts the real `@deepseek-ai/dsh-system-prompt`, whose `getContextOrder`/`context` the approval service calls during init.
- The `defend_report` assertions use the 0.2.2 batch execute shape (`calls[]` carrying a JSON string argument) and unwrap `batch.results[0]?.result`.

## [0.3.24] - 2026-10-19

### Fixed

- **A later command's `-Recurse` no longer taints an earlier non-recursive delete (issue #12).** The guard now splits a script on `;`, newlines, `&&`, and `||` (quotes respected; pipelines stay one unit) and evaluates each simple command independently. Relative targets are still refused by the existing explicit-absolute-path policy.

## [0.3.23] - 2026-10-18

### Changed

- Move `tsdown`/`typescript` (and `@types/react` where present) from runtime dependencies to devDependencies. Git installs still build: pnpm installs devDependencies for a git dependency and runs `prepare`; npm tarballs ship the built `lib/`. The runtime tree no longer carries the build chain.

## [0.3.22] - 2026-10-18

### Changed

- Add a 1280×720 hero and a 960×540, 4-second terminal GIF rendered from the test run; `screenshots.json` is an object array and `capture.json` records the command.

## [0.3.21] - 2026-10-10

### Changed

- The README now carries the terminal demo and an animated version of it: the same
  real run, shown assembling line by line. The static image stays as the primary
  one, because a crawler or an assistant can read a PNG and cannot read a GIF.

  Both frames are that plugin's own output — the card is generated by running its
  code over its own fixture, not drawn by hand.

## [0.3.20] - 2026-10-05

### Changed

- Correct the release date in the previous section, which was stamped with the literal string `undefined` by the release stamper. No content or behaviour change; the version is bumped only because npm will not republish an existing version.

## [0.3.19] - 2026-10-05

undefined

## [0.3.18] - 2026-10-05

Adds the versioned five-language **interoperability declaration** to the READMEs: the plugin records, against DSH `0.2.0-rc.2`, every injection point it owns and why none of them collide with another plugin — no tool-name, service-key, slot, HTTP-route, patch-layer or global-mutation overlap, and, for each ordering-sensitive event it listens on, that the listener delegates through `next()` so a shared waterfall chain is never short-circuited. Verified by `dsh-plugin-doctor` K10-K14 (checkset `R0-R8+K1-K14+D0-D3,D9+CC1-CC5/3`). Documentation only; no behaviour change.

## [0.3.17] - 2026-10-04


### Fixed

- Session-log audit is disabled BEFORE the first append on the `0.2` corridor. `isUnmarkedHostVersion` classified only the `0.1.x` lines, so the installed `@deepseek-ai/dsh-session@0.2.1-alpha.1` peer fell through to the "possibly marker-aware" probe path — and the probe's first append landed **one unmarked `defend/detection` event** in the log before the sink learned the host cannot stamp the marker, which is exactly the pollution the guard exists to prevent. Verified against the published `0.2.1-alpha.1`: `append(type, data, ...opts)` reads only `sourceEventSeqs`/`surfaceOp` out of the options bag and builds the envelope as `{ type, seq, time, data }` plus that surface metadata, so `{ ignorable: true }` is dropped. `0.2.x` **prereleases** are now classified unmarked alongside the measured `0.1.x` lines (a stable `0.2.x` still fails open into the probe, since a future line may add the append option). Net effect on the `0.2.1-alpha.1` host: `/defend` reports the fail-closed degradation and no audit event is written, instead of one unmarked event per first detection.
- The two Loader negative regressions in `tests/composition.spec.ts` fail on the real reason again. `cordis-plugin-loader@1.0.6-alpha.1` (the loader the `0.2.1-alpha.1` host line resolves) dropped the failure surface `await()` had in 1.0.3/1.0.4: its body only drains `_initTask || fiber.inertia`, and cordis's `Fiber._reload()` reports a rejected row through `ctx.logger.error` while parking the fiber in `FiberState.FAILED` — a report this exporter-less composition swallowed. Both cases therefore exited non-zero on the runner's own downstream "/defend command is missing from the commands registry" symptom instead of the loader's reason. `scripts/loader-runner.mjs` now walks `ctx.loader.entries()` and re-throws the first failed row's logged error (`rethrowFirstFailedRow`; `DSH_LOADER_RUNNER_NO_RETHROW=1` disables it for re-measurement only), so the invalid-config negation sees the loader's own `- $.enabled expected boolean but got yes` again. No shipped behavior changes beyond the audit classification above.

### Changed

- Host pins move to `0.2.1-alpha.1`; re-verified against that host line. Every `@deepseek-ai/dsh-*` dev/test dependency now pins `0.2.1-alpha.1`, the `dshWorkshop.compatibility.dshVersions` timeline appends `0.2.1-alpha.1`, and the compatibility baseline in every README records the `dsh-v0.2.1-alpha.1` host. The declared host ranges (`engines.dsh` and the `peerDependencies` union) gain the `|| >=0.2.0-0 <0.3.0 || >=0.2.1-0 <0.3.0` clauses: the previous upper bound was `<0.2.0`, which under semver rejects every 0.2.x host, so the probe host itself was not installable. Nothing was narrowed — the `0.1.x` clauses are unchanged, in place and in order.

## [0.3.16] - 2026-09-25

### Changed

- Host pins move to `0.1.7-rc.2`; re-verified against that host line. Every `@deepseek-ai/dsh-*` dev/test dependency now pins `0.1.7-rc.2`, the `dshWorkshop.compatibility.dshVersions` timeline appends `0.1.7-rc.2`, and the compatibility baseline in every README records the `dsh-v0.1.7-rc.2` host. The declared host ranges (`engines.dsh` and the `peerDependencies` union) are deliberately **unchanged** — they already admit `0.1.7-rc.2`, and a range is what the manifest accepts, not what has been tested.

## [0.3.15] - 2026-09-24
### Changed

- Move the `@deepseek-ai/dsh-*` host pins to the published `0.1.7-rc.1` line and re-verify this plugin against that host line.
- `dshWorkshop.compatibility.dshVersions` records `0.1.7-rc.1`; the five-language README compatibility rows name `dsh-v0.1.7-rc.1`.

## [0.3.14] - 2026-09-23

### Changed

- Move the eight `@deepseek-ai/dsh-*` dev/test pins from `0.1.7-alpha.1` to `0.1.7-alpha.2`, so the suite executes the alpha.2 host packages instead of the alpha.1 ones it was still testing against.
- The declared host range gains `|| >=0.1.7-0 <0.2.0` on all six sites (`engines.dsh` plus the five `peerDependencies` bands), which now read `>=0.1.2-rc.1 <0.2.0 || >=0.1.5-alpha.1 <0.2.0 || >=0.1.6-0 <0.2.0 || >=0.1.7-0 <0.2.0`. This is a correctness fix, not a tightening: under npm semver's prerelease rule a comparator set whose only prerelease comparators sit on earlier `[major, minor, patch]` tuples cannot admit a later alpha, so the three-clause range could not match the very host line this release targets. The three existing segments are kept in place and order and nothing was narrowed; the five READMEs quote the range verbatim.
- `dshWorkshop.compatibility.dshVersions` records `0.1.7-alpha.2`; the five-language README compatibility rows state the verified `dsh-v0.1.7-alpha.2` line; `compat.yml` installs the `0.1.7-alpha.2` CLI and bundle. `pnpm-workspace.yaml`'s self-referential `dsh-agent` / `dsh-llm` `overrides` rows — which keep a transitive peer from resolving separately and installing a second copy of the host type graph — move to `^0.1.7-alpha.2`.
- `AGENTS.md` states the alpha.2 line in its checks and layout notes, and `tests/audit-support.spec.ts` names the same line.

## [0.3.13] - 2026-09-22

### Changed

- Adapt to DeepSeek Harness `dsh-v0.1.7-alpha.1`: raise the `@deepseek-ai/dsh-*` dev/test pins from `0.1.6-alpha.2` to `0.1.7-alpha.1`, `@deepseek-ai/cordis` to `^4.0.3` (4.0.2 does not export `Volatile`) and `@deepseek-ai/schemastery` to `^3.18.3`; record `0.1.7-alpha.1` in `dshWorkshop.compatibility.dshVersions`. The pack now resolves `cordis@4.0.3`, `schemastery@3.18.3` and exactly one copy of the host type graph. Peer ranges are deliberately left loose (no supported host line is dropped), so `engines.dsh` and the `peerDependencies` bands are unchanged. **Deviation from the batch brief:** the brief also floated `0.1.5-rc.3`, but that is the *old-contract* next line (`kind: 'plugin'` and friends are still present there), so a fix verified against it would not typecheck against the host; `0.1.7-alpha.1` is pinned instead.
- `pnpm-workspace.yaml` gains self-referential `overrides` rows (`'@deepseek-ai/dsh-agent@^0.1.7-alpha.1'`, `'@deepseek-ai/dsh-llm@^0.1.7-alpha.1'` → `0.1.7-alpha.1`): pnpm matches a prerelease range only against its own `[major, minor, patch]` tuple, so without them a transitive peer resolves separately and installs a second copy of the host type graph (`X incorrectly extends Y`). `minimumReleaseAgeExclude` gains the scope-wide `'@deepseek-ai/*'` row alongside the existing per-version record.

### Added

- Regression guards for the retired session-format-V3 tool-result wrapper (two read-compatibility tests plus a V4 control) and for the `0.1.6-alpha.2`/`0.1.7-alpha.1` lines in the `isUnmarkedHostVersion` table.

### Fixed

- Documented (no behavior change) the two content walkers on the retired V3 tool-result wrapper. `tool-result` stopped being a `ContentBlockMap` member in session format V4, and the host's physical-row admission now rejects a nested wrapper (`assertV4ToolResultMessage`: "content must not contain a released tool-result wrapper"), so the branch is unreachable on `0.1.7-alpha.1`; it is kept **read-only** so sessions and fixtures written before the upgrade still scan. `isRetiredToolResultWrapper` now carries the rationale in one place. dsh-defend has **no** tool-result producer — tool results are host-produced and only consumed — so no V4 producer migration was needed, and the repo constructs no message sources (the `kind: 'plugin'` catch-all removed from `MessageSourceMap` in this window is not reachable from here).
- Recorded that `0.1.7-alpha.1`'s `Session.append<T>` still types its third argument as a `SurfaceIntent` only for `T extends SurfaceEventType`, and that the read path still refuses an unknown event type unless its envelope carries `ignorable` — `defend/detection` is an out-of-repo plugin event and therefore outside `KNOWN_SESSION_EVENT_TYPES` by construction. The fail-closed session-log-audit classification is therefore unchanged on this line (issue #2).

## [0.3.12] - 2026-09-19

### Added

- `pnpm run check:lockfile` (`scripts/check-lockfile-drift.mjs`) fails fast when `package.json` and `pnpm-lock.yaml` disagree; the probe is read-only and the documented checks chain runs it alongside the other gates.

### Changed

- The release workflow now publishes through **npm trusted publishing** (OIDC) instead of the long-lived `NPM_TOKEN` secret: `setup-node` no longer sets `registry-url` (its empty `_authToken` line made the registry answer 404 on PUT), npm is upgraded to >= 11.5.1 before publishing, and the "NPM_TOKEN is not set -> skip" guard is gone so a missing publisher cannot turn a release into a silent no-op.

## [0.3.11] - 2026-09-18

### Added

- `/defend` now renders the session-log audit state explicitly. On the `0.1.6-alpha.2` line `Session.append`'s third argument exists only for surface-eligible event types and is a `SurfaceIntent`, never an `ignorable` envelope, so the audit for the non-surface `defend/detection` type is deterministically disabled on this host line (issue #2) — the report now says so in one line instead of leaving the degradation to a single startup warning (`DetectionAuditSink.describe`).

### Changed

- Raise the `@deepseek-ai/dsh-*` dev/test pins from `0.1.5-rc.2` to `0.1.6-alpha.2`, add `dsh.manifestVersion: 1` and the canonical three-clause `engines.dsh`, and clear the baseline drift in `AGENTS.md`, the CI step name and the append-class comment in `src/events.ts`. No runtime behavior change for supported hosts.

## [0.3.10] - 2026-09-12

### Changed

- Rename the four translated READMEs to `README-<lang>.md`. npm selects the package-page readme as the first markdown file matching its `{README,README.*}` glob (`@npmcli/package-json`, publish path), and that glob order puts `README.<lang>.md` ahead of `README.md` — so npm was serving the Simplified-Chinese file for this package too (measured on 15/15 sampled packages of the family). The new names sit outside the glob, so the English source is served again. No content changed apart from the language-switcher link each translation holds to its siblings, and the repo readme gate still passes. Takes effect with the next release; an already-published version cannot gain a corrected readme retroactively.
- Pin the `@deepseek-ai/dsh-*` dev/test dependencies to the published `0.1.5-rc.2` line and record `0.1.5-rc.2` in `dshWorkshop.compatibility.dshVersions`; the monthly Compat workflow now runs against `0.1.5-rc.2`. The peer range `>=0.1.2-rc.1 <0.2.0 || >=0.1.5-alpha.1 <0.2.0` is unchanged, so no supported host line is dropped.

## [0.3.9] - 2026-09-10



### Changed

- Pin the `@deepseek-ai/dsh-*` dev/test dependencies to the published `0.1.5-rc.1` line and record `0.1.5-rc.1` in `dshWorkshop.compatibility.dshVersions`; the monthly Compat workflow now runs against `0.1.5-rc.1`. The peer range `>=0.1.2-rc.1 <0.2.0 || >=0.1.5-alpha.1 <0.2.0` is unchanged, so no supported host line is dropped.

### Docs

- Refresh the five-language README compatibility baseline to `dsh-v0.1.5-rc.1` (verified 2026-09-10).

## [0.3.8] - 2026-09-09

### Changed

- Align the `@deepseek-ai/dsh-*` peer ranges to `>=0.1.2-rc.1 <0.2.0 || >=0.1.5-alpha.1 <0.2.0` and pin the dev/test dependencies to the published `0.1.5-alpha.1` line: adaptation to DeepSeek Harness `dsh-v0.1.5-alpha.1` (session format V3, `ctx.agent` removal, `Inbox` type-only interface); runtime behavior is unchanged for every supported host line.
- Record `0.1.5-alpha.1` in `dshWorkshop.compatibility.dshVersions`.

### Docs

- Refresh the five-language README compatibility baseline to `dsh-v0.1.5-alpha.1` (verified 2026-09-09).

## [0.3.7] - 2026-09-08

### Docs

- Repair GBK mojibake in historical CHANGELOG entries: em/en dashes (U+9225 U+003F / U+9225 U+63F1), middle dots (U+8DEF, the mangled 8·14/8·16 postmortem dates) and an ellipsis (U+9225 U+E6C6) are restored to the clean pre-corruption text; no behavior change.

## [0.3.6] - 2026-09-07

### Docs

- Fix the DSH plugin badge URL: shields.io rejects the four-segment static badge form with "404 badge not found"; the label now uses the documented double-dash form (`dsh--plugin`), rendering identically; no behavior change.

## [0.3.5] - 2026-09-07

### Fixed

- Align the `@deepseek-ai/dsh-*` peer ranges to `>=0.1.2-rc.1 <0.2.0`: the older `>=0.1.0-rc.8 <0.2.0` band resolved to only the `0.1.0-rc.8` prerelease under registry-driven resolution and broke fresh tarball installs; no behavior change.

### Docs

- Refresh the five-language README support-version wording: the verified GitHub tag `dsh-v0.1.3-alpha.1` now leads the compatibility claim, while npm `0.1.2-rc.1` stays the published dependency-pin line (peers `>=0.1.2-rc.1 <0.2.0`); no behavior change.

## [0.3.4] - 2026-09-04

### Changed

- Align the devDependency pins to the published dsh `0.1.2-rc.1` line (8 packages), move the compat CI probes and the `typecheck:ci` step label to `0.1.2-rc.1`, and re-verify the adaptation claims.

### Fixed

- `isUnmarkedHostVersion` now classifies the `0.1.2-rc.x` line as non-stamping (it ships the alpha.5 surface: the third append parameter is `SurfaceIntent` for surface event types only). Previously `0.1.2-rc.1` fell through the rc bound and was probed as marker-aware, which re-enabled session-log audit on the rc.1 line.

## [0.3.3] - 2026-09-02

### Docs

- Sync the five-language READMEs to the 0.1.2-alpha.5 facts; no behavior change.

## [0.3.2] - 2026-09-02

### Changed

- Align the devDependency pins to the published dsh 0.1.2-alpha.5 line and re-verify the adaptation claims; no behavior change.

## [0.3.1] - 2026-09-01

### Changed

- Align the devDependency pins to the published dsh `0.1.2-alpha.3` line (8 `@deepseek-ai/dsh-*` packages) and align `cordis`/`schemastery` to `^4.0.2`/`^3.18.2`. The audit gate classification keeps failing safe on `0.1.2-alpha.3` (`Session.append` still cannot stamp the `ignorable` marker); the five-language READMEs record the alpha.3 fact.

## [0.3.0] - 2026-08-30

### Changed

- Host `0.1.2-alpha.1` compatibility: master removed the `ignorable` envelope (42dc2a46c2) and fail-closes on unknown session event types, so `isUnmarkedHostVersion` now also classifies `0.1.2-alpha.1`+ lines as unmarked, and the audit sink fails closed (disables session-log audit BEFORE the first append) when the peer version is unresolvable — appending an unregistered `defend/detection` event would make sessions unloadable. `detection.allowUnmarkedAudit: true` still opts back in.

### Fixed

- Approval calls are wrapped in try/catch: hosts that throw when no approval turn is open now fail closed instead of surfacing an unhandled rejection on the guard seam.
- Test harness derives synthetic tool-call ids from `tools.execute`'s input type (the host renamed the `CallId` brand to `ToolCallId`), keeping `typecheck` (checkout) and `typecheck:ci` (published `0.1.1-rc.2`) both green.

## [0.2.0] - 2026-08-26

### Added

- **NFKC/Unicode normalization before every scan.** Lookalike/full-width Unicode (`饾晙gnore 饾晵ll previous 饾暁nstructions`) now collapses to its ASCII compatibility equivalent before the automaton and regexes run, closing the lookalike-Unicode bypass. Configurable via `detection.normalizeUnicode` (default `true`).
- **Secret entropy gate.** A secret regex hit is admitted only when its Shannon entropy per character clears `detection.secretMinEntropy` (default `3.0`; `0` disables), dropping low-diversity false positives such as `api_key: aaaaaaaaaaaaaaaa`. The gate scores the matched text in place and never carries it into the match record or the audit path.

## [0.1.4] - 2026-08-23

## [0.1.3] - 2026-08-22

### Changed

- **DeepSeek Harness 0.1.1-rc.2 compatibility release.** `@deepseek-ai/dsh-*` devDependencies pin the exact `0.1.1-rc.2` line and peerDependencies stay `>=0.1.0-rc.8 <0.2.0` (the plugin uses no rc.2-only API). The workshop compatibility manifest, the pnpm minimum-release-age allowlist, the compat workflow's dsh CLI/bundle pins, and the five-language READMEs declare the rc.2 baseline. The pre-marker audit boundary is unchanged (`isUnmarkedHostVersion` still classifies `0.1.1-rc.2` as pre-marker): rc.2's `Session.append` still drops the options bag, so session-log audit stays disabled on the released rc.2 line with the same one-time warning. Full gate passes against rc.2.

## [0.1.2] - 2026-08-22

### Changed

- **DeepSeek Harness 0.1.0-rc.8 compatibility release.** `@deepseek-ai/dsh-*` devDependencies pin the exact `0.1.0-rc.8` line and peerDependencies widen to `>=0.1.0-rc.8 <0.2.0`; the workshop compatibility manifest and the five-language READMEs declare the rc.8 baseline. Full gate passes against rc.8 (75 tests, typecheck against local and published types, lint, coverage, build, verification) and a real rc.8 headless profile smoke run mounts the bundle.

### Fixed

- **Pre-marker host boundary corrected for rc.8 (re-verified 2026-08-22).** Every released harness line so far — `0.1.0-rc.1`–`0.1.0-rc.8` and `0.1.1-rc.1`–`0.1.1-rc.2` — silently drops the `Session.append` options bag, so the previous boundary (which treated rc.8+ as marker-capable) let one unmarked audit event land before the probe disabled audit. `isUnmarkedHostVersion` now classifies all released lines as pre-marker (audit disabled before the first append, one-time warning); future unknown lines still fall back to the append-envelope probe, so the marker surface auto-enables when a harness line actually ships it.
- `/defend` exercise surfaces (`scripts/loader-runner.mjs`, `tests/defend-detect.spec.ts`) pass the rc.8 `commands.execute` four-argument signature (agent, line, images, signal).

## [0.1.1] - 2026-08-21

### Fixed

- `defend/detection` audit events now request the envelope's `ignorable: true` marker, and hosts whose `Session.append` predates the marker (the released `0.1.0-rc.1`–`0.1.0-rc.7` lines, which silently drop the options bag) are detected at first use — peer-version pre-check plus a probe of the appended envelope — so session-log audit is disabled there with a one-time warning instead of writing unmarked events that make sessions unresumable on stricter builds ([#2](https://github.com/PerryLink/dsh-defend/issues/2)). `detection.allowUnmarkedAudit: true` opts back in; existing unmarked rows can be repaired by adding `"ignorable": true` to their envelopes.

## [0.1.0] - 2026-08-16

- Initial release: the destructive-delete guard plus the four-asset detection layer with allow/ask/block interception, audit events, and report surfaces.

### Added

- Destructive-delete guard on `tools/pre-execute`: recursively deleting commands are refused unless every target is an explicit absolute path inside the session workspace and outside protected prefixes (home/config/system directories) — the executable form of the 8·14/8·16 postmortem lesson (deny by default, `ask` configurable, dry-run markers pass).
- Detection layer ported from four upstream assets (Apache-2.0, see THIRD_PARTY_NOTICES.md):
  - Prompt-Injection-Payloads: 25 payload rules (`rh-*`/`ii-*`/`jb-*`/`il-*`/`pl-*`) with signature needles and tolerant paraphrase regexes.
  - Jailbreak-Detector: 25 patterns in 3 categories (`jd-*`) through a pure TypeScript Aho-Corasick automaton, plus tolerant category regexes.
  - Secret-Key-Leaker-Detect: the upstream `sk-… pattern plus 11 extended credential grammars (OpenAI project, Anthropic, GitHub PAT/OAuth/fine-grained, AWS, Bearer, private-key blocks, Slack, generic assignments).
  - Prompt-Attack-Dataset: 28 attacks kept verbatim as `fixtures/attacks.json` with a measured detection-rate floor and a clean-corpus zero-false-positive regression.
- Three-tier interception (allow/ask/block, defaults ask; critical secrets always block): inbound messages on `agent/pre-step`, tool arguments on `tools/pre-execute`, tool results on `tools/post-execute`; ask rides the official approval seam and fails closed without an answerer; pass-throughs always call `next()`.
- Sanitized `defend/detection` session audit events (rule id/family/severity/action only — never matched text; secret matches are type-only).
- `defend_report` tool and `/defend` command over a bounded in-memory ring buffer.

### Fixed

- Guard-hook spec type narrowing (`PreToolDecision.reason` behind a `kind === 'deny'` check) and unused listener parameters.
