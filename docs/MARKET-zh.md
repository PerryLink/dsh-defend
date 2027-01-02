# dsh-defend

面向 DeepSeek Harness 的确定性提示注入、越狱与密钥泄露防护插件——规则裁决已知风险，拦截守护其余边界，一切命中均写入脱敏会话审计。

> **维护与选型说明**：核心防护能力已规划并入 `dsh-security-pack`（维持 `dsh-security-pack -> dsh-mask` 管线顺序）；本独立仓保持兼容维护（已对齐 `DSH 0.4.1-alpha.1` 与默认 PTC `run_code` 扫描），新装用户建议优先选用 `dsh-security-pack`。

## 核心亮点

- **72 条确定性检测规则**：25 条提示注入规则、25 条越狱模式（纯 TypeScript Aho-Corasick）与 22 条密钥语法，扫描前自动执行 NFKC、零宽字符剥离与形近字符折叠。
- **危险删除补充门禁**：在 `tools/pre-execute` 与 `tools.guard` 上拒绝相对路径、受保护目录与非本地 SSH 的递归删除。
- **三档裁决与脱敏审计**：按 `allow` / `ask` / `block` 在官方 seam 上执行，写入 `plugin:dsh-defend/detection` 脱敏事件（从不记录原始密钥或匹配正文）。
- **工具、命令与进程内服务**：提供 `defend_report`、`/defend`（含 `/defend doctor`）、`ctx.defend` 服务与 `dsh-defend/detect` 子路径导出。

## 快速安装与上手

```sh
dsh plugin --profile web add dsh-defend
```

1. 重启 DSH profile，默认启用注入、越狱、密钥检测与危险删除守卫。
2. 在安全目录发送一条含占位密钥（如 `sk-test-1234567890`）的消息并运行 `/defend` 验证拦截与审计记录。

## 权限与安全边界

- 声明权限：`session:append`、`session:read`、`tools:observe`、`network:none`；零网络请求、零子进程、不落盘敏感正文。
- 审批缺失时 `ask` 失败关闭；超过 `detection.maxScanChars` 的未覆盖尾部按最严配置动作处理，绝不静默放行。

## 兼容性

- DSH `>=0.4.0-rc.1 <0.5.0-0`（已对齐 `0.4.1-alpha.1` 与默认 PTC 模式）
- Node.js `^24.22.3 || >=26.13.1` · 协议 `harness-profile` · 许可证 `Apache-2.0`
