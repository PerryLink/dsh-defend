> **Status Note (2026-12-29)**: Core defense capabilities are consolidated into `dsh-security-pack` (preserving the `dsh-security-pack -> dsh-mask` pipeline order). This standalone repository remains compatibility-maintained (aligned with `DSH 0.4.1-alpha.1` and default PTC `run_code` scanning); new installations are encouraged to choose `dsh-security-pack`.

# dsh-defend

**Prompt-injection, jailbreak, and secret-leak defense for DeepSeek Harness.**

*Rules decide the known threats; guards protect the rest — and every decision is audited.*

[简体中文](README.md) · **English** · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-defend
```

## What is dsh-defend?

`dsh-defend` is a deterministic prompt-injection, jailbreak, and secret-leak defense plugin for DeepSeek Harness. Official sandbox and approval mechanisms remain the execution authority; `dsh-defend` covers content-level risks before they reach the model and adds a fail-closed destructive-delete guard before execution.

![dsh-defend detection pipeline](docs/assets/dsh-defend-flow-v5-light.svg)

## Support the Project

`dsh-defend` is part of the Apache-2.0 PerryLink DSH plugin family. If it helps protect your workflows, consider starring the repository so other DSH users can discover it.

## Benchmark

![dsh-defend red-team benchmark](docs/assets/dsh-defend-evidence.png)

105 samples (75 positive / 30 negative) · current scanner: 1.000 F1 per category (see `benchmark/RESULTS.md`).

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (verified on `dsh-v0.4.1-alpha.1`, including default PTC `run_code` scanning and `appendPluginRecord` auditing).
- **Node.js**: `^24.22.3 || >=26.13.1`.
- **Platform**: All platforms (pure host, zero native code, `network:none`).

## What You Get

1. **Destructive-Delete Guard**: Rejects recursive deletion (`rm -rf`, PowerShell `-Recurse`, `cmd /s`) unless every target is an explicit absolute path inside the live workspace and outside protected prefixes; non-local SSH hosts fail closed.
2. **72-Rule Deterministic Scanner**: 25 prompt-injection rules, 25 jailbreak patterns (pure TypeScript Aho-Corasick), and 22 secret patterns with NFKC normalization, zero-width stripping, and homoglyph folding across `agent/pre-step`, `tools/pre-execute`, `tools/post-execute`, `system-prompt/assemble`, and `session/event`.

![dsh-defend demo](docs/assets/dsh-defend-demo.gif)

## Maintenance Status

Compatibility-maintained (v0.5.6, aligned with `DSH 0.4.1-alpha.1`). Core defense features continue evolving in `dsh-security-pack`.

## Quick Start

1. Install into your profile: `dsh plugin --profile web add dsh-defend`.
2. Restart the profile and send a synthetic placeholder secret (such as `sk-test-1234567890`) in a safe session.
3. Run `/defend` or `/defend doctor` to inspect rule pack status and sanitized audit records.

## Install & Uninstall

```sh
dsh plugin --profile web add dsh-defend
dsh plugin --profile web remove dsh-defend
```

## Configuration

| Key | Default | Meaning |
| --- | --- | --- |
| `enabled` | `true` | Master switch for both defense layers |
| `action` | `deny` | Destructive-delete guard action (`deny` / `ask`) |
| `toolNames` | `['bash','pwsh','persistent-bash','terminal-bash']` | Shell tool names inspected by the delete guard |
| `detection.enabled` | `true` | Enable deterministic detection layer |
| `detection.maxScanChars` | `160000` | Maximum characters scanned per payload; truncated tails apply strictest action |
| `detection.normalizeUnicode` | `true` | NFKC normalization, zero-width stripping, and homoglyph folding |
| `detection.secretMinEntropy` | `3.0` | Minimum Shannon entropy (bits/char) for secret matches (`0` disables) |
| `detection.injectionAction` | `ask` | Action for prompt-injection matches (`allow` / `ask` / `block`) |
| `detection.jailbreakAction` | `ask` | Action for jailbreak matches (`allow` / `ask` / `block`) |
| `detection.secretAction` | `ask` | Action for secret matches (`allow` / `ask` / `block`) |
| `detection.secretBlockCritical` | `true` | Always `block` critical secrets regardless of `secretAction` |
| `detection.scanContexts` | `true` | Scan system prompt sections and active tool descriptions |
| `detection.contextAction` | `allow` | Action for context findings (`allow` audit-only / `ask` / `block`) |
| `detection.scanModelOutput` | `true` | Audit committed assistant outputs (audit-only, never blocks) |
| `detection.ruleActions` | `{}` | Per-rule action overrides by rule ID |
| `detection.audit` | `true` | Write `plugin:dsh-defend/detection` session audit records |
| `detection.allowUnmarkedAudit` | `false` | Legacy pre-0.2.3 host fallback for unmarked audit records |
| `detection.maxReportEntries` | `200` | Bounded in-memory ring buffer size |
| `registerCommand` | `true` | Register `/defend` command |
| `registerTool` | `true` | Register `defend_report` tool |

## Tools & Surfaces

- `defend_report`: Summarizes detection counts by family and recent 20 entries without raw matched text.
- `/defend` and `/defend doctor`: Displays live summary and rule-pack/host diagnostics.
- `ctx.defend` & `dsh-defend/detect`: Runtime scanner service and standalone subpath export.

## Permissions & Data

Declares `session:append`, `session:read`, `tools:observe`, and `network:none`. No files are written to disk, no network requests are made, and raw secrets never enter logs or reports.

## Security Boundaries

- Detection rather than execution authority; official DSH sandbox and approvals remain authoritative.
- Fail-closed when approval responders are missing; monotonic `tools.guard` prevents upstream bypass of `block` rules.
- Bounded scanning (`detection.maxScanChars`) with strict handling of uncovered tails.

## Known Limitations

- Deterministic rules do not replace semantic review for novel obfuscated attacks.
- Committed model outputs are audited post-commit (`enforced: false`) rather than blocked mid-stream.

## Development

```sh
pnpm install
pnpm run check
```

## Interoperability with Other DSH Plugins

Integrates with `dsh-mask` and `dsh-security-pack` via the `ctx.defend` service and session audit records.

## Topics

`dsh`, `dsh-plugin`, `deepseek-harness`, `prompt-injection`, `jailbreak`, `secret-scanning`, `llm-security`.

## Contributors

Maintained by PerryLink and community contributors.

## PerryLink DSH Plugin Family

Part of the PerryLink Apache-2.0 DSH plugin ecosystem; see `docs/compatibility.md` and `CHANGELOG.md` for details.

## License

Licensed under [Apache-2.0](LICENSE).
