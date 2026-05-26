# ソフトテニスのお供（Web）

Xcode / SwiftUI 版「ソフトテニスのお供」の Web 移植版です。iPhone・Android のブラウザおよびホーム画面追加（PWA）で利用できます。

## 開発の始め方

```bash
cd web
npm install
npm run dev
```

[http://localhost:3000](http://localhost:3000) を開くと `/score` に遷移します。

## GitHub + Vercel で公開

リポジトリ直下の **[DEPLOY.md](../DEPLOY.md)** に手順をまとめています。

要点だけ:

1. このリポジトリを GitHub に push
2. [Vercel](https://vercel.com) でリポジトリを Import
3. **Root Directory を `web` に設定**して Deploy

無料枠で `https://*.vercel.app` の URL が発行され、`main` への push で自動更新されます。

## 主な機能（iOS 版から移植）

| 機能 | パス | 説明 |
|------|------|------|
| ゲーム記録 | `/score` → `/score/setup` → `/score/record` | 試合設定・スコア・ショット記録・コート軌道 |
| レポート | `/score/reports` | 保存試合の一覧・詳細・メモ |
| データ分析 | `/analysis` | 得点率・ショット内訳・インサイト |
| 設定 | `/settings` | データエクスポート・削除・PWA の案内 |

データはブラウザの **localStorage**（キー `softtennis_no_otomo_match_history_v1`）に保存されます。iOS 版と同じキー名なので、将来の JSON インポートにも対応しやすい構成です。

## スマホでの使い方

1. Safari（iPhone）または Chrome（Android）でサイトを開く
2. **iPhone**: 共有 →「ホーム画面に追加」
3. **Android**: メニュー →「アプリをインストール」または「ホーム画面に追加」

## 技術スタック

- Next.js 15（App Router）
- React 19
- TypeScript
- Tailwind CSS 4

## iOS 版との差分（現時点）

- **合言葉**で Premium 解放（[docs/PASSPHRASE.md](docs/PASSPHRASE.md)）
- **Stripe Checkout**・**AdSense** の土台（[docs/MONETIZATION.md](docs/MONETIZATION.md)）
- コート描画は Canvas + `requestAnimationFrame` で最適化済み
- 日付は ISO 8601 文字列で保存（iOS の `Date` エンコードとは異なる場合あり）

## 主な画面

| パス | 内容 |
|------|------|
| `/score` | メインメニュー |
| `/score/setup` → `/score/record` | 試合設定・記録（ベンチアドバイス付き） |
| `/score/reports` | レポート一覧（直近5 / 条件指定） |
| `/score/reports/[id]` | レポート詳細（セクション1〜7） |
| `/score/tournament` | 大会記録（写真・年間サマリー） |
| `/analysis` | 期間/相手分析・サマリー/詳細・ヒートマップ |
| `/settings` | データ管理 |
