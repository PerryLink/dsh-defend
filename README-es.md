> **Nota de estado (2026-12-29)**: Las capacidades centrales de defensa se consolidan en `dsh-security-pack` (manteniendo el orden `dsh-security-pack -> dsh-mask`). Este repositorio independiente permanece en mantenimiento de compatibilidad (alineado con `DSH 0.4.1-alpha.1` y el escaneo PTC `run_code` predeterminado); para nuevas instalaciones se recomienda `dsh-security-pack`.

# dsh-defend

**Defensa frente a inyección de prompts, jailbreak y fuga de secretos para DeepSeek Harness.**

*Las reglas deciden lo conocido, los guardas protegen el resto y cada decisión queda auditada.*

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · **Español** · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-defend
```

## ¿Qué es dsh-defend?

`dsh-defend` es un plugin determinista de defensa frente a inyección de prompts, jailbreak y fuga de secretos para DeepSeek Harness. El sandbox y las aprobaciones oficiales conservan la autoridad de ejecución; este plugin cubre los riesgos de contenido antes del modelo y añade una guarda fail-closed contra borrados recursivos.

![Canal de detección de dsh-defend](docs/assets/dsh-defend-flow-v5-light.svg)

## Apoya el proyecto

Forma parte de la familia de plugins DSH de PerryLink bajo licencia Apache-2.0. Si te resulta útil, considera dar una estrella al repositorio.

## Benchmark

![Benchmark red-team de dsh-defend](docs/assets/dsh-defend-evidence.png)

105 muestras (75 positivas / 30 negativas) · F1 1.000 por categoría (ver `benchmark/RESULTS.md`).

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (verificado en `dsh-v0.4.1-alpha.1`, incluido escaneo PTC `run_code` y auditoría `appendPluginRecord`).
- **Node.js**: `^24.22.3 || >=26.13.1`.
- **Plataforma**: Todas (host puro, sin código nativo, `network:none`).

## Qué obtienes

1. **Guarda contra borrados destructivos**: rechaza borrados recursivos en rutas relativas, directorios protegidos o hosts SSH no locales en `tools/pre-execute` y `tools.guard`.
2. **Escáner determinista de 72 reglas**: 25 de inyección, 25 de jailbreak (Aho-Corasick en TypeScript puro) y 22 de secretos, con normalización NFKC, eliminación de caracteres de ancho cero y plegado de homóglifos.

![Demo de dsh-defend](docs/assets/dsh-defend-demo.gif)

## Estado de mantenimiento

Mantenimiento de compatibilidad (v0.5.6, alineado con `DSH 0.4.1-alpha.1`). Las nuevas funciones evolucionan en `dsh-security-pack`.

## Inicio rápido

1. Instala el plugin con `dsh plugin --profile web add dsh-defend`.
2. Reinicia el perfil y envía una clave ficticia (`sk-test-1234567890`) en una sesión segura para validar el bloqueo.
3. Ejecuta `/defend` o `/defend doctor` para revisar reglas y auditoría saneada.

## Instalación y desinstalación

```sh
dsh plugin --profile web add dsh-defend
dsh plugin --profile web remove dsh-defend
```

## Configuración

| Clave | Predeterminado | Significado |
| --- | --- | --- |
| `enabled` | `true` | Interruptor maestro de ambas capas |
| `action` | `deny` | Acción de la guarda de borrado (`deny` / `ask`) |
| `toolNames` | `['bash','pwsh','persistent-bash','terminal-bash']` | Herramientas shell inspeccionadas |
| `detection.enabled` | `true` | Activa la capa determinista |
| `detection.maxScanChars` | `160000` | Límite de caracteres por escaneo; la cola truncada aplica la acción más estricta |
| `detection.normalizeUnicode` | `true` | NFKC + limpieza de ancho cero + plegado de homóglifos |
| `detection.secretMinEntropy` | `3.0` | Entropía mínima de Shannon para secretos (`0` desactiva) |
| `detection.injectionAction` | `ask` | Acción para inyección (`allow` / `ask` / `block`) |
| `detection.jailbreakAction` | `ask` | Acción para jailbreak (`allow` / `ask` / `block`) |
| `detection.secretAction` | `ask` | Acción para secretos (`allow` / `ask` / `block`) |
| `detection.secretBlockCritical` | `true` | Bloquea siempre secretos críticos |
| `detection.scanContexts` | `true` | Escanea system prompt y descripciones de herramientas |
| `detection.contextAction` | `allow` | Acción en hallazgos de contexto (`allow` / `ask` / `block`) |
| `detection.scanModelOutput` | `true` | Auditoría de salidas confirmadas del modelo |
| `detection.ruleActions` | `{}` | Sobrescrituras por ID de regla |
| `detection.audit` | `true` | Escribe eventos `plugin:dsh-defend/detection` |
| `detection.allowUnmarkedAudit` | `false` | Respaldo para hosts anteriores a 0.2.3 |
| `detection.maxReportEntries` | `200` | Tamaño máximo del búfer circular en memoria |
| `registerCommand` | `true` | Registra el comando `/defend` |
| `registerTool` | `true` | Registra la herramienta `defend_report` |

## Herramientas e interfaces

- `defend_report`: resumen por familia y las últimas 20 entradas saneadas.
- `/defend` y `/defend doctor`: resumen en vivo y diagnóstico de reglas/host.
- `ctx.defend` y `dsh-defend/detect`: servicio en proceso y exportación de subruta.

## Permisos y datos

Declara únicamente `session:append`, `session:read`, `tools:observe` y `network:none`. Sin tráfico de red, sin escritura a disco y sin secretos en bruto en registros.

## Límites de seguridad

- Capa de detección, no autoridad de ejecución; prevalece el sandbox oficial.
- Fail-closed si falta aprobación; `tools.guard` evita la evasión de reglas `block`.
- Escaneo acotado (`detection.maxScanChars`) con trato estricto a colas no cubiertas.

## Limitaciones conocidas

- Las reglas deterministas no sustituyen la revisión semántica ante ofuscación inédita.
- La salida del modelo se audita tras confirmarse (`enforced: false`).

## Desarrollo

```sh
pnpm install
pnpm run check
```

## Interoperabilidad con otros plugins DSH

Colabora con `dsh-mask` y `dsh-security-pack` mediante `ctx.defend` y eventos de auditoría.

## Temas

`dsh`, `dsh-plugin`, `deepseek-harness`, `prompt-injection`, `jailbreak`, `secret-scanning`, `llm-security`.

## Colaboradores

Mantenido por PerryLink y colaboradores de la comunidad.

## Familia de plugins DSH de PerryLink

Miembro del ecosistema PerryLink Apache-2.0; consulta `docs/compatibility.md` y `CHANGELOG.md`.

## Licencia

Publicado bajo licencia [Apache-2.0](LICENSE).
