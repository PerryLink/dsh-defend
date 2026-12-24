# Compatibility

Declared compatibility for this plugin, quoted verbatim from `package.json`.
This file keeps no separate version matrix of its own.

## Host (`@deepseek-ai/dsh`) and Node

- `engines.dsh`: `>=0.1.2-rc.1 <0.2.0 || >=0.1.5-alpha.1 <0.2.0 || >=0.1.6-0 <0.2.0 || >=0.1.7-0 <0.2.0 || >=0.2.0-0 <0.4.0-0 || >=0.2.1-0 <0.4.0-0 || >=0.2.2-0 <0.4.0-0 || >=0.2.3-0 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0 || >=0.4.0-alpha.1 <0.5.0-0`
- `engines.node`: `^22.19.0 || >=24.9.0`
- `peerDependencies` for DSH packages (grouped by identical range):
  - `>=0.1.2-rc.1 <0.2.0 || >=0.1.5-alpha.1 <0.2.0 || >=0.1.6-0 <0.2.0 || >=0.1.7-0 <0.2.0 || >=0.2.0-0 <0.4.0-0 || >=0.2.1-0 <0.4.0-0 || >=0.2.2-0 <0.4.0-0 || >=0.2.3-0 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0 || >=0.4.0-alpha.1 <0.5.0-0 || >=0.3.0-0 <0.4.0-0` — `@deepseek-ai/dsh-agent`, `@deepseek-ai/dsh-commands`, `@deepseek-ai/dsh-llm`, `@deepseek-ai/dsh-session`, `@deepseek-ai/dsh-session-store`, `@deepseek-ai/dsh-system-prompt`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/dsh-user-approval`
- Other peers (not DSH releases): `@deepseek-ai/cordis` `^4.0.5-alpha.1 || ^4.2.0-alpha.3`, `@deepseek-ai/schemastery` `^3.18.5-alpha.1 || ^3.20.0-alpha.3`

## Client / host shape

- `dsh.client`: absent → host-only plugin; no browser client bundle.

## Observation declarations

- `dsh.capabilities`: `sessions:read`, `sessions:write`, `tools:register`.
- `dshWorkshop.permissions`: `session:append`, `session:read`, `tools:observe`, `network:none`.
- The session-read and tool-observe declarations cover `session/event` model-output observation and pre-step tool-description scanning; the plugin still starts no subprocess and makes no network request of its own.

## Upgrade policy

- Minor follows the host: this plugin minor tracks the DSH minor line it targets.
- Patch = fixes: patch releases fix bugs/docs and never change the declared host ranges.
- Widening or narrowing a host range ships as a plugin minor.

## Verification

- Runtime and type checks ran against the installed `0.3.0-rc.3` DSH peers / Cordis
  `4.2.1`: `pnpm run typecheck`, `pnpm run typecheck:ci`, `pnpm test`,
  `pnpm run build`, `pnpm run verify:self-contained`, `pnpm run verify:artifacts`,
  `pnpm run check:lockfile`, `pnpm run check:readmes`, `pnpm run bench:mutations`.
- No live profile install/upgrade was performed in this pass.

## Known limitations

- No CI matrix tests every release admitted by the declared ranges.
