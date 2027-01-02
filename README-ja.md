> **ステータス注記（2026-12-29）**：中核防御機能は `dsh-security-pack` へ統合予定です（`dsh-security-pack -> dsh-mask` の順序を維持）。本リポジトリは `DSH 0.4.1-alpha.1` および既定 PTC `run_code` に対応した互換保守を継続しますが、新規導入は `dsh-security-pack` を推奨します。

# dsh-defend

**DeepSeek Harness 向けのプロンプトインジェクション・ジェイルブレイク・シークレット漏洩防御。**

*既知はルールで裁定し、残りはガードで防ぎ、すべてを監査記録へ。*

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · **日本語** · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-defend
```

## 概要

`dsh-defend` は DeepSeek Harness 向けの決定論的セキュリティスキャナープラグインです。実行権限は公式サンドボックスに残しつつ、モデル到達前の注入・越獄・秘密鍵漏洩を検出し、危険な再帰削除に対する fail-closed ガードを追加します。

![dsh-defend 検出パイプライン](docs/assets/dsh-defend-flow-v5-light.svg)

## プロジェクト支援

Apache-2.0 の PerryLink DSH プラグイン群の一員です。役立った場合はリポジトリへのスターをご検討ください。

## ベンチマーク

![dsh-defend レッドチームベンチマーク](docs/assets/dsh-defend-evidence.png)

105 サンプル（陽性 75 / 陰性 30）· 全カテゴリ F1 1.000（詳細は `benchmark/RESULTS.md`）。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`dsh-v0.4.1-alpha.1` および既定 PTC `run_code` 検証済み）。
- **Node.js**：`^24.22.3 || >=26.13.1`。
- **プラットフォーム**：全環境（純ホスト、ネイティブ依存ゼロ、`network:none`）。

## 主な機能

1. **危険削除ガード**：ワークスペース外の相対パス・保護ディレクトリ・非ローカル SSH への再帰削除を `tools/pre-execute` と `tools.guard` で拒否。
2. **72 ルール決定論スキャナー**：インジェクション 25 件、ジェイルブレイク 25 件（純 TS Aho-Corasick）、シークレット 22 件を NFKC 正規化・ゼロ幅文字除去・ホモグリフ折りたたみ付きで走査。

![dsh-defend デモ](docs/assets/dsh-defend-demo.gif)

## 保守状況

互換保守モード（v0.5.6、`DSH 0.4.1-alpha.1` 対応）。新機能は `dsh-security-pack` で提供されます。

## クイックスタート

1. `dsh plugin --profile web add dsh-defend` で導入します。
2. プロファイル再起動後、安全なセッションでダミー鍵（`sk-test-1234567890` 等）を送信してブロックを確認します。
3. `/defend` または `/defend doctor` で状態と脱敏済み監査ログを確認します。

## インストールとアンインストール

```sh
dsh plugin --profile web add dsh-defend
dsh plugin --profile web remove dsh-defend
```

## 設定

| キー | 既定値 | 説明 |
| --- | --- | --- |
| `enabled` | `true` | 両防御レイヤーのマスタースイッチ |
| `action` | `deny` | 危険削除ガードの動作（`deny` / `ask`） |
| `toolNames` | `['bash','pwsh','persistent-bash','terminal-bash']` | 削除ガードが監視するシェルツール名 |
| `detection.enabled` | `true` | 検出レイヤーの有効化 |
| `detection.maxScanChars` | `160000` | 1 回の最大走査文字数（超過末尾は最厳格ポリシーを適用） |
| `detection.normalizeUnicode` | `true` | NFKC 正規化・ゼロ幅除去・ホモグリフ折りたたみ |
| `detection.secretMinEntropy` | `3.0` | シークレット検出の最小シャノンエントロピー（`0` で無効） |
| `detection.injectionAction` | `ask` | インジェクション検出時の動作（`allow` / `ask` / `block`） |
| `detection.jailbreakAction` | `ask` | ジェイルブレイク検出時の動作（`allow` / `ask` / `block`） |
| `detection.secretAction` | `ask` | シークレット検出時の動作（`allow` / `ask` / `block`） |
| `detection.secretBlockCritical` | `true` | critical シークレットを常に `block` |
| `detection.scanContexts` | `true` | system prompt とツール説明の走査 |
| `detection.contextAction` | `allow` | コンテキスト検出時の動作（`allow` / `ask` / `block`） |
| `detection.scanModelOutput` | `true` | 確定済みモデル出力の監査専用スキャン |
| `detection.ruleActions` | `{}` | ルール ID 単位の動作上書き |
| `detection.audit` | `true` | `plugin:dsh-defend/detection` 監査記録を出力 |
| `detection.allowUnmarkedAudit` | `false` | 0.2.3 未満の旧ホスト向けフォールバック |
| `detection.maxReportEntries` | `200` | メモリ内リングバッファ上限 |
| `registerCommand` | `true` | `/defend` コマンド登録 |
| `registerTool` | `true` | `defend_report` ツール登録 |

## ツールとインターフェース

- `defend_report`：カテゴリ別集計と直近 20 件の脱敏履歴を返却。
- `/defend`・`/defend doctor`：サマリー表示およびルールパック／ホスト診断。
- `ctx.defend`・`dsh-defend/detect`：プロセス内サービスおよび単独サブパスエクスポート。

## 権限とデータ

`session:append`・`session:read`・`tools:observe`・`network:none` のみ宣言。ディスク書き込み・外部通信・生シークレット記録は一切行いません。

## セキュリティ境界

- 検出層であり実行権威ではない（公式サンドボックス・承認が優先）。
- 承認応答不在時は fail-closed。`tools.guard` が `block` のバイパスを防止。
- `detection.maxScanChars` による有界処理と超過末尾の安全側判定。

## 既知の制限

- 決定論的ルールは未知の難読化攻撃に対する意味的レビューを代替しません。
- モデル出力監査は確定後のみ（`enforced: false`）で途中遮断は行いません。

## 開発

```sh
pnpm install
pnpm run check
```

## 他プラグインとの相互運用

`ctx.defend` とセッション監査レコードを通じて `dsh-mask` や `dsh-security-pack` と連携します。

## トピック

`dsh`, `dsh-plugin`, `deepseek-harness`, `prompt-injection`, `jailbreak`, `secret-scanning`, `llm-security`.

## コントリビューター

PerryLink およびコミュニティコントリビューターにより保守されています。

## PerryLink DSH プラグインファミリー

PerryLink Apache-2.0 DSH プラグインエコシステムの一員です。詳細は `docs/compatibility.md` と `CHANGELOG.md` を参照してください。

## ライセンス

[Apache-2.0](LICENSE) ライセンスで公開されています。
