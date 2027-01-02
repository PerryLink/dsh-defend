> **Statushinweis (2026-12-29)**: Die Kernschutzfunktionen werden in `dsh-security-pack` gebündelt (Reihenfolge `dsh-security-pack -> dsh-mask`). Dieses eigenständige Repository bleibt kompatibilitätsgepflegt (abgestimmt auf `DSH 0.4.1-alpha.1` und Standard-PTC `run_code`); für Neuinstallationen wird `dsh-security-pack` empfohlen.

# dsh-defend

**Schutz vor Prompt-Injection, Jailbreaks und Secret-Leaks für DeepSeek Harness.**

*Regeln entscheiden das Bekannte, Guards schützen den Rest — und alles wird auditiert.*

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · **Deutsch** · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-defend
```

## Was ist dsh-defend?

`dsh-defend` ist ein deterministisches Sicherheits-Scanner-Plugin für DeepSeek Harness. Die offizielle Sandbox und Freigabe bleiben Ausführungsinstanz; dieses Plugin erkennt Inhaltsrisiken vor dem Modell und ergänzt einen Fail-Closed-Guard gegen rekursives Löschen.

![dsh-defend Erkennungspipeline](docs/assets/dsh-defend-flow-v5-light.svg)

## Projekt unterstützen

Teil der Apache-2.0-Plugin-Familie von PerryLink. Wenn das Plugin hilfreich ist, hinterlassen Sie gern einen Stern.

## Benchmark

![dsh-defend Red-Team-Benchmark](docs/assets/dsh-defend-evidence.png)

105 Proben (75 positiv / 30 negativ) · F1 1.000 je Kategorie (siehe `benchmark/RESULTS.md`).

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (verifiziert mit `dsh-v0.4.1-alpha.1`, inkl. Standard-PTC `run_code` und `appendPluginRecord`).
- **Node.js**: `^24.22.3 || >=26.13.1`.
- **Plattform**: Alle (reiner Host, kein nativer Code, `network:none`).

## Leistungsumfang

1. **Lösch-Guard**: Lehnt rekursives Löschen bei relativen Pfaden, geschützten Verzeichnissen oder entfernten SSH-Hosts über `tools/pre-execute` und `tools.guard` ab.
2. **Deterministischer 72-Regeln-Scanner**: 25 Injection-, 25 Jailbreak- (reines TS Aho-Corasick) und 22 Secret-Regeln inkl. NFKC, Zero-Width-Bereinigung und Homoglyph-Folding.

![dsh-defend Demo](docs/assets/dsh-defend-demo.gif)

## Wartungsstatus

Kompatibilitätswartung (v0.5.6, abgestimmt auf `DSH 0.4.1-alpha.1`). Neue Funktionen entstehen in `dsh-security-pack`.

## Schnellstart

1. Installieren per `dsh plugin --profile web add dsh-defend`.
2. Profil neu starten und in einer sicheren Sitzung einen Platzhalter-Schlüssel (`sk-test-1234567890`) testen.
3. Mit `/defend` oder `/defend doctor` Regelpaket und bereinigtes Audit prüfen.

## Installation & Deinstallation

```sh
dsh plugin --profile web add dsh-defend
dsh plugin --profile web remove dsh-defend
```

## Konfiguration

| Schlüssel | Standard | Bedeutung |
| --- | --- | --- |
| `enabled` | `true` | Hauptschalter beider Schutzebenen |
| `action` | `deny` | Aktion des Lösch-Guards (`deny` / `ask`) |
| `toolNames` | `['bash','pwsh','persistent-bash','terminal-bash']` | Vom Lösch-Guard geprüfte Shell-Tools |
| `detection.enabled` | `true` | Aktiviert die Erkennungsebene |
| `detection.maxScanChars` | `160000` | Maximale Zeichen pro Scan; abgeschnittene Enden erhalten strikteste Aktion |
| `detection.normalizeUnicode` | `true` | NFKC + Zero-Width-Entfernung + Homoglyph-Folding |
| `detection.secretMinEntropy` | `3.0` | Minimale Shannon-Entropie für Secrets (`0` aus) |
| `detection.injectionAction` | `ask` | Aktion für Injection (`allow` / `ask` / `block`) |
| `detection.jailbreakAction` | `ask` | Aktion für Jailbreak (`allow` / `ask` / `block`) |
| `detection.secretAction` | `ask` | Aktion für Secrets (`allow` / `ask` / `block`) |
| `detection.secretBlockCritical` | `true` | Blockiert kritische Secrets immer |
| `detection.scanContexts` | `true` | Scannt System-Prompt und Tool-Beschreibungen |
| `detection.contextAction` | `allow` | Aktion bei Kontext-Treffern (`allow` / `ask` / `block`) |
| `detection.scanModelOutput` | `true` | Nur-Audit-Scan bestätigter Modellausgaben |
| `detection.ruleActions` | `{}` | Regel-spezifische Überschreibungen per ID |
| `detection.audit` | `true` | Schreibt `plugin:dsh-defend/detection`-Audit-Events |
| `detection.allowUnmarkedAudit` | `false` | Fallback für ältere Hosts vor 0.2.3 |
| `detection.maxReportEntries` | `200` | Größe des In-Memory-Ringpuffers |
| `registerCommand` | `true` | Registriert den Befehl `/defend` |
| `registerTool` | `true` | Registriert das Tool `defend_report` |

## Werkzeuge & Oberflächen

- `defend_report`: Statistik je Familie und letzte 20 bereinigte Einträge.
- `/defend` & `/defend doctor`: Live-Übersicht sowie Regel-/Host-Diagnose.
- `ctx.defend` & `dsh-defend/detect`: In-Process-Dienst und Subpath-Export.

## Berechtigungen & Daten

Deklariert nur `session:append`, `session:read`, `tools:observe`, `network:none`. Kein Netzwerk, keine Festplatten-Schreibzugriffe, keine Roh-Secrets im Log.

## Sicherheitsgrenzen

- Erkennung statt Ausführungsinstanz; offizielle Sandbox bleibt maßgeblich.
- Fail-Closed ohne Freigabe-Instanz; `tools.guard` verhindert Umgehung von `block`.
- Begrenzte Scan-Länge (`detection.maxScanChars`) ohne stilles Durchwinken.

## Bekannte Einschränkungen

- Deterministische Regeln ersetzen keine semantische Prüfung neuartiger Verschleierungen.
- Modellausgaben werden erst nach Commit auditiert (`enforced: false`).

## Entwicklung

```sh
pnpm install
pnpm run check
```

## Interoperabilität mit anderen DSH-Plugins

Arbeitet über `ctx.defend` und Sitzungs-Audit mit `dsh-mask` und `dsh-security-pack` zusammen.

## Themen

`dsh`, `dsh-plugin`, `deepseek-harness`, `prompt-injection`, `jailbreak`, `secret-scanning`, `llm-security`.

## Mitwirkende

Gepflegt von PerryLink und Community-Mitwirkenden.

## PerryLink DSH Plugin-Familie

Teil des Apache-2.0-Ökosystems von PerryLink; siehe `docs/compatibility.md` und `CHANGELOG.md`.

## Lizenz

Veröffentlicht unter der [Apache-2.0](LICENSE)-Lizenz.
