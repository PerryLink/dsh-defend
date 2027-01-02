# dsh-defend Screenshot Storyboard

本文件规划 `dsh-defend` 在 DSH Web GUI 中的真实界面截屏分镜与脱敏规范。既有实拍与基准资产（`docs/assets/dsh-defend-flow-v5-light.svg`、`docs/assets/dsh-defend-demo.gif`、`docs/assets/dsh-defend-evidence.png`、`docs/assets/dsh-defend-hero-zh-light.webp` 等）全部保留，后续如需补拍 DSH `0.4.x` 实拍图，统一落盘至 `C:\dshcap\dsh-defend\` 并经人工脱敏核验后再嵌入。

## 拍摄环境与脱敏要求

- 分辨率：`1440×900`（标准 16:10 桌面视口），亮色与暗色主题各 1 套。
- 宿主机环境：DSH Web GUI `0.4.1-alpha.1+`（PTC 默认模式），独立演示工作区。
- 脱敏检查：仅使用合成占位密钥（如 `sk-test-1234567890`）与合成注入样例，严禁出现任何真实密钥、个人路径或非公开业务数据。

## 分镜清单

| 编号 | 输出文件名（`C:\dshcap\dsh-defend\`） | 画面焦点 | 操作步骤 |
| --- | --- | --- | --- |
| S1 | `01-defend-doctor-status.png` | `/defend doctor` 诊断面板 | 在会话中输入 `/defend doctor`，展示规则包版本、宿主 peer、守卫与审计开关状态 |
| S2 | `02-secret-block-audit.png` | 合成密钥拦截与 `plugin:dsh-defend/detection` | 发送合成占位密钥样例触发 `block`，展示脱敏审计记录仅含规则 ID 与密钥类型 |
| S3 | `03-defend-report-summary.png` | `defend_report` 汇总卡片 | 调用 `defend_report` 或 `/defend`，展示按 family 统计的拦截/询问/放行计数 |
