<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-defend-hero-en-dark.webp">
  <img src="docs/assets/dsh-defend-hero-en-light.webp" width="100%" alt="registro de escaneo de dsh-defend: ids de regla reales, veredictos allow / ask / block y una credencial redactada">
</picture>

# 🛡️ dsh-defend
- **Canal 1024 store**: `npm i -g dsh1024` una vez, luego `dsh1024 plugin --profile web add dsh-defend` (cuenta para el ranking de instalaciones de [deepseek1024.com](https://deepseek1024.com)).

**Defensa contra inyección de prompts, jailbreak y fugas de secretos para DeepSeek Harness.**

*Las reglas deciden lo conocido. La intercepción decide el resto — y todo queda auditado.*

Última verificación: DeepSeek Harness `dsh-v0.4.0-alpha.1` (2026-12-24).

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Gitee](https://img.shields.io/badge/Gitee-mirror-c71d23?logo=gitee)](https://gitee.com/perrylink/dsh-defend)
[![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)
[![dsh-doctor](https://raw.githubusercontent.com/PerryLink/dsh-clinic/main/badges/PerryLink__dsh-defend.svg)](https://github.com/PerryLink/dsh-clinic#已验证徽章)
[![DSH Market](https://raw.githubusercontent.com/2BingLing/dsh-market/master/assets/readme/badge-listed-en.svg)](https://dsh.market/)
[![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24-brightgreen.svg)](#)
[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-defend/ci.yml?branch=main&label=CI)](https://github.com/PerryLink/dsh-defend/actions)
[![Version](https://img.shields.io/github/v/tag/PerryLink/dsh-defend?label=version)](https://github.com/PerryLink/dsh-defend/releases)
[![npm version](https://img.shields.io/npm/v/dsh-defend)](https://www.npmjs.com/package/dsh-defend)
[![npm downloads](https://img.shields.io/npm/dm/dsh-defend)](https://www.npmjs.com/package/dsh-defend)
[![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-defend?metric=downloads&lang=es)](https://dshfind.com/es/plugins/PerryLink/dsh-defend?ref=badge)

[简体中文](README.md) · [English](README.en.md) · [Español](README.es.md) · [Português](README.pt.md) · [हिन्दी](README.hi.md)

```sh
dsh plugin --profile <name> add dsh-defend
```

</div>

---

**📖 Base de conocimiento del ecosistema** — datos medidos, no marketing: [guía de desarrollo · datos de selección · criterios de mantenimiento](https://perrylink.github.io/dsh-plugin-guide/).

<!-- star-cta -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **20,557** (2026-08-16 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-08-16:2026-12-21/dsh-defend); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Instalación y desinstalación

- **Canal git** (último `main`): `dsh plugin --profile web add github:PerryLink/dsh-defend` — el script `prepare` compila solo con dependencias de producción.
- **Canal npm** (versiones publicadas): `dsh plugin --profile web add dsh-defend`.
- **Canal tarball**: `pnpm pack` en este repositorio y luego `dsh plugin --profile web add ./dsh-defend-<version>.tgz`.
- **Desinstalar**: `dsh plugin --profile web remove dsh-defend` (o elimina la fila del parche del perfil).

## What is dsh-defend?

Defensa contra inyección de prompts, jailbreak y fugas de secretos para DeepSeek Harness.

Las reglas deciden lo conocido. La intercepción decide el resto — y todo queda auditado.

**Primero la división del trabajo: las operaciones destructivas corresponden al sandbox oficial; la inyección y los secretos, a este paquete.**

El sandbox oficial y el sistema de aprobación de DeepSeek Harness poseen la puerta de borrado en la capa de ejecución; este paquete no los reemplaza ni toma autoridad de ejecución. La capa de detección cubre el riesgo de contenido que el sandbox no cubre: **prompt injection / jailbreak** se identifica antes de llegar al modelo, y **secretos / credenciales** se interceptan en argumentos y resultados de herramientas. Las decisiones siguen aterrizando en los seams oficiales (deny / ask / block). La guarda de borrado recursivo incluida aquí es un complemento antes del sandbox, no una segunda autoridad de ejecución.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-defend-flow-v5-dark.svg">
  <img src="docs/assets/dsh-defend-flow-v5-light.svg" width="100%" alt="pipeline de detección de dsh-defend: seam principales y comprobaciones de solo auditoría de contexto/salida del modelo convergen en un núcleo de escaneo">
</picture>

*Pipeline de detección principal: mensajes, argumentos y resultados convergen en un núcleo de escaneo; las comprobaciones de system prompt/descripciones y salida del modelo ya comprometida son solo auditoría. Cada acierto pasa por allow / ask / block y deja un evento saneado.*

## Estado de mantenimiento: 🟢 DESCONGELADO (0.5.5)

> **El desarrollo de funciones se reanudó el 2026-12-24.** 0.5.0 apunta a DeepSeek Harness `0.4.0-alpha.1` / Cordis 4.2.1: cierra `pwsh` en Windows, `workingDirectory` en vivo y host no local, valores estructurados PTC, cola truncada y bloques monotónicos de `tools.guard`, y añade auditoría de system prompt/descripciones de herramientas, observación de solo lectura de la salida del assistant ya comprometida, el servicio de escaneo `ctx.defend` y sobrescrituras de acción por regla. 0.5.5 reduce los prefijos protegidos del guard de borrado para que los espacios de trabajo bajo directorios de usuario y temporales normales sigan siendo limpiables; los directorios del sistema, las configuraciones sensibles y los directorios padre de los homes siguen protegidos.

**Posicionamiento.** Este paquete posee la detección y auditoría deterministas de riesgos de contenido (prompt injection / jailbreak / secret). La ejecución y la política de permisos siguen en el sandbox oficial, el sistema de aprobación y `dsh-permission-rules`; `dsh-mask` posee el redactado/restauración; `dsh-auto-review` la revisión semántica de acciones; `dsh-security-pack` las comprobaciones de cadena de suministro previas a la instalación. Este paquete ya no compite por la capa de ejecución.

**Mantenimiento.** La compatibilidad sigue las líneas de publicación de DSH; una función se acepta cuando puede aplicarse de forma determinista en un punto de intercepción oficial y reconstruirse desde la auditoría. Las instalaciones existentes siguen funcionando; no se ha eliminado nada.

## ⭐ 如果它帮到了你

Este plugin forma parte de la [familia de plugins DSH](https://github.com/PerryLink) (más de 40, todos Apache-2.0). Si te resulta útil, **dale una estrella**: no desbloquea nada, pero ayuda a que la siguiente persona lo encuentre antes.

*English:* part of a 99 plugin family for DeepSeek Harness. If it is useful, **a star helps the next person find it** — nothing is gated behind it.

## Benchmark

![benchmark red-team de dsh-defend: F1 por categoría](https://raw.githubusercontent.com/PerryLink/dsh-defend/main/docs/assets/dsh-defend-evidence.png)

105 samples (75 positive / 30 negative) · current scanner: 1.000 F1 per category · from benchmark/RESULTS.md

## Compatibilidad

| Superficie | Estado |
|---|---|
| Harness | DeepSeek Harness `dsh-v0.4.0-alpha.1` (verificado el 2026-12-18; rangos de peer `>=0.4.0-alpha.1 <0.2.0 \|\| >=0.4.0-alpha.1 <0.2.0 \|\| >=0.4.0-alpha.1 <0.2.0 \|\| >=0.4.0-alpha.1 <0.2.0 \|\| >=0.4.0-alpha.1 <0.5.0-0 \|\| >=0.4.0-alpha.1 <0.5.0-0 \|\| >=0.4.0-alpha.1 <0.5.0-0 \|\| >=0.4.0-alpha.1 <0.5.0-0 \|\| >=0.4.0-alpha.1 <0.5.0-0`). En 0.2.3+ `Session.append` sigue sin poder estampar eventos no-superficie, pero el host expone `appendPluginRecord`, cuyos registros llevan `ignorable: true` por construcción: la auditoría del log de sesión se escribe como `plugin:dsh-defend/detection` y está activa por defecto. `0.1.x` y `0.2.0`–`0.2.2` siguen deshabilitados fail-closed (`detection.allowUnmarkedAudit: true` restaura explícitamente la ruta antigua). El formato de sesión V4 ya no tiene bloque `tool-result` — este plugin nunca lo produjo, y sus dos recorredores de contenido conservan un respaldo de **solo lectura** para el envoltorio V3 retirado. Verificado el 2026-12-18 (doble typecheck + suite completa + build + puertas self-contained/artifacts + pack; una sola copia del grafo de tipos del host). |
| Node | `^22.19.0 \|\| >=24.9.0` |
| Plataformas | Todas (solo host; sin código nativo, sin red). La guarda de borrado destructivo exige destinos absolutos explícitos dentro del directorio de trabajo vivo (solo en hosts antiguos cae al header de sesión), rechaza hosts de ejecución no locales y mantiene la semántica de unidades/montaje de Windows. El contexto de system prompt/descripciones de herramientas es solo auditoría por defecto |
| Modelo | Cualquiera (la detección ocurre antes de que el contenido llegue al modelo) |

## Qué obtienes

`dsh-defend` coloca dos capas independientes delante del agente:

1. **Guardia de borrado destructivo** — la forma ejecutable de la lección del postmortem 8·14/8·16. En `tools/pre-execute`, los borrados recursivos (PowerShell `-Recurse`, POSIX `rm -rfv`, `ri`, cmd `/s`) se rechazan salvo que **cada** destino sea una ruta absoluta explícita dentro del directorio de trabajo vivo y fuera de los prefijos protegidos (configuración del home, `.dsh`/`.claude`, directorios del sistema). Las rutas relativas se rechazan porque un `cd`/`workdir` puede redirigirlas; un host de ejecución no local (por ejemplo SSH) falla cerrado. Cuando `action` es `deny`, el nivel block configurado también se aplica de forma monotónica mediante `tools.guard`, de modo que un listener anterior del waterfall no puede saltarlo; los marcadores de dry-run siguen pasando.
2. **Capa de detección** — 72 reglas deterministas: 25 reglas de Prompt-Injection-Payloads, 25 patrones de Jailbreak-Detector (Aho-Corasick en TypeScript puro), 22 gramáticas de secretos de Secret-Key-Leaker-Detect y las referencias públicas de los emisores, más el benchmark de regresión Prompt-Attack-Dataset. La normalización elimina caracteres de ancho cero y pliega confusables cirílicos/griegos antes de comparar. El escaneo cubre mensajes visibles para el modelo (incluidos runtime context y nombres de adjuntos), todas las hojas de texto de los argumentos de herramientas, valores estructurados/PTC, resultados de herramientas y transformaciones finales aguas abajo, secciones del system prompt y descripciones actuales de herramientas.

Superficies y decisiones:

| Punto de intercepción | Contenido escaneado | Decisión |
|---|---|---|
| `agent/pre-step` | mensajes finales, incluidos runtime context añadidos aguas abajo | allow → `next()`; ask → aprobación; block → rechazar el paso |
| `tools/pre-execute` | todas las hojas de texto de los argumentos | allow → `next()`; ask → aprobación; block → deny |
| `tools/post-execute` | resultado del dispatch y decisión final, con content/value/contextos adicionales | allow → `next()`; ask → aprobación; block → feedback correctivo |
| `system-prompt/assemble` + inventario de herramientas del pre-step | secciones del system prompt y descripciones de herramientas (incluido el esquema de parámetros) | `contextAction` (por defecto `allow`: solo auditoría) |
| `tools.guard` | respaldo del nivel block | deny monotónico |
| `session/event` | salida del assistant ya comprometida | observación de solo auditoría (`scanModelOutput`) |
| `ctx.defend` | servicio de escaneo reutilizable | registro de scanners externos sincrónicos |

Por defecto: `ask` por familia, `block` para secretos **critical**, contexto de solo auditoría (`contextAction: allow`). Sin respondedor de aprobación = fallo cerrado. Las rutas clean/allow delegan en `next()`; block/ask reclaman el waterfall deliberadamente. `ask` sigue siendo cooperativo; los niveles configurados como block son monotónicos mediante `tools.guard`. `agent/pre-step` escanea la decisión final después de `next()`, por lo que cubre los runtime context añadidos aguas abajo.

```text
mensaje entrante ── agent/pre-step ── escanear mensajes finales ── limpio → next()/enter
argumentos de herramienta ── tools/pre-execute ── escanear ── allow → next()
resultados de herramienta ── tools/post-execute ── escanear crudo + final ── block → feedback
system prompt / descripciones ── escaneo de contexto (solo auditoría por defecto)
                                  │
                                  └─ auditoría plugin:dsh-defend/detection
                                     (id de regla, familia, severidad, decisión — nunca el texto coincidente)
```

## Inicio rápido

![dsh-defend: recorrido animado de terminal](docs/assets/dsh-defend-demo.gif)

*Recorrido animado de terminal por la instalación, `/defend` y el benchmark red-team.*

```sh
dsh plugin --profile web add github:PerryLink/dsh-defend
```

```sh
# 1. instala el bundle en tu perfil
dsh plugin --profile web add github:PerryLink/dsh-defend

# o desde npm (versiones publicadas)
dsh plugin --profile web add dsh-defend

# 2. reinicia y verifica la fila
dsh --profile web --dump-config | grep -A3 'id: dsh-defend'
```

### Ejemplos

Son los puntos de entrada reales; instala y llama a uno.

#### Ejemplo detallado

**Herramienta**

~~~sh
defend_report
~~~

**Entrada**

~~~json
{}
~~~

**Salida**

~~~text
dsh-defend: 0 recorded detection(s) — 0 blocked, 0 asked, 0 allowed/audit-only.
~~~

*Observado en la prueba "tool three interfaces" de `tests/lifecycle.spec.ts` y en la entrada compilada.*

#### Rama de fallo

**Entrada**

~~~text
Remove-Item -Recurse
~~~

**Salida**

~~~text
{"kind":"deny","reason":"blocked dangerous recursive delete command (Remove-Item -Recurse): no explicit target path was printed. Dry-run first (Remove-Item -WhatIf / git clean -n / list the directory), verify each target one by one, then retry with an explicit absolute path"}
~~~

*Cubierto por `tests/destructive-delete.spec.ts` y `tests/guard-hook.spec.ts`.*

#### Ejemplos breves

- `/defend`

## Configuración

Todos los ajustes son campos `Config` de Schemastery (modificables desde cordis.yml). Una sobrescritura dirigida por id reemplaza toda la fila — vuelve a declarar cada clave. `cordis.patch.yml` documenta cada clave en línea.

| Clave | Por defecto | Significado |
|---|---|---|
| `enabled` | `true` | Interruptor maestro de ambas capas |
| `action` | `deny` | Acción de la guardia de borrado destructivo (`deny` / `ask`) |
| `toolNames` | `['bash','pwsh','persistent-bash','terminal-bash']` | Nombres de herramientas cuyos argumentos revisa la guardia |
| `detection.enabled` | `true` | Interruptor de la capa de detección |
| `detection.maxScanChars` | `160000` | Límite de escaneo por análisis; al superarlo se trunca y la cola no cubierta sigue la acción configurada más estricta |
| `detection.normalizeUnicode` | `true` | Normalizar el texto antes de escanear: NFKC, eliminación de caracteres de ancho cero y plegado de confusables |
| `detection.secretMinEntropy` | `3.0` | Entropía de Shannon mínima (bits/carácter) para admitir un acierto de secreto; `0` desactiva |
| `detection.injectionAction` | `ask` | Familia inyección: `allow` / `ask` / `block` |
| `detection.jailbreakAction` | `ask` | Familia jailbreak: `allow` / `ask` / `block` |
| `detection.secretAction` | `ask` | Familia secretos: `allow` / `ask` / `block` |
| `detection.secretBlockCritical` | `true` | Los secretos critical bloquean siempre, sin importar `secretAction` |
| `detection.scanContexts` | `true` | Escanea secciones del system prompt y descripciones actuales de herramientas (incluido el esquema de parámetros) |
| `detection.contextAction` | `allow` | Acción para esas superficies de contexto: `allow` (solo auditoría) / `ask` / `block` |
| `detection.scanModelOutput` | `true` | Auditar la salida del assistant ya comprometida (solo observación, nunca bloquea) |
| `detection.ruleActions` | `{}` | Sobrescritura por id de regla de la acción de familia, p. ej. `{ "ii-001": "block" }` |
| `detection.audit` | `true` | Escribir registros de auditoría de sesión `plugin:dsh-defend/detection` (0.2.3+) |
| `detection.allowUnmarkedAudit` | `false` | Solo hosts heredados `0.1.x` / `0.2.0`–`0.2.2`: seguir escribiendo la auditoría antigua `defend/detection` sin API de marcado, aceptando el riesgo de sesiones irrecuperables. 0.2.3+ usa registros de plugin automáticamente |
| `detection.maxReportEntries` | `200` | Límite del búfer circular en memoria |
| `registerCommand` | `true` | Registrar el comando `/defend` |
| `registerTool` | `true` | Registrar la herramienta `defend_report` |

## Herramientas y superficies

| Superficie | Tipo | Notas |
|---|---|---|
| `defend_report` | herramienta | Totales (registrados/bloqueados/con aprobación/permitidos), recuento por familia y las 20 coincidencias más recientes — nunca el texto coincidente |
| `/defend` | comando | El mismo resumen en texto; `/defend doctor` informa el paquete de reglas, el peer del host, la guardia, la auditoría y la configuración de contexto |
| `ctx.defend` | servicio | `scan(text)`, `registerScanner({ id, scan })`, `rulePackVersion`, `scannerIds` |
| `agent/pre-step` | listener | Mensajes finales (incluido runtime context) y descripciones actuales de herramientas |
| `tools/pre-execute` | listener | Todas las hojas de texto de los argumentos (deny/ask) + la guarda de borrado destructivo |
| `tools/post-execute` | listener | Resultado del dispatch y decisión final aguas abajo (feedback de bloqueo) |
| `system-prompt/assemble` | listener | Secciones del system prompt (por defecto solo auditoría) |
| `session/event` | observador | Salida del assistant ya comprometida (solo auditoría, `enforced: false`) |
| `tools.guard` | guardia | Deny monotónico para los niveles block configurados de borrado y detección |

El escáner puro también se publica como subruta `dsh-defend/detect` (`buildScanner`, `normalizeForScan`, `detectOverride`, `RULE_PACK_VERSION` y los arreglos de reglas); `ctx.defend` es el servicio en tiempo de ejecución del mismo escáner.

## Permisos y datos

- **Permisos**: las decisiones ask usan el seam oficial de aprobación; no se reimplementa ni se omite. El manifiesto workshop declara `session:append`, `session:read`, `tools:observe` y `network:none`. El plugin ofrece un servicio en proceso, `ctx.defend`, y no solicita autoridad adicional de sandbox ni de red.
- **Datos**: este plugin no persiste archivos; el búfer circular del informe está en memoria y es acotado. No hace solicitudes de red ni inicia subprocesos. `ctx.defend` es un servicio en proceso; los scanners síncronos registrados por otros plugins corren en el proceso host y quedan fuera de la frontera de confianza de este plugin.
- **Registro de sesión**: los registros `plugin:dsh-defend/detection` llevan id de regla, familia, categoría, severidad, tipo de secreto, decisión y hechos del escaneo — el texto coincidente nunca llega al log, y las coincidencias de secreto son solo de tipo por construcción. La observación de salida del modelo lleva `enforced: false` porque la salida ya estaba comprometida.

## Límites de seguridad

- **Detección, no ejecución.** La guardia y la capa de detección solo producen decisiones deny/ask/block en seams oficiales; el sandbox y el sistema de aprobación siguen siendo las autoridades de ejecución.
- **Fallo cerrado para decisiones.** La ausencia de respondedor o de servicio de aprobación hace fallar cerrado las decisiones ask; ningún block configurado se degrada a allow. El contexto de solo auditoría (`contextAction: allow`) es el valor por defecto deliberado, no una ruta de fallo.
- **Bloqueos monotónicos de llamadas, asks cooperativos.** Los niveles block configurados para llamadas a herramientas (deny de borrado y reglas de detección de pre-execute) se revisan de nuevo mediante `tools.guard`, así que un listener anterior del waterfall no puede saltarlos. Las decisiones ask siguen siendo cooperativas: solo pueden preguntar si la cadena todavía las alcanza.
- **Ningún contenido sale del proceso.** El escaneo es local; los eventos de auditoría están saneados; los secretos nunca entran en logs, muestra o informes. La salida del modelo se escanea solo después del commit y nunca se bloquea.
- **Trabajo acotado.** Un límite de escaneo (`detection.maxScanChars`, por defecto 160000), una coincidencia por regla y cotas del búfer circular impiden que entradas hostiles consuman recursos sin límite; **la cola no cubierta nunca pasa en silencio** — sigue la acción configurada más estricta (familia/regla, o `contextAction` en superficies de contexto).

## Limitaciones conocidas

- **Brechas de detección.** La librería de reglas es determinista y está limitada por vocabulario/matchers; frases nuevas, codificaciones no vistas y ataques multi-paso pueden evadirla. Ya se implementan NFKC, eliminación de ancho cero y plegado de confusables, pero los formatos de token nuevos aún necesitan reglas. El benchmark fija el fixture upstream en 27/28 y hoy da 1.000 en sus 105 muestras en distribución; ninguno es una garantía semántica.
- **Sin veredictos de modelo.** `dsh-defend` es determinista; nunca llama a un modelo y no puede juzgar intención nueva.
- **El rechazo de mensaje es silencioso.** El reject de `agent/pre-step` no lleva motivo al modelo (el seam no tiene campo de motivo); el evento de auditoría registra los hechos de la regla.
- **El contexto es solo auditoría por defecto.** Los hallazgos en system prompt/descripciones se registran pero no se aplican salvo que `contextAction` sea `ask` o `block`. Las descripciones de herramientas se leen del inventario actual en cada pre-step y se cachean por hash de contenido.
- **La salida del modelo es solo auditoría.** Se observa después del commit; el evento registra `enforced: false`. No hay redacción ni bloqueo de la salida del modelo.
- **No se escanean imágenes, OCR, audio ni cargas binarias.** Solo se recogen campos de texto y nombres de adjuntos.
- **Alcance de la guardia monotónica.** Solo el nivel block de llamadas a herramientas de pre-execute está respaldado por `tools.guard`; los blocks de `agent/pre-step` y `tools/post-execute` siguen siendo decisiones cooperativas del waterfall. Un listener anterior que devuelve sin llamar a `next()` puede saltarlos.
- **Los scanners externos son síncronos y en proceso.** No hay un hook asíncrono ni de ML; esos clasificadores deben añadirse en otra capa. Un scanner que falla o una coincidencia malformada se registra y se omite; el escaneo integrado continúa.
- **Auditoría de sesión y marcador `ignorable`.** Desde 0.4.2, en hosts `0.2.3+` la auditoría se escribe como registro de plugin `plugin:dsh-defend/detection`, que lleva `ignorable: true` por construcción; los hosts `0.1.x` y `0.2.0`–`0.2.2` no pueden marcarla y mantienen la auditoría deshabilitada fail-closed salvo `detection.allowUnmarkedAudit: true`. Ver [issue #2](https://github.com/PerryLink/dsh-defend/issues/2).

## Desarrollo

```sh
pnpm install        # node ^22.19 || >=24.9
pnpm run lint
pnpm run typecheck  # tsc: src + tests contra los peers instalados 0.4.0-alpha.1
pnpm run typecheck:ci  # tsc contra los tipos publicados 0.4.0-alpha.1 (sin paths)
pnpm test           # vitest: 158 tests, 11 suites (6 casos Windows-only se omiten en POSIX)
pnpm run build      # tsdown bundle + declaraciones tsc (lib/)
pnpm run verify:self-contained  # las dependencias resuelven desde el registry
pnpm run verify:artifacts       # cara ESM compilada + archivos de publicación
pnpm run check:readmes          # puerta de sincronía de los cinco READMEs
pnpm pack           # el tarball publicado
```

### Benchmark

El benchmark red-team (P/R/F1 por categoría sobre 105 muestras, más el piso 27/28 del fixture) está en [`benchmark/RESULTS.md`](benchmark/RESULTS.md); regenéralo con `node --experimental-strip-types benchmark/run.mjs` (cero dependencias nuevas, sin build).

## Interoperabilidad con otros plugins de DSH

Este plugin registra listeners, una guardia, una herramienta, un comando y un servicio; no registra slots de cliente, rutas HTTP ni sobrescrituras de patch, y no parchea prototipos, no reescribe `process.env` ni reemplaza el dispatcher global de fetch. La superficie compartida exacta es:

- **Nombres de herramienta y comando.** Registra una herramienta sin espacio de nombres, `defend_report`, y un comando sin espacio de nombres, `defend`. Son nombres públicos intencionales; no se ha observado colisión en el ecosistema de plugins DSH, pero es una decisión de compatibilidad, no una garantía de namespacing.
- **Clave de servicio.** Provee exactamente una clave de servicio, `ctx.defend`, como contrato público deliberado. Una colisión del servicio `defend` con otro plugin es posible y debe tratarse como un conflicto de configuración del host.
- **Sin colisión de slot.** No registra ningún slot key de cliente.
- **Sin colisión de ruta HTTP.** No registra ningún prefijo de `webServer`.
- **Sin colisión de capa de patch.** El patch del bundle solo `insert`a su propia fila; nunca sobrescribe la `config` de una fila integrada.

**Los listeners compartidos siguen la semántica de eventos de Cordis, no una garantía de difusión.** Registra listeners waterfall en `agent/pre-step`, `tools/pre-execute`, `tools/post-execute` y `system-prompt/assemble`, un observador en `session/event` y un respaldo `tools.guard`. Los listeners waterfall corren en orden y un listener posterior puede omitirse si uno anterior reclama la decisión; las rutas clean/allow delegan en `next()`, mientras que block/ask detienen deliberadamente la cadena. Los niveles block configurados para llamadas a herramientas además se aplican de forma monotónica mediante `tools.guard`; las decisiones ask siguen siendo cooperativas. El plugin no asume que otros listeners hayan corrido. Estos seams son compartidos con otros plugins de política (por ejemplo `dsh-routing-suite`, `modlens`, `dsh-purge`, `dsh-agent-teams`, `dsh-context` y `cc-safety-net`), y una decisión block debe ganar para esa llamada.

## Topics

`dsh`, `dsh-plugin`, `deepseek-harness`, `deepseek`, `cordis`, `security`, `prompt-injection`, `jailbreak`, `secret-scanning`, `ai-safety`

## Contributors

- [@PerryLink](https://github.com/PerryLink) — creador y mantenedor: guardia de borrado destructivo, portado de detección de cuatro activos, cableado de intercepción, superficie de auditoría y la documentación en cinco idiomas.
- [@cuohua](https://github.com/cuohua) — el informe preciso sobre eventos `defend/detection` escritos sin marcar que hacen las sesiones irrecuperables en builds más estrictos ([#2](https://github.com/PerryLink/dsh-defend/issues/2)); la detección de capacidad de host en runtime y la disciplina del marcador `ignorable` derivan directamente de ese análisis.

## PerryLink DSH Plugin Family

Este proyecto forma parte de la familia de plugins de DeepSeek Harness de [PerryLink](https://github.com/PerryLink). El registro permanece plegado abajo para que cada README conserve una primera pantalla corta; expándelo para ver cada fila y su estado.

<details>
<summary>Expandir todos los plugins</summary>

| Plugin | Estado |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** |  |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🟢 Activo — ver el README del repositorio |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 CONGELADO — ver el README del repositorio |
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
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** |  |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>

## License

[Apache License 2.0](LICENSE) © 2026 dsh-defend contributors

### Instalar desde el mercado de DSH Desktop

Todos los plugins de PerryLink pueden explorarse en el mercado integrado de DSH Desktop: **Market → Sources → add source → pegar** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ seleccionarlo**. La instalación sigue pasando por la verificación de identidad npm del mercado y tu confirmación.
