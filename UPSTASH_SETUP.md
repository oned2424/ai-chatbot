# Upstash Redis セットアップガイド

レート制限機能を有効にするために、Upstash Redisのセットアップが必要です。

## セットアップ手順

### 1. Upstashアカウント作成

1. [Upstash Console](https://console.upstash.com/)にアクセス
2. GitHubまたはメールでアカウントを作成（無料）

### 2. Redisデータベース作成

1. Upstash Consoleにログイン
2. 「Create Database」をクリック
3. 以下の設定でデータベースを作成:
   - **Name**: `chatbot-ratelimit` (任意の名前)
   - **Type**: `Regional` (推奨) または `Global`
   - **Region**: 最も近いリージョンを選択（例: `ap-northeast-1` for Tokyo）
   - **Eviction**: `No Eviction` (推奨)

### 3. 接続情報の取得

1. 作成したデータベースをクリック
2. 「REST API」セクションで以下の情報を確認:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`

### 4. 環境変数の設定

`.env.local` ファイルに以下を追加:

```bash
UPSTASH_REDIS_REST_URL=https://your-redis-instance.upstash.io
UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_token
```

### 5. Vercelへのデプロイ時の設定

Vercelプロジェクトの環境変数に以下を追加:
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`

## レート制限の設定

現在の設定（`lib/ratelimit.ts`）:
- **制限**: 1分間に10リクエスト
- **識別子**: セッションID > IPアドレス > 'anonymous'
- **アルゴリズム**: Sliding Window

## カスタマイズ

レート制限を変更する場合は、`lib/ratelimit.ts` を編集:

```typescript
// 例: 1時間に100リクエストに変更
export const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(100, '1 h'),
  analytics: true,
});
```

## 料金

- **無料プラン**: 10,000リクエスト/日まで無料
- 詳細: [Upstash Pricing](https://upstash.com/pricing)

## トラブルシューティング

### エラー: "UPSTASH_REDIS_REST_URL is not defined"

`.env.local` ファイルに環境変数が設定されているか確認してください。

### レート制限が動作しない

1. Upstash Redisデータベースが作成されているか確認
2. 環境変数が正しく設定されているか確認
3. 開発サーバーを再起動

## 参考リンク

- [Upstash Redis Documentation](https://docs.upstash.com/redis)
- [Upstash Ratelimit Documentation](https://github.com/upstash/ratelimit)
