# 合言葉（ベータ招待）の運用

ステップ4「特定の人に無料で使ってもらう裏口」の仕様です。

## 使い方（招待される側）

1. アプリを開く
2. **設定** タブ → **合言葉で解放**
3. 招待された合言葉を入力 → **送信**
4. 「Premium プランを解放しました」と表示されれば、**データ分析**・**大会記録** が使えます

ロックされたメニューをタップすると、設定画面の合言葉入力へ誘導されます。

## 合言葉一覧（管理者が共有）

| 用途 | 合言葉 |
|------|--------|
| 一般ベータ招待 | `おともだち` |
| 英字版招待 | `friends` |
| コーチ・関係者向け | `sekainoyamachan` |

いずれも **Premium**（データ分析・大会記録）を解放します。

> リポジトリには SHA-256 ハッシュのみ保存されています。旧合言葉（`SOFTTENNIS-OTOMO-BETA` / `otomo-coach-pro` など）は無効です。

## 新しい合言葉を追加する

1. ターミナルでハッシュを生成:

```bash
node -e "const c=require('crypto');const p='あなたの新しい合言葉';console.log(c.createHash('sha256').update(p.normalize('NFKC').trim(),'utf8').digest('hex'))"
```

2. `web/lib/passphrase.ts` の `PASSPHRASE_ENTRIES` に追記:

```typescript
{
  id: "unique-id",
  hash: "生成されたハッシュ",
  plan: "premium",
  description: "〇〇チーム用",
},
```

3. 再デプロイ（Vercel は `main` push で自動）

### Vercel だけで追加（コード変更なし）

環境変数 `NEXT_PUBLIC_PASSPHRASE_HASHES_PREMIUM` に SHA-256 ハッシュをカンマ区切りで設定すると、すべて **Premium** として有効になります。

## セキュリティについて

- 合言葉はクライアント側で検証するため、**完全な秘匿はできません**（ベータ招待・限定公開向け）
- 本番の広範な公開には Stripe 課金（ステップ5）を推奨
- 平文の合言葉を GitHub にコミットしないでください

## 保存場所

- `localStorage` キー: `softtennis_web_passphrase_unlock_v1`
- 端末・ブラウザごとに保存（別端末では再入力が必要）
