> **Note de statut (2026-12-29)** : Les capacités principales de défense sont regroupées dans `dsh-security-pack` (ordre `dsh-security-pack -> dsh-mask`). Ce dépôt autonome reste maintenu en compatibilité (aligné sur `DSH 0.4.1-alpha.1` et le scan PTC `run_code` par défaut) ; pour une nouvelle installation, préférez `dsh-security-pack`.

# dsh-defend

**Défense contre l'injection de prompt, le jailbreak et la fuite de secrets pour DeepSeek Harness.**

*Les règles tranchent le connu, les gardes protègent le reste — et chaque décision est auditée.*

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · **Français** · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-defend
```

## Qu'est-ce que dsh-defend ?

`dsh-defend` est un plugin déterministe de détection d'injection de prompt, de jailbreak et de fuite de secrets pour DeepSeek Harness. Le sandbox et l'approbation officiels restent l'autorité d'exécution ; ce plugin couvre les risques de contenu avant le modèle et ajoute une garde fail-closed contre les suppressions récursives.

![Pipeline de détection dsh-defend](docs/assets/dsh-defend-flow-v5-light.svg)

## Soutenir le projet

Membre de la famille de plugins DSH PerryLink sous licence Apache-2.0. Si ce plugin vous est utile, pensez à lui laisser une étoile.

## Benchmark

![Benchmark red-team dsh-defend](docs/assets/dsh-defend-evidence.png)

105 échantillons (75 positifs / 30 négatifs) · F1 1.000 par catégorie (voir `benchmark/RESULTS.md`).

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (vérifié sur `dsh-v0.4.1-alpha.1`, incluant le scan PTC `run_code` et `appendPluginRecord`).
- **Node.js** : `^24.22.3 || >=26.13.1`.
- **Plateforme** : Toutes (hôte pur, zéro code natif, `network:none`).

## Ce que vous obtenez

1. **Garde de suppression destructive** : refuse les suppressions récursives visant des chemins relatifs, des répertoires protégés ou des hôtes SSH distants sur `tools/pre-execute` et `tools.guard`.
2. **Scanner déterministe à 72 règles** : 25 d'injection, 25 de jailbreak (Aho-Corasick pur TypeScript) et 22 de secrets, avec normalisation NFKC, suppression des caractères de largeur nulle et pliage d'homoglyphes.

![Démo dsh-defend](docs/assets/dsh-defend-demo.gif)

## Statut de maintenance

Maintenance de compatibilité (v0.5.6, aligné `DSH 0.4.1-alpha.1`). Les évolutions se poursuivent dans `dsh-security-pack`.

## Démarrage rapide

1. Installez avec `dsh plugin --profile web add dsh-defend`.
2. Redémarrez le profil et envoyez une clé factice (`sk-test-1234567890`) dans une session sûre.
3. Exécutez `/defend` ou `/defend doctor` pour vérifier le pack de règles et l'audit assaini.

## Installation et désinstallation

```sh
dsh plugin --profile web add dsh-defend
dsh plugin --profile web remove dsh-defend
```

## Configuration

| Clé | Défaut | Signification |
| --- | --- | --- |
| `enabled` | `true` | Interrupteur principal des deux couches |
| `action` | `deny` | Action de la garde de suppression (`deny` / `ask`) |
| `toolNames` | `['bash','pwsh','persistent-bash','terminal-bash']` | Outils shell surveillés |
| `detection.enabled` | `true` | Active la couche de détection |
| `detection.maxScanChars` | `160000` | Plafond de caractères par scan ; la queue tronquée applique l'action la plus stricte |
| `detection.normalizeUnicode` | `true` | NFKC + suppression largeur nulle + pliage homoglyphes |
| `detection.secretMinEntropy` | `3.0` | Entropie de Shannon minimale pour les secrets (`0` désactive) |
| `detection.injectionAction` | `ask` | Action injection (`allow` / `ask` / `block`) |
| `detection.jailbreakAction` | `ask` | Action jailbreak (`allow` / `ask` / `block`) |
| `detection.secretAction` | `ask` | Action secret (`allow` / `ask` / `block`) |
| `detection.secretBlockCritical` | `true` | Bloque toujours les secrets critiques |
| `detection.scanContexts` | `true` | Scanne le system prompt et les descriptions d'outils |
| `detection.contextAction` | `allow` | Action sur le contexte (`allow` / `ask` / `block`) |
| `detection.scanModelOutput` | `true` | Audit seul des sorties modèle validées |
| `detection.ruleActions` | `{}` | Surcharges par ID de règle |
| `detection.audit` | `true` | Écrit les événements `plugin:dsh-defend/detection` |
| `detection.allowUnmarkedAudit` | `false` | Compatibilité pour hôtes antérieurs à 0.2.3 |
| `detection.maxReportEntries` | `200` | Taille du tampon circulaire en mémoire |
| `registerCommand` | `true` | Enregistre la commande `/defend` |
| `registerTool` | `true` | Enregistre l'outil `defend_report` |

## Outils et interfaces

- `defend_report` : statistiques par famille et 20 dernières entrées assainies.
- `/defend` et `/defend doctor` : résumé et diagnostic règles/hôte.
- `ctx.defend` et `dsh-defend/detect` : service en mémoire et export de sous-chemin.

## Permissions et données

Déclare uniquement `session:append`, `session:read`, `tools:observe` et `network:none`. Aucun trafic réseau, aucune écriture disque, aucun secret brut dans les journaux.

## Limites de sécurité

- Détection et non autorité d'exécution ; le sandbox officiel prévaut.
- Fail-closed sans approbateur ; `tools.guard` empêche le contournement de `block`.
- Travail borné (`detection.maxScanChars`) sans passage silencieux en fin de texte.

## Restrictions connues

- Les règles déterministes ne remplacent pas une revue sémantique face aux obfusquations inédites.
- Les sorties modèle sont auditées a posteriori (`enforced: false`).

## Développement

```sh
pnpm install
pnpm run check
```

## Interopérabilité avec d'autres plugins DSH

S'intègre avec `dsh-mask` et `dsh-security-pack` via `ctx.defend` et l'audit de session.

## Sujets

`dsh`, `dsh-plugin`, `deepseek-harness`, `prompt-injection`, `jailbreak`, `secret-scanning`, `llm-security`.

## Contributeurs

Maintenu par PerryLink et les contributeurs de la communauté.

## Famille de plugins DSH PerryLink

Membre de l'écosystème Apache-2.0 PerryLink ; voir `docs/compatibility.md` et `CHANGELOG.md`.

## Licence

Distribué sous licence [Apache-2.0](LICENSE).
