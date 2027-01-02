> **Nota de status (2026-12-29)**: Os recursos centrais de defesa estão sendo consolidados em `dsh-security-pack` (mantendo a ordem `dsh-security-pack -> dsh-mask`). Este repositório independente segue em manutenção de compatibilidade (alinhado ao `DSH 0.4.1-alpha.1` e varredura PTC `run_code` padrão); novas instalações devem preferir `dsh-security-pack`.

# dsh-defend

**Defesa contra injeção de prompt, jailbreak e vazamento de segredos para o DeepSeek Harness.**

*Regras decidem o conhecido, guardas protegem o restante — e tudo é auditado.*

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · **Português** · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-defend
```

## O que é o dsh-defend?

`dsh-defend` é um plugin determinístico de defesa contra injeção de prompt, jailbreak e vazamento de segredos para o DeepSeek Harness. O sandbox e o fluxo oficial de aprovação mantêm a autoridade de execução; este plugin cobre riscos de conteúdo antes do modelo e adiciona uma guarda fail-closed contra exclusões recursivas.

![Pipeline de detecção do dsh-defend](docs/assets/dsh-defend-flow-v5-light.svg)

## Apoie o projeto

Faz parte da família de plugins DSH Apache-2.0 da PerryLink. Se ajudar no seu fluxo, deixe uma estrela no repositório.

## Benchmark

![Benchmark red-team do dsh-defend](docs/assets/dsh-defend-evidence.png)

105 amostras (75 positivas / 30 negativas) · F1 1.000 por categoria (veja `benchmark/RESULTS.md`).

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (verificado no `dsh-v0.4.1-alpha.1`, incluindo varredura PTC `run_code` e auditoria `appendPluginRecord`).
- **Node.js**: `^24.22.3 || >=26.13.1`.
- **Plataforma**: Todas (host puro, sem código nativo, `network:none`).

## O que você ganha

1. **Guarda contra exclusão destrutiva**: bloqueia exclusões recursivas em caminhos relativos, diretórios protegidos ou hosts SSH não locais em `tools/pre-execute` e `tools.guard`.
2. **Scanner determinístico de 72 regras**: 25 de injeção, 25 de jailbreak (Aho-Corasick em TypeScript puro) e 22 de segredos, com normalização NFKC, remoção de caracteres invisíveis e normalização de homóglifos.

![Demo do dsh-defend](docs/assets/dsh-defend-demo.gif)

## Status de manutenção

Manutenção de compatibilidade (v0.5.6, alinhado ao `DSH 0.4.1-alpha.1`). Novos recursos seguem no `dsh-security-pack`.

## Início rápido

1. Instale com `dsh plugin --profile web add dsh-defend`.
2. Reinicie o perfil e envie uma chave fictícia (`sk-test-1234567890`) em uma sessão segura para validar o bloqueio.
3. Execute `/defend` ou `/defend doctor` para inspecionar regras e auditoria sanitizada.

## Instalação e desinstalação

```sh
dsh plugin --profile web add dsh-defend
dsh plugin --profile web remove dsh-defend
```

## Configuração

| Chave | Padrão | Significado |
| --- | --- | --- |
| `enabled` | `true` | Chave geral das duas camadas |
| `action` | `deny` | Ação da guarda de exclusão (`deny` / `ask`) |
| `toolNames` | `['bash','pwsh','persistent-bash','terminal-bash']` | Ferramentas shell inspecionadas |
| `detection.enabled` | `true` | Ativa a camada de detecção |
| `detection.maxScanChars` | `160000` | Limite de caracteres por varredura; cauda truncada usa ação mais restrita |
| `detection.normalizeUnicode` | `true` | NFKC + remoção de largura zero + dobramento de homóglifos |
| `detection.secretMinEntropy` | `3.0` | Entropia mínima de Shannon para segredos (`0` desativa) |
| `detection.injectionAction` | `ask` | Ação para injeção (`allow` / `ask` / `block`) |
| `detection.jailbreakAction` | `ask` | Ação para jailbreak (`allow` / `ask` / `block`) |
| `detection.secretAction` | `ask` | Ação para segredos (`allow` / `ask` / `block`) |
| `detection.secretBlockCritical` | `true` | Bloqueia sempre segredos críticos |
| `detection.scanContexts` | `true` | Varre system prompt e descrições de ferramentas |
| `detection.contextAction` | `allow` | Ação para contexto (`allow` / `ask` / `block`) |
| `detection.scanModelOutput` | `true` | Auditoria de saídas confirmadas do modelo |
| `detection.ruleActions` | `{}` | Sobrescritas por ID de regra |
| `detection.audit` | `true` | Grava eventos `plugin:dsh-defend/detection` |
| `detection.allowUnmarkedAudit` | `false` | Fallback para hosts anteriores à 0.2.3 |
| `detection.maxReportEntries` | `200` | Tamanho máximo do buffer circular em memória |
| `registerCommand` | `true` | Registra o comando `/defend` |
| `registerTool` | `true` | Registra a ferramenta `defend_report` |

## Ferramentas e interfaces

- `defend_report`: resumo por família e últimas 20 entradas sanitizadas.
- `/defend` e `/defend doctor`: resumo ao vivo e diagnóstico de regras/host.
- `ctx.defend` e `dsh-defend/detect`: serviço em processo e exportação de subcaminho.

## Permissões e dados

Declara apenas `session:append`, `session:read`, `tools:observe` e `network:none`. Sem rede, sem gravação em disco e sem segredos brutos nos logs.

## Limites de segurança

- Camada de detecção, não autoridade de execução; o sandbox oficial prevalece.
- Fail-closed quando falta aprovação; `tools.guard` impede contorno de `block`.
- Varredura limitada (`detection.maxScanChars`) sem falha aberta na cauda.

## Limitações conhecidas

- Regras determinísticas não substituem revisão semântica contra ataques inéditos.
- Saídas do modelo são auditadas após confirmação (`enforced: false`).

## Desenvolvimento

```sh
pnpm install
pnpm run check
```

## Interoperabilidade com outros plugins DSH

Integra-se com `dsh-mask` e `dsh-security-pack` via `ctx.defend` e eventos de auditoria.

## Tópicos

`dsh`, `dsh-plugin`, `deepseek-harness`, `prompt-injection`, `jailbreak`, `secret-scanning`, `llm-security`.

## Contribuidores

Mantido por PerryLink e colaboradores da comunidade.

## Família de plugins DSH PerryLink

Parte do ecossistema Apache-2.0 PerryLink; consulte `docs/compatibility.md` e `CHANGELOG.md`.

## Licença

Distribuído sob a licença [Apache-2.0](LICENSE).
