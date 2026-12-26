> **状态说明（2026-12-26 校准）**：核心防护能力已规划并入 `dsh-security-pack`（维持 `dsh-security-pack -> dsh-mask` 管线顺序），本独立仓保持兼容维护（已核验 `DSH 0.4.0-alpha.1`）但停止新功能迭代；新装用户建议优先选用 `dsh-security-pack`。  
> **前 5 分钟无焦虑验活卡**：① 安装后默认拦截已知提示注入与密钥泄露，且删除守卫会无条件拒绝相对路径与非本地 SSH 路径；② 首次测试可在安全目录发一条含占位密钥（如 `sk-test-1234567890`）的消息验证拦截审计记录；③ 遇到 `agent/pre-step` 拦截时，可在会话审计事件 `plugin:dsh-defend/detection` 查看命中的具体规则 ID。

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-defend-hero-zh-dark.webp">
  <img src="docs/assets/dsh-defend-hero-zh-light.webp" width="100%" alt="dsh-defend 的扫描台账：真实规则 id 命中、三档裁决与脱敏密钥样例">
</picture>

# 🛡️ dsh-defend

**DeepSeek Harness 的提示注入、越狱与密钥泄露防护。**

*规则裁决已知的，拦截裁决其余的——一切都有审计。*

最近一次核验：DeepSeek Harness `dsh-v0.4.0-alpha.1`（2026-12-24）。

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Gitee](https://img.shields.io/badge/Gitee-mirror-c71d23?logo=gitee)](https://gitee.com/perrylink/dsh-defend)
[![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)
[![dsh-doctor](https://raw.githubusercontent.com/PerryLink/dsh-clinic/main/badges/PerryLink__dsh-defend.svg)](https://github.com/PerryLink/dsh-clinic#已验证徽章)
[![DSH Market](https://raw.githubusercontent.com/2BingLing/dsh-market/master/assets/readme/badge-listed-zh.svg)](https://dsh.market/)
[![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24-brightgreen.svg)](#)
[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-defend/ci.yml?branch=main&label=CI)](https://github.com/PerryLink/dsh-defend/actions)
[![Version](https://img.shields.io/github/v/tag/PerryLink/dsh-defend?label=version)](https://github.com/PerryLink/dsh-defend/releases)
[![npm version](https://img.shields.io/npm/v/dsh-defend)](https://www.npmjs.com/package/dsh-defend)
[![npm downloads](https://img.shields.io/npm/dm/dsh-defend)](https://www.npmjs.com/package/dsh-defend)
[![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-defend?metric=downloads&lang=zh)](https://dshfind.com/zh/plugins/PerryLink/dsh-defend?ref=badge)

[简体中文](README.md) · [English](README.en.md) · [Español](README.es.md) · [Português](README.pt.md) · [हिन्दी](README.hi.md)

```sh
dsh plugin --profile <name> add dsh-defend
```

</div>

---

**📖 生态实测知识库**（实测数据，不是营销）：[插件开发指南 · 选型实测数据 · 维护取舍判据](https://perrylink.github.io/dsh-plugin-guide/)。

<!-- star-cta -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**20,557**（2026-08-16 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-08-16:2026-12-21/dsh-defend)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## What is dsh-defend?

DeepSeek Harness 的提示注入、越狱与密钥泄露防护。

规则裁决已知的，拦截裁决其余的——一切都有审计。

**分工先说清楚：删除交给官方 sandbox，注入与密钥交给本包。**

DeepSeek Harness 的官方 sandbox 与审批系统负责执行层面的删除拦截；本包不替代它，也不接管执行权。本包的检测层负责官方 sandbox 不覆盖的内容风险：**提示注入/越狱**在进入模型前识别，**密钥/凭证**在工具参数与工具结果里拦截；决策仍落在官方 seam（deny / ask / block）。本包内置的递归删除门禁只是 sandbox 之前的一道补充，不构成第二套执行权威。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-defend-flow-v5-dark.svg">
  <img src="docs/assets/dsh-defend-flow-v5-light.svg" width="100%" alt="dsh-defend 检测管线：核心 seam 与仅审计的上下文/模型输出检查汇入一个扫描核">
</picture>

*核心检测管线：消息、工具参数与结果汇入一个扫描核；system prompt / 工具描述与已提交模型输出只做审计。命中按 allow / ask / block 裁决，每次裁决留一条脱敏事件。*

## ⭐ 如果它帮到了你

这个插件是 [DSH 插件家族](https://github.com/PerryLink)的一员（99 个，全部 Apache-2.0）。如果你在用，**给个 star** —— 它不会解锁任何功能，但会让下一个人在搜索里更容易找到它。

*English:* part of a 99 plugin family for DeepSeek Harness. If it is useful, **a star helps the next person find it** — nothing is gated behind it.

## Benchmark

![dsh-defend 红队基准：逐类 F1](https://raw.githubusercontent.com/PerryLink/dsh-defend/main/docs/assets/dsh-defend-evidence.png)

105 samples (75 positive / 30 negative) · current scanner: 1.000 F1 per category · from benchmark/RESULTS.md

## 兼容性

| 方面 | 状态 |
|---|---|
| Harness | DeepSeek Harness `dsh-v0.4.0-alpha.1`（2026-12-24 核验；peer 范围 `>=0.4.0-alpha.1 <0.2.0 \|\| >=0.4.0-alpha.1 <0.2.0 \|\| >=0.4.0-alpha.1 <0.2.0 \|\| >=0.4.0-alpha.1 <0.2.0 \|\| >=0.4.0-alpha.1 <0.5.0-0 \|\| >=0.4.0-alpha.1 <0.5.0-0 \|\| >=0.4.0-alpha.1 <0.5.0-0 \|\| >=0.4.0-alpha.1 <0.5.0-0 \|\| >=0.4.0-alpha.1 <0.5.0-0`）。0.2.3+ 的 `Session.append` 仍无法给非表面事件盖章，但宿主提供 `appendPluginRecord`，它提交的插件记录自带 `ignorable: true`：会话日志审计以 `plugin:dsh-defend/detection` 记录写入并默认开启；`0.1.x` 与 `0.2.0`–`0.2.2` 仍失败关闭式停用（`detection.allowUnmarkedAudit: true` 可显式恢复旧路径）。会话格式 V4 已无 `tool-result` 内容块——本插件从不生产它，两个内容 walker 只为退役的 V3 包裹块保留**只读**回退。已于 2026-12-24 核验（双 typecheck 尺子 + 全量测试 + build + self-contained/artifacts 门 + pack；宿主类型图仅一份）。 |
| Node | `^22.19.0 \|\| >=24.9.0` |
| 平台 | 全部（纯 host；无原生代码、无网络）。破坏性删除守卫要求目标为实时工作目录内的显式绝对路径（旧宿主才回退到 session header），非本地执行 host 一律拒绝；保留 Windows 盘符/挂载语义。system prompt/工具描述上下文默认只审计 |
| 模型 | 任意（检测发生在内容到达模型之前） |

## 你能得到什么

`dsh-defend` 在 agent 面前放了两层相互独立的防线：

1. **危险删除门禁** —— 8·14/8·16 事故教训的可执行形态。在 `tools/pre-execute` 上，递归删除（PowerShell `-Recurse`、POSIX `rm -rfv`、`ri`、cmd `/s`）被拒绝，除非**每个**目标都是实时工作目录内的显式绝对路径且不触碰受保护前缀（家目录配置、`.dsh`/`.claude`、系统目录）。相对路径被拒绝，因为 `cd`/`workdir` 可以改变它指向的位置；非本地执行 host（例如 SSH）一律失败关闭。当 `action` 为 `deny` 时，配置为 block 的层级还会通过 `tools.guard` 单调执行，上游 waterfall 监听者无法绕过；dry-run 标记仍然放行。
2. **检测层** —— 72 条确定性规则：25 条 Prompt-Injection-Payloads 规则、25 条 Jailbreak-Detector 模式（纯 TypeScript Aho-Corasick）、来自 Secret-Key-Leaker-Detect 与各签发方公开文档的 22 条密钥语法，以及原样保留的 Prompt-Attack-Dataset 回归基准。扫描前会移除零宽控制字符并折叠西里尔/希腊形近字符。覆盖进入模型的消息（含 runtime context 与附件名）、工具参数的全部字符串叶子、结构化/PTC 值、工具结果与最终下游变换、system prompt sections 与当前工具描述。

扫描面与决策：

| 接缝 | 扫描内容 | 决策 |
|---|---|---|
| `agent/pre-step` | 最终消息，含下游追加的 runtime context | allow → `next()`；ask → 审批；block → 拒绝本步 |
| `tools/pre-execute` | 工具参数的所有字符串叶子 | allow → `next()`；ask → 审批；block → deny |
| `tools/post-execute` | 派发结果与最终 decision，含 content/value/附加 context | allow → `next()`；ask → 审批；block → 纠正性反馈 |
| `system-prompt/assemble` + pre-step 工具清单 | system prompt sections、工具描述（含参数 schema） | `contextAction`（默认 `allow`：只审计） |
| `tools.guard` | block 层级兜底 | 单调拒绝 |
| `session/event` | 已提交的 assistant 输出 | 只审计观察（`scanModelOutput`） |
| `ctx.defend` | 可复用扫描服务 | 注册同步外部 scanner |

默认：每个 family 为 ask，**critical** 密钥一律 block，上下文只审计（`contextAction: allow`）。没有审批应答者即失败关闭。干净/allow 路径委托 `next()`；block/ask 会按设计接管 waterfall。ask 仍依赖应答者合作，配置为 block 的层级通过 `tools.guard` 单调执行。`agent/pre-step` 在 `next()` 之后扫描最终 decision，因此下游追加的 runtime context 也被覆盖。

```text
入站消息 ── agent/pre-step ── 扫描最终消息 ── 干净 → next()/enter
工具参数 ── tools/pre-execute ── 扫描 ── 放行 → next()
工具结果 ── tools/post-execute ── 扫原始 + 最终 ── 拦截 → 反馈
system prompt / 工具描述 ── 上下文扫描（默认只审计）
                              │
                              └─ plugin:dsh-defend/detection 审计
                                 （规则 id/类别/严重度/决策——从不含匹配文本）
```

## 维护状态：🟢 已解冻（0.5.5）

> **2026-12-16 起恢复功能开发。** 0.5.0 面向 DeepSeek Harness `0.3.0-rc.3` / Cordis 4.2.1，补齐 Windows `pwsh`、实时 `workingDirectory` 与非本地 host、PTC 结构化值、截断尾部与 `tools.guard` 单调块，并新增 system prompt / 工具描述上下文审计、已提交 assistant 输出的只读审计、`ctx.defend` 扫描服务与按规则动作覆盖。0.5.5 收窄删除守卫的受保护前缀：正常家目录和临时目录下的工作区恢复可清理，系统目录、敏感配置与用户家目录的父级仍受保护。

**定位。** 本包负责确定性的内容风险检测与审计（prompt injection / jailbreak / secret）。执行与权限决策继续交给官方 sandbox、审批系统与 `dsh-permission-rules`；脱敏/恢复由 `dsh-mask` 负责；语义动作评审由 `dsh-auto-review` 负责；安装前供应链检查由 `dsh-security-pack` 负责。本包不再与它们争夺执行层。

**维护方式。** 兼容性按 DSH 发布线更新；功能取舍以“可在官方 seam 上确定性执行、且审计可重建”为准。已安装的旧版本继续工作，没有移除任何已有能力。

## 快速开始

![dsh-defend 终端演示动画](docs/assets/dsh-defend-demo.gif)

*安装、`/defend` 与红队基准的终端演示动画。*

```sh
dsh plugin --profile web add github:PerryLink/dsh-defend
```

```sh
# 1. 把 bundle 装进你的 profile
dsh plugin --profile web add github:PerryLink/dsh-defend

# 或从 npm 安装（正式发布版）
dsh plugin --profile web add dsh-defend

# 2. 重启并核实行
dsh --profile web --dump-config | grep -A3 'id: dsh-defend'
# Windows PowerShell
dsh --profile web --dump-config | Select-String -Pattern 'id: dsh-defend' -Context 0,3
```

## 安装与卸载

- **git 通道**（最新 `main`）：`dsh plugin --profile web add github:PerryLink/dsh-defend` —— `prepare` 脚本仅用生产依赖构建。
- **npm 通道**（正式发布版）：`dsh plugin --profile web add dsh-defend`。
- **tarball 通道**：在本仓库执行 `pnpm pack`，然后 `dsh plugin --profile web add ./dsh-defend-<version>.tgz`。
- **卸载**：`dsh plugin --profile web remove dsh-defend`（或从 profile patch 中删除该行）。

### 示例

以下为插件真实入口；安装后调用一个即可。

#### 详细示例

**工具**

~~~sh
defend_report
~~~

**输入**

~~~json
{}
~~~

**输出**

~~~text
dsh-defend: 0 recorded detection(s) — 0 blocked, 0 asked, 0 allowed/audit-only.
~~~

*来源：`tests/lifecycle.spec.ts` 的 “tool three interfaces” 用例及构建产物。*

#### 失败分支

**输入**

~~~text
Remove-Item -Recurse
~~~

**输出**

~~~text
{"kind":"deny","reason":"blocked dangerous recursive delete command (Remove-Item -Recurse): no explicit target path was printed. Dry-run first (Remove-Item -WhatIf / git clean -n / list the directory), verify each target one by one, then retry with an explicit absolute path"}
~~~

*覆盖：`tests/destructive-delete.spec.ts` 与 `tests/guard-hook.spec.ts`。*

#### 简短示例

- `/defend`

## 配置

所有可调项都是 Schemastery `Config` 字段（可在 cordis.yml 中修改）。按 id 定向覆盖会替换整行——需要重新声明每个键。`cordis.patch.yml` 内联说明了每个键。

| 键 | 默认值 | 含义 |
|---|---|---|
| `enabled` | `true` | 两层防线总开关 |
| `action` | `deny` | 危险删除门禁动作（`deny` / `ask`） |
| `toolNames` | `['bash','pwsh','persistent-bash','terminal-bash']` | 门禁评审命令参数的工具注册名 |
| `detection.enabled` | `true` | 检测层开关 |
| `detection.maxScanChars` | `160000` | 单次扫描的字符上限；超出即截断，未覆盖尾部按最严格的已配置动作处理 |
| `detection.normalizeUnicode` | `true` | 扫描前 NFKC + 零宽控制字符清理 + 形近字符折叠 |
| `detection.secretMinEntropy` | `3.0` | 密钥命中后的最小 Shannon 熵（bits/字符），低于阈值视为误报丢弃；`0` 关闭 |
| `detection.injectionAction` | `ask` | 注入类：`allow` / `ask` / `block` |
| `detection.jailbreakAction` | `ask` | 越狱类：`allow` / `ask` / `block` |
| `detection.secretAction` | `ask` | 密钥类：`allow` / `ask` / `block` |
| `detection.secretBlockCritical` | `true` | critical 密钥无视 secretAction 一律 block |
| `detection.scanContexts` | `true` | 扫描 system prompt 与当前工具描述（含参数 schema） |
| `detection.contextAction` | `allow` | 上述上下文命中时的动作：`allow`（仅审计）/ `ask` / `block` |
| `detection.scanModelOutput` | `true` | 审计扫描已提交的 assistant 输出（仅审计，不拦截） |
| `detection.ruleActions` | `{}` | 按规则 id 覆盖 family 默认动作，例如 `{ "ii-001": "block" }` |
| `detection.audit` | `true` | 写 `plugin:dsh-defend/detection` 会话审计记录（0.2.3+） |
| `detection.allowUnmarkedAudit` | `false` | 仅 `0.1.x` / `0.2.0`–`0.2.2` 旧宿主：没有可盖章 API 时是否仍写旧 `defend/detection` 审计（接受会话无法恢复的风险）；0.2.3+ 自动走插件记录，无需此开关 |
| `detection.maxReportEntries` | `200` | 内存环形缓冲条数上限 |
| `registerCommand` | `true` | 注册 `/defend` 命令 |
| `registerTool` | `true` | 注册 `defend_report` 工具 |

## 工具与界面

| 界面 | 类型 | 说明 |
|---|---|---|
| `defend_report` | 工具 | 统计（记录/拦截/询问/放行）、按 family 计数、最近 20 条——从不含匹配文本 |
| `/defend` | 命令 | 同样的汇总文本；`/defend doctor` 报告规则包、宿主 peer、守卫、审计和上下文设置 |
| `ctx.defend` | 服务 | `scan(text)`、`registerScanner({ id, scan })`、`rulePackVersion`、`scannerIds` |
| `agent/pre-step` | 监听 | 最终消息（含 runtime context）与当前工具描述 |
| `tools/pre-execute` | 监听 | 工具参数的所有字符串叶子（deny/ask）+ 危险删除门禁 |
| `tools/post-execute` | 监听 | 派发结果与最终下游 decision（block 反馈） |
| `system-prompt/assemble` | 监听 | system prompt sections（默认只审计） |
| `session/event` | 观察者 | 已提交的 assistant 输出（只审计，`enforced: false`） |
| `tools.guard` | 守卫 | 对配置为 block 的删除/检测层级做单调拒绝 |

纯扫描器还以 `dsh-defend/detect` 子路径发布（`buildScanner`、`normalizeForScan`、`detectOverride`、`RULE_PACK_VERSION` 与规则数组）；`ctx.defend` 是同一扫描器的运行时服务。

## 权限与数据

- **权限**：ask 决策走官方审批接缝；绝不重实现或绕过。workshop manifest 声明 `session:append`、`session:read`、`tools:observe` 与 `network:none`。插件提供一个进程内服务 `ctx.defend`，不申请额外 sandbox 或网络权限。
- **数据**：本插件不落盘文件；报告环形缓冲仅在内存且有界。无网络请求、无子进程。`ctx.defend` 是进程内服务；其他插件注册的同步 scanner 在宿主进程内运行，不属于本插件的信任边界。
- **会话日志**：`plugin:dsh-defend/detection` 记录只带规则 id、family、类别、严重度、密钥类型、决策与扫描事实——匹配文本从不入日志，密钥匹配在构造上只留类型。模型输出记录带 `enforced: false`，因为输出已经提交。

## 安全边界

- **检测，而非执法。** 门禁与检测层只在官方 seam 上产出 deny/ask/block 决策；沙箱与审批系统仍是执行权威。
- **决策失败关闭。** 审批应答者或审批服务缺失时，ask 决策失败关闭；配置为 block 的层级不会被降级为 allow。上下文只审计（`contextAction: allow`）是有意的默认策略，不是故障路径。
- **工具调用 block 单调，ask 依赖合作。** 配置为 block 的工具调用层级（删除 deny 与 pre-execute 检测规则）会通过 `tools.guard` 再次检查，上游 waterfall 监听者无法绕过。ask 仍是合作式的：只有链条仍到达它时才能询问。
- **内容不出进程。** 扫描在本地完成；审计事件已脱敏；密钥绝不入日志、展示或报告。模型输出在提交后只做审计，永不拦截。
- **有界工作。** 扫描上限（`detection.maxScanChars`，默认 160000）、每规则至多一条匹配、环形缓冲上限，恶意输入无法消耗无界资源；**未覆盖的尾部不静默放行**——按最严格的已配置动作处理（family/规则，或上下文面的 `contextAction`）。

## 已知限制

- **检测缺口。** 规则库是确定性的，受词汇/匹配器约束；新式措辞、未见过的编码与多步攻击可能绕过。已实现 NFKC、零宽字符清理和形近字符折叠，但新凭证格式仍需规则补充。基准把上游 fixture 的 27/28 钉进测试，当前 105 个样本的分布内指标为 1.000；两者都不是语义保证。
- **无模型级判定。** `dsh-defend` 是确定性的，绝不调用模型，无法判断全新意图。
- **消息拒绝是静默的。** `agent/pre-step` 的 reject 不给模型理由（seam 没有理由字段）；审计事件记录规则事实。
- **上下文默认只审计。** system prompt / 工具描述命中会记录，但除非把 `contextAction` 设为 `ask` 或 `block`，否则不拦截。工具描述在每个 pre-step 从当前工具清单读取，并按内容哈希缓存。
- **模型输出只审计。** assistant 输出在提交后被观察，事件记录 `enforced: false`；没有对模型输出的脱敏或拦截。
- **不扫描图像、OCR、音频和二进制载荷。** 只收集文本字段与附件名。
- **单调守卫的范围。** 只有 pre-execute 的工具调用 block 层级由 `tools.guard` 兜底；`agent/pre-step` 与 `tools/post-execute` 的 block 仍是 waterfall 决策。上游监听者如果不调用 `next()` 就返回，可以跳过它们。
- **外部 scanner 是同步、进程内的。** 没有异步或 ML 集成钩子；这类分类器需要由其他层补上。失败的 scanner 或畸形匹配会被记录并跳过，内置扫描继续。
- **会话审计与 `ignorable` 标记。** 0.4.2 起，`0.2.3+` 宿主上的审计写为插件记录 `plugin:dsh-defend/detection`：宿主 `appendPluginRecord` 在提交时强制 `ignorable: true`，严格读取路径会安全跳过不认识的记录，会话不会因审计而无法恢复（2026-12-09 对已安装 `0.2.3-alpha.4` 复核：记录带标记，`checkSessionLog` 可重建）。这些线上的 `Session.append` 仍会丢弃选项袋，因此旧 `defend/detection` 路径不再用于默认写入；`0.1.x` 与 `0.2.0`–`0.2.2` 没有可盖章 API，仍在第一次追加前失败关闭式停用审计，除非 `detection.allowUnmarkedAudit: true` 显式接受风险。**迁移提示：** 0.4.2 之前的 `defend/detection` 事件保持原类型、不会被重写，新版本也不再写它；读取含未标记旧事件的日志时，严格宿主的行为与旧版本一致。见 [issue #2](https://github.com/PerryLink/dsh-defend/issues/2)。

## 开发

```sh
pnpm install        # node ^22.19 || >=24.9
pnpm run lint
pnpm run typecheck  # tsc：src + tests，对照安装的 0.4.0-alpha.1 peers
pnpm run typecheck:ci  # tsc：对照已发布的 0.4.0-alpha.1 类型（无 paths）
pnpm test           # vitest：158 个测试、11 个套件（6 个 Windows-only 用例在 POSIX 跳过）
pnpm run build      # tsdown bundle + tsc 声明（lib/）
pnpm run verify:self-contained  # 依赖声明全部来自 registry
pnpm run verify:artifacts       # 构建产物 ESM 面 + 发布文件齐全
pnpm run check:readmes          # 五语 README 同步门
pnpm pack           # 发布用 tarball
```

### Benchmark

红队基准（105 个样本的逐类 P/R/F1 + 27/28 fixture 下限）见 [`benchmark/RESULTS.md`](benchmark/RESULTS.md)；用 `node --experimental-strip-types benchmark/run.mjs` 复现（零新依赖、无需构建）。

## 与其他 DSH 插件的互操作

本插件注册监听器、守卫、工具、命令和一个服务；不注册客户端 slot、HTTP 路由或 patch 覆盖，也不改原型、不改写 `process.env`、不替换全局 fetch dispatcher。共享面具体如下：

- **工具/命令名。** 注册一个裸工具 `defend_report` 和一个裸命令 `defend`。它们是有意的公开名字；目前未在 DSH 插件生态中观察到冲突，但这是兼容性选择，不是命名空间保证。
- **服务键。** 只提供一个服务键 `ctx.defend`，作为公开契约。与其他插件发生 `defend` 服务键冲突是可能的，应视为宿主级配置冲突。
- **无 slot 冲突。** 不注册客户端 slot key，因此不参与 `shadows-shipped-ui` 座位争抢。
- **无 HTTP 路由冲突。** 不注册任何 `webServer` 前缀。
- **无 patch 层冲突。** 组合包 patch 只 `insert` 自己那一行，从不覆写内置行的 `config`。

**共享监听器遵循 Cordis 事件语义，而不是“广播保证”。** 它在 `agent/pre-step`、`tools/pre-execute`、`tools/post-execute`、`system-prompt/assemble` 上注册 waterfall 监听器，在 `session/event` 上注册观察者，并注册 `tools.guard` 兜底。waterfall 监听器按顺序执行；上游监听者一旦接管决策，下游就可能被跳过。干净/allow 路径通过 `next()` 委托，block/ask 决策会按设计停止链条。配置为 block 的工具调用层级还会通过 `tools.guard` 单调执行；ask 决策仍是合作式的。本插件不假设其他监听器一定运行。这些 seam 与其他策略插件共享（例如 `dsh-routing-suite`、`modlens`、`dsh-purge`、`dsh-agent-teams`、`dsh-context`、`cc-safety-net`），一次调用中 block 决策会按设计胜出。

## Topics

`dsh`, `dsh-plugin`, `deepseek-harness`, `deepseek`, `cordis`, `security`, `prompt-injection`, `jailbreak`, `secret-scanning`, `ai-safety`

## Contributors

- [@PerryLink](https://github.com/PerryLink) —— 创建者与维护者：危险删除门禁、四资产检测移植、拦截接线、审计面与五语文档。
- [@cuohua](https://github.com/cuohua) —— 关于 `defend/detection` 事件未标记落盘导致会话在更严格构建上无法恢复的精准报告（[#2](https://github.com/PerryLink/dsh-defend/issues/2)）；运行时的宿主能力检测与 `ignorable` 标记纪律直接源自该分析。

## PerryLink DSH Plugin Family

本项目是 [PerryLink](https://github.com/PerryLink) 维护的 DeepSeek Harness 插件家族成员。完整名单默认折叠，避免每个 README 的首屏被长表淹没；点击展开可查看每一行及其状态。

<details>
<summary>展开全部插件</summary>

| 插件 | 状态 |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 已退役 — 见仓库 README |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** |  |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🟢 活跃 — 见仓库 README |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 已冻结 — 见仓库 README |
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
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** |  |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 已退役 — 见仓库 README |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 已退役 — 见仓库 README |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>

## License

[Apache License 2.0](LICENSE) © 2026 dsh-defend contributors

### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

<p align="center"><sub>工具链：<a href="https://github.com/PerryLink/dsh-plugin-guide">dsh-plugin-guide</a> · <a href="https://github.com/PerryLink/dsh-standards">dsh-standards</a> · <a href="https://github.com/PerryLink/dsh-plugin-start">dsh-plugin-start</a></sub></p>
