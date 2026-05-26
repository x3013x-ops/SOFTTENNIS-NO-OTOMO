# ステップ5：広告（AdSense）・課金（Stripe）セットアップ

## Google AdSense（画面下部固定バナー / アンカー）

### 1. AdSense で準備

1. [Google AdSense](https://www.google.com/adsense/) でサイトを登録・審査
2. **自動広告** で「アンカー広告」を有効化（画面下部に固定される形式）
3. （任意）**広告ユニット** で横長バナーを作成し、スロット ID を控える

### 2. 環境変数（Vercel / `.env.local`）

```env
NEXT_PUBLIC_ADSENSE_CLIENT_ID=ca-pub-xxxxxxxxxxxxxxxx
# 任意: 自前の固定枠に表示するユニット
NEXT_PUBLIC_ADSENSE_SLOT_BOTTOM=1234567890
```

| 変数 | 説明 |
|------|------|
| `NEXT_PUBLIC_ADSENSE_CLIENT_ID` | 必須。`ca-pub-` で始まる発行者 ID |
| `NEXT_PUBLIC_ADSENSE_SLOT_BOTTOM` | 任意。未設定時は自動広告のアンカーのみ |
| `NEXT_PUBLIC_ADSENSE_DEBUG=true` | 開発環境でもスクリプトを読み込む |

### 3. 実装の仕組み

- `app/layout.tsx` … `AdSenseScript`（`next/script` で安全に 1 回だけ読み込み）
- `AppShell` 最下部 … `AdSenseAnchorBar`（ナビの下・常に固定）
- 本番（`NODE_ENV=production`）でのみ読み込み（デバッグ時は `ADSENSE_DEBUG`）

### 4. ads.txt

AdSense 管理画面の指示に従い、サイトルートに `ads.txt` を配置してください。  
Next.js では `public/ads.txt` に置くと `https://your-domain/ads.txt` で配信されます。

---

## Stripe Checkout（有料プラン）

### 1. Stripe で準備

1. [Stripe Dashboard](https://dashboard.stripe.com/) で商品（Product）と価格（Price）を作成
2. iOS 版に合わせた 3 プラン:
   - **Pro 買い切り**（一回払い `payment`）
   - **Premium 月額**（サブスク `subscription`）
   - **Premium 年額**（サブスク `subscription`）
3. 各 Price ID（`price_xxx`）を控える

### 2. 環境変数

```env
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
STRIPE_SECRET_KEY=sk_live_...   # または sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_PRO_LIFETIME=price_...
STRIPE_PRICE_PREMIUM_MONTHLY=price_...
STRIPE_PRICE_PREMIUM_YEARLY=price_...
```

**重要:** `STRIPE_SECRET_KEY` と `STRIPE_WEBHOOK_SECRET` は **サーバー専用**。  
`NEXT_PUBLIC_` を付けないでください。

### 3. ユーザーの流れ

1. **設定** → **有料プラン（Stripe）** →「〇〇を申し込む」
2. Stripe Checkout ページへ遷移（カード入力は Stripe 上のみ）
3. 成功後 `/settings?stripe_session_id=cs_...` に戻る
4. サーバーで支払い確認 → ブラウザにプラン保存 → Premium 解放

### 4. API ルート

| パス | 用途 |
|------|------|
| `POST /api/stripe/checkout` | Checkout Session 作成 → `{ url }` |
| `POST /api/stripe/verify-session` | 戻り URL の session 検証 |
| `POST /api/stripe/webhook` | 本番運用・解約検知用（要 Webhook 設定） |

### 5. Webhook（Vercel）

1. Stripe Dashboard → Developers → Webhooks → Add endpoint  
   URL: `https://your-app.vercel.app/api/stripe/webhook`
2. イベント例: `checkout.session.completed`, `customer.subscription.deleted`
3. 署名シークレットを `STRIPE_WEBHOOK_SECRET` に設定

現状は課金状態を **端末の localStorage** に保存するため、解約の即時反映には将来 DB 連携が必要です。

### 6. テスト

- Stripe CLI: `stripe listen --forward-to localhost:3000/api/stripe/webhook`
- テストカード: `4242 4242 4242 4242`

---

## プラン優先順位

1. **合言葉**（ベータ招待）
2. **Stripe 購入**
3. **Free**

Premium 機能（分析・大会記録）は `premium` プランのみ。Pro 買い切りは iOS 版と同様、分析には Premium が必要です。

---

## ローカル開発

```bash
cp web/.env.example web/.env.local
# 値を填入して
cd web && npm install && npm run dev
```

AdSense は localhost では表示されないことがあります。`NEXT_PUBLIC_ADSENSE_DEBUG=true` でスクリプト読み込みのみ確認できます。
