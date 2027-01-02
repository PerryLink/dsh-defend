> **狀態說明（2026-12-29）**：核心防護能力已規劃併入 `dsh-security-pack`（維持 `dsh-security-pack -> dsh-mask` 管線順序），本獨立倉保持相容維護（已對齊 `DSH 0.4.1-alpha.1` 與預設 PTC `run_code` 掃描），新裝使用者建議優先選用 `dsh-security-pack`。

# dsh-defend

**面向 DeepSeek Harness 的提示注入、越獄與密鑰洩露防護。**

*規則裁決已知的，攔截裁決其餘的——一切皆有審計。*

[简体中文](README.md) · [English](README-en.md) · **繁體中文** · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-defend
```

## 簡介

`dsh-defend` 為 DeepSeek Harness 提供確定性提示注入、越獄與密鑰洩露防護。官方 sandbox 與審批系統仍是執行權威，本外掛在內容進入模型前識別風險，並於執行前補上失敗關閉的危險刪除守衛。

![dsh-defend 檢測管線](docs/assets/dsh-defend-flow-v5-light.svg)

## 支持專案

`dsh-defend` 屬於 Apache-2.0 授權的 PerryLink DSH 外掛家族。如果它對您的工作流有所幫助，歡迎為倉庫點亮星標。

## 基準測試

![dsh-defend 紅隊基準](docs/assets/dsh-defend-evidence.png)

105 筆樣本（75 正例 / 30 負例）· 目前掃描器各類 F1 為 1.000（詳見 `benchmark/RESULTS.md`）。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已驗證對齊 `dsh-v0.4.1-alpha.1` 與預設 PTC `run_code` 掃描）。
- **Node.js**：`^24.22.3 || >=26.13.1`。
- **平台**：全平台（純主機、零原生碼、`network:none`）。

## 核心能力

1. **危險刪除門禁**：在 `tools/pre-execute` 與單調 `tools.guard` 拒絕相對路徑、受保護目錄與非本機 SSH 的遞迴刪除。
2. **72 條確定性規則掃描器**：25 條提示注入、25 條越獄模式（純 TypeScript Aho-Corasick）與 22 條密鑰語法，掃描前進行 NFKC、零寬字元剝離與形近字元折疊。

![dsh-defend 演示](docs/assets/dsh-defend-demo.gif)

## 維護狀態

維持相容性維護（v0.5.6，已對齊 `DSH 0.4.1-alpha.1`），新功能演進移至 `dsh-security-pack`。

## 快速開始

1. 執行 `dsh plugin --profile web add dsh-defend` 安裝外掛。
2. 重啟 profile，在安全目錄送出佔位密鑰（如 `sk-test-1234567890`）驗證攔截。
3. 執行 `/defend` 或 `/defend doctor` 檢視規則包狀態與脫敏審計。

## 安裝與卸載

```sh
dsh plugin --profile web add dsh-defend
dsh plugin --profile web remove dsh-defend
```

## 設定

| 鍵 | 預設值 | 含義 |
| --- | --- | --- |
| `enabled` | `true` | 兩層防線總開關 |
| `action` | `deny` | 危險刪除門禁動作（`deny` / `ask`） |
| `toolNames` | `['bash','pwsh','persistent-bash','terminal-bash']` | 門禁審查命令參數的工具名稱 |
| `detection.enabled` | `true` | 檢測層開關 |
| `detection.maxScanChars` | `160000` | 單次掃描字元上限，超長尾部採最嚴動作 |
| `detection.normalizeUnicode` | `true` | NFKC + 零寬字元清理 + 形近字元折疊 |
| `detection.secretMinEntropy` | `3.0` | 密鑰最小 Shannon 熵閾值（`0` 關閉） |
| `detection.injectionAction` | `ask` | 注入類裁決（`allow` / `ask` / `block`） |
| `detection.jailbreakAction` | `ask` | 越獄類裁決（`allow` / `ask` / `block`） |
| `detection.secretAction` | `ask` | 密鑰類裁決（`allow` / `ask` / `block`） |
| `detection.secretBlockCritical` | `true` | critical 密鑰一律 `block` |
| `detection.scanContexts` | `true` | 掃描 system prompt 與工具描述 |
| `detection.contextAction` | `allow` | 上下文命中動作（`allow` / `ask` / `block`） |
| `detection.scanModelOutput` | `true` | 審計已提交的模型輸出（僅審計） |
| `detection.ruleActions` | `{}` | 依規則 ID 覆寫預設動作 |
| `detection.audit` | `true` | 寫入 `plugin:dsh-defend/detection` 審計記錄 |
| `detection.allowUnmarkedAudit` | `false` | 舊宿主無蓋章 API 時的相容回退 |
| `detection.maxReportEntries` | `200` | 記憶體環形緩衝上限 |
| `registerCommand` | `true` | 註冊 `/defend` 命令 |
| `registerTool` | `true` | 註冊 `defend_report` 工具 |

## 工具與界面

- `defend_report`：輸出各類別命中統計與最近 20 筆脫敏記錄。
- `/defend` 與 `/defend doctor`：檢視摘要與宿主/規則包診斷。
- `ctx.defend` 與 `dsh-defend/detect`：進程內掃描服務與獨立子路徑匯出。

## 權限與資料

僅聲明 `session:append`、`session:read`、`tools:observe`、`network:none`；無網路外連、不寫磁碟、不記錄原始密鑰。

## 安全邊界

- 僅負責檢測與 seam 裁決，不取代官方 sandbox。
- 審批缺失時失敗關閉；`tools.guard` 確保 `block` 規則單調執行。
- 有界掃描（`detection.maxScanChars`），未覆蓋尾部不靜默放行。

## 已知限制

- 確定性規則無法替代針對新型混淆攻擊的語意審查。
- 模型輸出採提交後僅審計（`enforced: false`），不中斷串流。

## 開發

```sh
pnpm install
pnpm run check
```

## 與其他 DSH 外掛的互操作

可透過 `ctx.defend` 與會話審計事件與 `dsh-mask`、`dsh-security-pack` 協作。

## 主題標籤

`dsh`、`dsh-plugin`、`deepseek-harness`、`prompt-injection`、`jailbreak`、`secret-scanning`、`llm-security`。

## 貢獻者

由 PerryLink 與社群貢獻者維護。

## PerryLink DSH 外掛家族

屬於 PerryLink Apache-2.0 DSH 外掛生態，詳見 `docs/compatibility.md` 與 `CHANGELOG.md`。

## 許可證

基於 [Apache-2.0](LICENSE) 授權條款開源。
