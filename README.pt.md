<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-defend-hero-en-dark.webp">
  <img src="docs/assets/dsh-defend-hero-en-light.webp" width="100%" alt="registro de varredura do dsh-defend: ids de regra reais, veredictos allow / ask / block e uma credencial redigida">
</picture>

# 🛡️ dsh-defend
- **Canal 1024 store**: `npm i -g dsh1024` uma vez, depois `dsh1024 plugin --profile web add dsh-defend` (conta para o ranking de instalações do [deepseek1024.com](https://deepseek1024.com)).

**Defesa contra injeção de prompts, jailbreak e vazamento de segredos para o DeepSeek Harness.**

*Regras decidem o conhecido. A interceptação decide o resto — e tudo fica auditado.*

Última verificação: DeepSeek Harness `dsh-v0.4.0-alpha.1` (2026-12-24).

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
[![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-defend?metric=downloads&lang=pt)](https://dshfind.com/pt/plugins/PerryLink/dsh-defend?ref=badge)

[简体中文](README.md) · [English](README.en.md) · [Español](README.es.md) · [Português](README.pt.md) · [हिन्दी](README.hi.md)

```sh
dsh plugin --profile <name> add dsh-defend
```

</div>

---

**📖 Base de conhecimento do ecossistema** — dados medidos, não marketing: [guia de desenvolvimento · dados de seleção · critérios de manutenção](https://perrylink.github.io/dsh-plugin-guide/).

<!-- star-cta -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **20,557** (2026-08-16 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-08-16:2026-12-21/dsh-defend); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Instalação e desinstalação

- **Canal git** (último `main`): `dsh plugin --profile web add github:PerryLink/dsh-defend` — o script `prepare` compila apenas com dependências de produção.
- **Canal npm** (versões publicadas): `dsh plugin --profile web add dsh-defend`.
- **Canal tarball**: `pnpm pack` neste repositório e então `dsh plugin --profile web add ./dsh-defend-<version>.tgz`.
- **Desinstalar**: `dsh plugin --profile web remove dsh-defend` (ou remova a linha do patch do perfil).

## What is dsh-defend?

Defesa contra injeção de prompts, jailbreak e vazamento de segredos para o DeepSeek Harness.

Regras decidem o conhecido. A interceptação decide o resto — e tudo fica auditado.

**Primeiro a divisão do trabalho: operações destrutivas pertencem ao sandbox oficial; injeção e segredos pertencem a este pacote.**

O sandbox oficial e o sistema de aprovação do DeepSeek Harness detêm o gate de exclusão na camada de execução; este pacote não os substitui nem assume autoridade de execução. A camada de detecção cobre o risco de conteúdo que o sandbox não cobre: **prompt injection / jailbreak** é identificado antes de chegar ao modelo, e **segredos / credenciais** são interceptados em argumentos e resultados de ferramentas. As decisões continuam aterrissando nos seams oficiais (deny / ask / block). A guarda de exclusão recursiva aqui incluída é um complemento antes do sandbox, não uma segunda autoridade de execução.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-defend-flow-v5-dark.svg">
  <img src="docs/assets/dsh-defend-flow-v5-light.svg" width="100%" alt="pipeline de detecção do dsh-defend: seams principais e verificações somente auditoria de contexto/saída do modelo convergem em um núcleo de varredura">
</picture>

*Pipeline principal de detecção: mensagens, argumentos e resultados convergem em um núcleo de varredura; verificações de system prompt/descrições e saída já publicada do modelo são somente auditoria. Cada acerto passa por allow / ask / block e deixa um evento sanitizado.*

## Status de manutenção: 🟢 DESCONGELADO (0.5.5)

> **O desenvolvimento de recursos foi retomado em 2026-12-24.** 0.5.0 mira DeepSeek Harness `0.4.0-alpha.1` / Cordis 4.2.1: fecha `pwsh` no Windows, `workingDirectory` ao vivo e host não local, valores estruturados PTC, cauda truncada e blocos monotônicos de `tools.guard`, e adiciona auditoria de system prompt/descrições de ferramentas, observação somente leitura da saída do assistant já publicada, o serviço de varredura `ctx.defend` e sobrescritas de ação por regra. 0.5.5 restringe os prefixos protegidos do guard de exclusão para que espaços de trabalho em diretórios de usuário e temporários comuns continuem removíveis; diretórios do sistema, configurações sensíveis e os diretórios pai dos homes permanecem protegidos.

**Posicionamento.** Este pacote detém a detecção e auditoria determinísticas de riscos de conteúdo (prompt injection / jailbreak / secret). A execução e a política de permissões ficam com o sandbox oficial, o sistema de aprovação e `dsh-permission-rules`; `dsh-mask` detém a redação/restauração; `dsh-auto-review` a revisão semântica de ações; `dsh-security-pack` as verificações de cadeia de suprimentos antes da instalação. Este pacote não compete mais pela camada de execução.

**Manutenção.** A compatibilidade acompanha as linhas de release do DSH; um recurso é aceito quando pode ser aplicado deterministicamente em um ponto de intercepção oficial e reconstruído a partir da auditoria. Instalações existentes continuam funcionando; nada foi removido.

## ⭐ 如果它帮到了你

Este plugin faz parte da [família de plugins DSH](https://github.com/PerryLink) (mais de 40, todos Apache-2.0). Se for útil, **deixe uma estrela**: não desbloqueia nada, mas ajuda a próxima pessoa a encontrá-lo.

*English:* part of a 99 plugin family for DeepSeek Harness. If it is useful, **a star helps the next person find it** — nothing is gated behind it.

## Benchmark

![benchmark red-team do dsh-defend: F1 por categoria](https://raw.githubusercontent.com/PerryLink/dsh-defend/main/docs/assets/dsh-defend-evidence.png)

105 samples (75 positive / 30 negative) · current scanner: 1.000 F1 per category · from benchmark/RESULTS.md

## Compatibilidade

| Superfície | Status |
|---|---|
| Harness | DeepSeek Harness `dsh-v0.4.0-alpha.1` (verificado em 2026-12-18; intervalos de peer `>=0.4.0-alpha.1 <0.2.0 \|\| >=0.4.0-alpha.1 <0.2.0 \|\| >=0.4.0-alpha.1 <0.2.0 \|\| >=0.4.0-alpha.1 <0.2.0 \|\| >=0.4.0-alpha.1 <0.5.0-0 \|\| >=0.4.0-alpha.1 <0.5.0-0 \|\| >=0.4.0-alpha.1 <0.5.0-0 \|\| >=0.4.0-alpha.1 <0.5.0-0 \|\| >=0.4.0-alpha.1 <0.5.0-0`). Em 0.2.3+ o `Session.append` ainda não consegue estampar eventos não-superfície, mas o host expõe `appendPluginRecord`, cujos registros carregam `ignorable: true` por construção: a auditoria do log de sessão é gravada como `plugin:dsh-defend/detection` e fica ativa por padrão. `0.1.x` e `0.2.0`–`0.2.2` continuam desabilitados fail-closed (`detection.allowUnmarkedAudit: true` restaura explicitamente o caminho antigo). O formato de sessão V4 não tem mais bloco `tool-result` — este plugin nunca o produziu, e seus dois walkers de conteúdo mantêm um fallback **somente leitura** para o wrapper V3 aposentado. Verificado em 2026-12-18 (typecheck duplo + suíte completa + build + portas self-contained/artifacts + pack; uma única cópia do grafo de tipos do host). |
| Node | `^22.19.0 \|\| >=24.9.0` |
| Plataformas | Todas (somente host; sem código nativo, sem rede). A guarda de exclusão destrutiva exige destinos absolutos explícitos dentro do diretório de trabalho vivo (apenas em hosts antigos cai para o header da sessão), recusa hosts de execução não locais e mantém a semântica de unidade/montagem do Windows. O contexto de system prompt/descrições de ferramentas é somente auditoria por padrão |
| Modelo | Qualquer (a detecção ocorre antes de o conteúdo chegar ao modelo) |

## O que você ganha

O `dsh-defend` coloca duas camadas independentes diante do agente:

1. **Guarda de exclusão destrutiva** — a forma executável da lição do postmortem 8·14/8·16. Em `tools/pre-execute`, exclusões recursivas (PowerShell `-Recurse`, POSIX `rm -rfv`, `ri`, cmd `/s`) são recusadas a menos que **cada** alvo seja um caminho absoluto explícito dentro do diretório de trabalho vivo e fora dos prefixos protegidos (configuração do home, `.dsh`/`.claude`, diretórios do sistema). Caminhos relativos são recusados porque um `cd`/`workdir` pode redirecioná-los; um host de execução não local (por exemplo SSH) falha fechado. Quando `action` é `deny`, o nível block configurado também é aplicado monotonicamente via `tools.guard`, de modo que um listener anterior do waterfall não consiga ignorá-lo; os marcadores de dry-run continuam passando.
2. **Camada de detecção** — 72 regras determinísticas: 25 regras do Prompt-Injection-Payloads, 25 padrões do Jailbreak-Detector (Aho-Corasick em TypeScript puro), 22 gramáticas de segredos do Secret-Key-Leaker-Detect e as referências públicas dos emissores, mais o benchmark de regressão Prompt-Attack-Dataset. A normalização remove caracteres de largura zero e dobra confusáveis cirílicos/griegos antes da comparação. A varredura cobre mensagens visíveis ao modelo (incluindo runtime context e nomes de anexos), todas as folhas de texto dos argumentos de ferramentas, valores estruturados/PTC, resultados de ferramentas e transformações finais a jusante, seções do system prompt e descrições atuais de ferramentas.

Superfícies e decisões:

| Ponto de interceptação | Conteúdo escaneado | Decisão |
|---|---|---|
| `agent/pre-step` | mensagens finais, incluindo runtime context adicionados a jusante | allow → `next()`; ask → aprovação; block → rejeitar o passo |
| `tools/pre-execute` | todas as folhas de texto dos argumentos | allow → `next()`; ask → aprovação; block → deny |
| `tools/post-execute` | resultado do dispatch e decisão final, com content/value/contextos adicionais | allow → `next()`; ask → aprovação; block → feedback corretivo |
| `system-prompt/assemble` + inventário de ferramentas do pre-step | seções do system prompt e descrições de ferramentas (incluindo esquema de parâmetros) | `contextAction` (padrão `allow`: somente auditoria) |
| `tools.guard` | retaguarda do nível block | deny monotônico |
| `session/event` | saída do assistant já publicada | observação somente auditoria (`scanModelOutput`) |
| `ctx.defend` | serviço de varredura reutilizável | registro de scanners externos síncronos |

Por padrão: `ask` por família, `block` para segredos **critical**, contexto somente auditoria (`contextAction: allow`). Sem respondedor de aprovação = falha fechada. Caminhos clean/allow delegam a `next()`; block/ask reivindicam o waterfall deliberadamente. `ask` continua cooperativo; níveis configurados como block são monotônicos via `tools.guard`. `agent/pre-step` varre a decisão final depois de `next()`, cobrindo os runtime context adicionados a jusante.

```text
mensagem de entrada ── agent/pre-step ── varrer mensagens finais ── limpo → next()/enter
argumentos de ferramenta ── tools/pre-execute ── varrer ── allow → next()
resultados de ferramenta ── tools/post-execute ── varrer bruto + final ── block → feedback
system prompt / descrições ── varredura de contexto (somente auditoria por padrão)
                                  │
                                  └─ auditoria plugin:dsh-defend/detection
                                     (id de regra, família, severidade, decisão — nunca o texto coincidente)
```

## Início rápido

![dsh-defend: tour animado de terminal](docs/assets/dsh-defend-demo.gif)

*Tour animado de terminal pela instalação, `/defend` e o benchmark red-team.*

```sh
dsh plugin --profile web add github:PerryLink/dsh-defend
```

```sh
# 1. instale o bundle no seu perfil
dsh plugin --profile web add github:PerryLink/dsh-defend

# ou pelo npm (versões publicadas)
dsh plugin --profile web add dsh-defend

# 2. reinicie e verifique a linha
dsh --profile web --dump-config | grep -A3 'id: dsh-defend'
```

### Exemplos

São os pontos de entrada reais; instale e chame um.

#### Exemplo detalhado

**Ferramenta**

~~~sh
defend_report
~~~

**Entrada**

~~~json
{}
~~~

**Saída**

~~~text
dsh-defend: 0 recorded detection(s) — 0 blocked, 0 asked, 0 allowed/audit-only.
~~~

*Observado no teste "tool three interfaces" de `tests/lifecycle.spec.ts` e na entrada compilada.*

#### Ramo de falha

**Entrada**

~~~text
Remove-Item -Recurse
~~~

**Saída**

~~~text
{"kind":"deny","reason":"blocked dangerous recursive delete command (Remove-Item -Recurse): no explicit target path was printed. Dry-run first (Remove-Item -WhatIf / git clean -n / list the directory), verify each target one by one, then retry with an explicit absolute path"}
~~~

*Coberto por `tests/destructive-delete.spec.ts` e `tests/guard-hook.spec.ts`.*

#### Exemplos breves

- `/defend`

## Configuração

Todos os ajustes são campos `Config` do Schemastery (alteráveis pelo cordis.yml). Uma sobrescrita direcionada por id substitui a linha inteira — redeclare cada chave. O `cordis.patch.yml` documenta cada chave em linha.

| Chave | Padrão | Significado |
|---|---|---|
| `enabled` | `true` | Interruptor mestre das duas camadas |
| `action` | `deny` | Ação da guarda de exclusão destrutiva (`deny` / `ask`) |
| `toolNames` | `['bash','pwsh','persistent-bash','terminal-bash']` | Ferramentas cujos argumentos a guarda revisa |
| `detection.enabled` | `true` | Interruptor da camada de detecção |
| `detection.maxScanChars` | `160000` | Limite de escaneamento por varredura; acima do limite o texto é truncado e a cauda não coberta segue a ação configurada mais estrita |
| `detection.normalizeUnicode` | `true` | Normalizar o texto antes de escanear: NFKC, remoção de caracteres de largura zero e dobra de confusáveis |
| `detection.secretMinEntropy` | `3.0` | Entropia de Shannon mínima (bits/caractere) para admitir um acerto de segredo; `0` desativa |
| `detection.injectionAction` | `ask` | Família injeção: `allow` / `ask` / `block` |
| `detection.jailbreakAction` | `ask` | Família jailbreak: `allow` / `ask` / `block` |
| `detection.secretAction` | `ask` | Família segredos: `allow` / `ask` / `block` |
| `detection.secretBlockCritical` | `true` | Segredos critical sempre bloqueiam, independente de `secretAction` |
| `detection.scanContexts` | `true` | Varre seções do system prompt e descrições atuais de ferramentas (incluindo o esquema de parâmetros) |
| `detection.contextAction` | `allow` | Ação para essas superfícies de contexto: `allow` (somente auditoria) / `ask` / `block` |
| `detection.scanModelOutput` | `true` | Auditar a saída do assistant já comprometida (apenas observação, nunca bloqueia) |
| `detection.ruleActions` | `{}` | Sobrescrita por id de regra da ação de família, por exemplo `{ "ii-001": "block" }` |
| `detection.audit` | `true` | Gravar registros de auditoria de sessão `plugin:dsh-defend/detection` (0.2.3+) |
| `detection.allowUnmarkedAudit` | `false` | Apenas hosts legados `0.1.x` / `0.2.0`–`0.2.2`: continuar gravando a auditoria antiga `defend/detection` sem API de marcação, aceitando o risco de sessões irrecuperáveis. 0.2.3+ usa registros de plugin automaticamente |
| `detection.maxReportEntries` | `200` | Limite do buffer circular em memória |
| `registerCommand` | `true` | Registrar o comando `/defend` |
| `registerTool` | `true` | Registrar a ferramenta `defend_report` |

## Ferramentas e superfícies

| Superfície | Tipo | Notas |
|---|---|---|
| `defend_report` | ferramenta | Totais (registrados/bloqueados/com aprovação/permitidos), contagem por família e as 20 correspondências mais recentes — nunca o texto correspondente |
| `/defend` | comando | O mesmo resumo em texto; `/defend doctor` informa o pacote de regras, o peer do host, a guarda, a auditoria e as configurações de contexto |
| `ctx.defend` | serviço | `scan(text)`, `registerScanner({ id, scan })`, `rulePackVersion`, `scannerIds` |
| `agent/pre-step` | listener | Mensagens finais (incluindo runtime context) e descrições atuais de ferramentas |
| `tools/pre-execute` | listener | Todas as folhas de texto dos argumentos (deny/ask) + a guarda de exclusão destrutiva |
| `tools/post-execute` | listener | Resultado do dispatch e decisão final a jusante (feedback de bloqueio) |
| `system-prompt/assemble` | listener | Seções do system prompt (padrão: somente auditoria) |
| `session/event` | observador | Saída do assistant já publicada (somente auditoria, `enforced: false`) |
| `tools.guard` | guarda | Deny monotônico para os níveis block configurados de exclusão e detecção |

O scanner puro também é publicado como subcaminho `dsh-defend/detect` (`buildScanner`, `normalizeForScan`, `detectOverride`, `RULE_PACK_VERSION` e os arrays de regras); `ctx.defend` é o serviço em tempo de execução do mesmo scanner.

## Permissões e dados

- **Permissões**: as decisões ask usam o seam oficial de aprovação; nada é reimplementado ou contornado. O manifesto workshop declara `session:append`, `session:read`, `tools:observe` e `network:none`. O plugin oferece um serviço em processo, `ctx.defend`, e não solicita autoridade extra de sandbox ou rede.
- **Dados**: este plugin não persiste arquivos; o buffer circular do relatório é em memória e limitado. Não faz requisições de rede nem inicia subprocessos. `ctx.defend` é um serviço em processo; scanners síncronos registrados por outros plugins rodam no processo host e ficam fora da fronteira de confiança deste plugin.
- **Registro de sessão**: os registros `plugin:dsh-defend/detection` carregam id de regra, família, categoria, severidade, tipo de segredo, decisão e fatos da varredura — o texto correspondente nunca chega ao log, e correspondências de segredo são apenas de tipo por construção. A observação de saída do modelo carrega `enforced: false` porque a saída já estava publicada.

## Limites de segurança

- **Detecção, não execução.** A guarda e a camada de detecção apenas produzem decisões deny/ask/block em seams oficiais; o sandbox e o sistema de aprovação continuam sendo as autoridades de execução.
- **Falha fechada para decisões.** A ausência de respondedor ou de serviço de aprovação faz as decisões ask falharem fechadas; nenhum block configurado é rebaixado para allow. O contexto somente auditoria (`contextAction: allow`) é o padrão deliberado, não uma rota de falha.
- **Bloqueios monotônicos de chamadas, asks cooperativos.** Os níveis block configurados para chamadas de ferramentas (deny de exclusão e regras de detecção do pre-execute) são verificados novamente via `tools.guard`, então um listener anterior do waterfall não consegue ignorá-los. As decisões ask continuam cooperativas: só podem perguntar se a cadeia ainda as alcança.
- **Nenhum conteúdo sai do processo.** A varredura é local; os eventos de auditoria são sanitizados; segredos nunca entram em logs, exibição ou relatórios. A saída do modelo é varrida apenas após o commit e nunca é bloqueada.
- **Trabalho limitado.** Um limite de varredura (`detection.maxScanChars`, padrão 160000), uma correspondência por regra e cotas do buffer circular impedem que entradas hostis consumam recursos sem limite; **a cauda não coberta nunca passa silenciosamente** — segue a ação configurada mais estrita (família/regra, ou `contextAction` em superfícies de contexto).

## Limitações conhecidas

- **Lacunas de detecção.** A biblioteca de regras é determinística e limitada por vocabulário/matchers; frases novas, codificações não vistas e ataques multi-passo podem escapar. NFKC, remoção de largura zero e dobra de confusáveis já estão implementados, mas novos formatos de token ainda precisam de regras. O benchmark fixa o fixture upstream em 27/28 e hoje marca 1.000 nas suas 105 amostras em distribuição; nenhum dos dois é garantia semântica.
- **Sem veredictos de modelo.** O `dsh-defend` é determinístico; nunca chama um modelo e não consegue julgar intenção nova.
- **A rejeição de mensagem é silenciosa.** O reject de `agent/pre-step` não leva motivo ao modelo (o seam não tem campo de motivo); o evento de auditoria registra os fatos da regra.
- **O contexto é somente auditoria por padrão.** Achados em system prompt/descrições são registrados mas não aplicados, a menos que `contextAction` seja `ask` ou `block`. As descrições de ferramentas são lidas do inventário atual em cada pre-step e cacheadas por hash de conteúdo.
- **A saída do modelo é somente auditoria.** É observada após o commit; o evento registra `enforced: false`. Não há redação nem bloqueio da saída do modelo.
- **Imagens, OCR, áudio e cargas binárias não são escaneados.** Apenas campos de texto e nomes de anexos são coletados.
- **Escopo da guarda monotônica.** Só o nível block de chamadas de ferramentas do pre-execute é respaldado por `tools.guard`; os blocks de `agent/pre-step` e `tools/post-execute` continuam sendo decisões cooperativas do waterfall. Um listener anterior que retorna sem chamar `next()` pode ignorá-los.
- **Scanners externos são síncronos e em processo.** Não há hook assíncrono nem de ML; esses classificadores precisam ser adicionados em outra camada. Um scanner que falha ou uma correspondência malformada é registrado e ignorado; a varredura integrada continua.
- **Auditoria de sessão e marcador `ignorable`.** Desde 0.4.2, em hosts `0.2.3+` a auditoria é gravada como registro de plugin `plugin:dsh-defend/detection`, que carrega `ignorable: true` por construção; hosts `0.1.x` e `0.2.0`–`0.2.2` não conseguem marcá-la e mantêm a auditoria desabilitada fail-closed, a menos que `detection.allowUnmarkedAudit: true`. Veja [issue #2](https://github.com/PerryLink/dsh-defend/issues/2).

## Desenvolvimento

```sh
pnpm install        # node ^22.19 || >=24.9
pnpm run lint
pnpm run typecheck  # tsc: src + tests contra os peers instalados 0.4.0-alpha.1
pnpm run typecheck:ci  # tsc contra os tipos publicados 0.4.0-alpha.1 (sem paths)
pnpm test           # vitest: 158 testes, 11 suítes (6 casos Windows-only ignorados no POSIX)
pnpm run build      # tsdown bundle + declarações tsc (lib/)
pnpm run verify:self-contained  # as dependências resolvem do registry
pnpm run verify:artifacts       # face ESM compilada + arquivos de publicação
pnpm run check:readmes          # porta de sincronia dos cinco READMEs
pnpm pack           # o tarball publicado
```

### Benchmark

O benchmark red-team (P/R/F1 por categoria em 105 amostras, mais o piso 27/28 do fixture) está em [`benchmark/RESULTS.md`](benchmark/RESULTS.md); regenere-o com `node --experimental-strip-types benchmark/run.mjs` (zero dependências novas, sem build).

## Interoperabilidade com outros plugins do DSH

Este plugin registra listeners, uma guarda, uma ferramenta, um comando e um serviço; não registra slots de cliente, rotas HTTP nem sobrescritas de patch, e não altera protótipos, não reescreve `process.env` nem substitui o dispatcher global de fetch. A superfície compartilhada exata é:

- **Nomes de ferramenta e comando.** Registra uma ferramenta sem namespace, `defend_report`, e um comando sem namespace, `defend`. São nomes públicos intencionais; nenhuma colisão foi observada no ecossistema de plugins DSH, mas é uma escolha de compatibilidade, não uma garantia de namespace.
- **Chave de serviço.** Fornece exatamente uma chave de serviço, `ctx.defend`, como contrato público deliberado. Uma colisão do serviço `defend` com outro plugin é possível e deve ser tratada como conflito de configuração do host.
- **Sem colisão de slot.** Não registra nenhum slot key de cliente.
- **Sem colisão de rota HTTP.** Não registra nenhum prefixo de `webServer`.
- **Sem colisão de camada de patch.** O patch do bundle apenas `insert`a sua própria linha; nunca sobrescreve a `config` de uma linha integrada.

**Listeners compartilhados seguem a semântica de eventos do Cordis, não uma garantia de difusão.** Registra listeners waterfall em `agent/pre-step`, `tools/pre-execute`, `tools/post-execute` e `system-prompt/assemble`, um observador em `session/event` e um respaldo `tools.guard`. Listeners waterfall rodam em ordem e um listener posterior pode ser pulado quando um anterior reivindica a decisão; rotas clean/allow delegam por `next()`, enquanto block/ask param a cadeia deliberadamente. Níveis block configurados para chamadas de ferramentas também são aplicados monotonicamente via `tools.guard`; decisões ask continuam cooperativas. O plugin não assume que outros listeners rodaram. Esses seams são compartilhados com outros plugins de política (por exemplo `dsh-routing-suite`, `modlens`, `dsh-purge`, `dsh-agent-teams`, `dsh-context` e `cc-safety-net`), e uma decisão block deve vencer para aquela chamada.

## Topics

`dsh`, `dsh-plugin`, `deepseek-harness`, `deepseek`, `cordis`, `security`, `prompt-injection`, `jailbreak`, `secret-scanning`, `ai-safety`

## Contributors

- [@PerryLink](https://github.com/PerryLink) — criador e mantenedor: guarda de exclusão destrutiva, portado de detecção de quatro ativos, fiação de interceptação, superfície de auditoria e a documentação em cinco idiomas.
- [@cuohua](https://github.com/cuohua) — o relatório preciso sobre eventos `defend/detection` gravados sem marcação tornando sessões irrecuperáveis em builds mais estritos ([#2](https://github.com/PerryLink/dsh-defend/issues/2)); a detecção de capacidade de host em runtime e a disciplina do marcador `ignorable` derivam diretamente dessa análise.

## PerryLink DSH Plugin Family

Este projeto faz parte da família de plugins do DeepSeek Harness da [PerryLink](https://github.com/PerryLink). O registro fica recolhido abaixo para que cada README mantenha uma primeira tela curta; expanda para ver cada linha e seu status.

<details>
<summary>Expandir todos os plugins</summary>

| Plugin | Status |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** |  |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🟢 Ativo — ver o README do repositório |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 CONGELADO — ver o README do repositório |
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
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** |  |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>

## License

[Apache License 2.0](LICENSE) © 2026 dsh-defend contributors

### Instalar a partir do mercado do DSH Desktop

Todos os plugins PerryLink podem ser explorados no mercado integrado do DSH Desktop: **Market → Sources → add source → colar** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ selecionar**. A instalação continua passando pela verificação de identidade npm do mercado e pela sua confirmação.
