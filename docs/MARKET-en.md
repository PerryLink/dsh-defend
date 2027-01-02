# dsh-defend

Deterministic prompt-injection, jailbreak, and secret-leak defense for DeepSeek Harness—rules decide the known threats, guards protect the seams, and every verdict writes a sanitized session audit record.

> **Maintenance Note**: Core defense capabilities are consolidated into `dsh-security-pack` (preserving the `dsh-security-pack -> dsh-mask` pipeline order). This standalone repository remains compatibility-maintained (aligned with `DSH 0.4.1-alpha.1` and default PTC `run_code` scanning); new installations are encouraged to use `dsh-security-pack`.

## Key Highlights

- **72 Deterministic Detection Rules**: 25 prompt-injection rules, 25 jailbreak patterns (pure TypeScript Aho-Corasick), and 22 secret patterns, preceded by NFKC normalization, zero-width stripping, and homoglyph folding.
- **Destructive-Delete Guard**: Rejects recursive deletion targeting relative paths, protected prefixes, or non-local SSH hosts on `tools/pre-execute` and monotonic `tools.guard`.
- **Three-Tier Verdicts & Sanitized Audit**: Emits `allow` / `ask` / `block` decisions on official DSH seams and logs `plugin:dsh-defend/detection` records without storing raw matched text or secrets.
- **Tools, Commands & Scanner Service**: Provides `defend_report`, `/defend` (including `/defend doctor`), in-process `ctx.defend`, and the `dsh-defend/detect` subpath export.

## Install & Quick Start

```sh
dsh plugin --profile web add dsh-defend
```

1. Restart the target DSH profile to enable detection and the destructive-delete guard.
2. Send a placeholder secret (such as `sk-test-1234567890`) in a safe session and run `/defend` to verify interception and audit logging.

## Permissions & Safety Boundaries

- Declared permissions: `session:append`, `session:read`, `tools:observe`, `network:none`; zero outbound network requests, zero subprocesses, and no raw secret persistence.
- Fail-closed on missing approval responders; truncated tails past `detection.maxScanChars` inherit the strictest configured action rather than failing open.

## Compatibility

- DSH `>=0.4.0-rc.1 <0.5.0-0` (aligned with `0.4.1-alpha.1` default PTC mode)
- Node.js `^24.22.3 || >=26.13.1` · Protocol `harness-profile` · License `Apache-2.0`
