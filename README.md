# AI チャットボット

シンプルで使いやすいAIチャットボットアプリケーション。Next.js、Hono、MongoDB Atlasを使用して構築されています。

## 特徴

- 🤖 AIとの自然な会話
- 💾 会話履歴の自動保存
- 🗑️ 会話の削除機能
- 📱 レスポンシブデザイン
- 🚀 高速なレスポンス
- 🔒 セキュアな環境変数管理

## 技術スタック

- **フロントエンド**: Next.js 14+ (App Router), React 18+, TypeScript, Tailwind CSS
- **サーバーサイド**: Hono (Next.js API Routes)
- **データベース**: MongoDB Atlas
- **AI API**: Claude API (Anthropic) / OpenAI API / Google Gemini API

## クイックスタート（Makefile使用）

このプロジェクトには便利なMakefileコマンドが用意されています。

### 1. ヘルプを表示

```bash
make help
```

すべての利用可能なコマンドが表示されます。

### 2. 初期セットアップ

```bash
make setup
```

依存パッケージのインストールと環境変数のチェックを実行します。

### 3. 環境変数を設定

`.env.local` ファイルを編集して、MongoDB URIとAPIキーを設定します。

### 4. 開発サーバーを起動

```bash
make dev
```

## セットアップ手順（詳細）

### 1. 依存パッケージのインストール

**Makefileを使用:**
```bash
make install
```

**npmを直接使用:**
```bash
npm install
```

### 2. 環境変数の設定

`.env.local` ファイルを作成し、以下の環境変数を設定します：

```bash
# MongoDB Atlas接続文字列
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/chatbot?retryWrites=true&w=majority

# AI API Key（いずれか1つを選択）
ANTHROPIC_API_KEY=your_anthropic_api_key_here
# OPENAI_API_KEY=your_openai_api_key_here
# GOOGLE_AI_API_KEY=your_google_ai_api_key_here

NODE_ENV=development
```

### 3. MongoDB Atlasのセットアップ

1. [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)でアカウント作成
2. 無料クラスター（M0）を作成
3. データベースユーザーを作成
4. ネットワークアクセス設定で `0.0.0.0/0` を許可
5. 接続文字列を取得して `.env.local` に設定

### 4. AI APIキーの取得

**Claude API (推奨):**
1. [Anthropic Console](https://console.anthropic.com/)でアカウント作成
2. API Keyを生成
3. `.env.local` の `ANTHROPIC_API_KEY` に設定

**OpenAI API:**
1. [OpenAI Platform](https://platform.openai.com/)でアカウント作成
2. API Keyを生成
3. `.env.local` の `OPENAI_API_KEY` に設定（`lib/ai-client.ts`も変更が必要）

**Google Gemini API:**
1. [Google AI Studio](https://ai.google.dev/)でアカウント作成
2. API Keyを生成
3. `.env.local` の `GOOGLE_AI_API_KEY` に設定（`lib/ai-client.ts`も変更が必要）

### 5. Upstash Redis のセットアップ（レート制限用）

1. [Upstash Console](https://console.upstash.com/)でアカウント作成
2. Redisデータベースを作成
3. REST APIの接続情報（URL & TOKEN）を取得
4. `.env.local` に以下を設定:
   ```bash
   UPSTASH_REDIS_REST_URL=https://your-redis-instance.upstash.io
   UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_token
   ```

詳細は [UPSTASH_SETUP.md](./UPSTASH_SETUP.md) を参照してください。

### 6. MongoDB インデックスのセットアップ

データベースのパフォーマンス最適化と自動クリーンアップのために、MongoDBインデックスを設定します。

**Makefileを使用（推奨）:**
```bash
make setup-indexes
```

**npmを直接使用:**
```bash
npm run setup:mongodb
```

このコマンドは以下のインデックスを作成します:
- `sessionId` に一意制約インデックス（高速検索用）
- `updatedAt` にインデックス（ソート用）
- `createdAt` にTTLインデックス（30日後に自動削除）

**注意:** このコマンドは初回セットアップ時に1度だけ実行してください。

## 開発

### 開発サーバーの起動

**Makefileを使用（推奨）:**
```bash
make dev
```

**npmを直接使用:**
```bash
npm run dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開きます。

自動でブラウザを開く場合:
```bash
make dev & sleep 5 && make open
```

### ビルド

**Makefileを使用:**
```bash
make build
```

**npmを直接使用:**
```bash
npm run build
```

### 本番環境の起動

**Makefileを使用:**
```bash
make start
```

**npmを直接使用:**
```bash
npm run start
```

### リント

**Makefileを使用:**
```bash
make lint
```

**npmを直接使用:**
```bash
npm run lint
```

### すべてをチェック

環境変数とコードの整合性を一度にチェック:
```bash
make check
```

## プロジェクト構造

```
chatbot/
├── app/
│   ├── api/
│   │   └── [[...route]]/
│   │       └── route.ts        # Hono APIルート
│   ├── layout.tsx              # ルートレイアウト
│   ├── page.tsx                # メインページ
│   └── globals.css             # グローバルスタイル
├── components/
│   ├── ChatMessage.tsx         # メッセージコンポーネント
│   ├── ChatInput.tsx           # 入力フォーム
│   ├── ChatHistory.tsx         # 履歴表示
│   └── DeleteButton.tsx        # 削除ボタン
├── lib/
│   ├── mongodb.ts              # MongoDB接続
│   ├── ai-client.ts            # AI APIクライアント
│   └── utils.ts                # ユーティリティ関数
├── types/
│   └── index.ts                # 型定義
├── .env.local                  # 環境変数（Git管理外）
├── .env.example                # 環境変数サンプル
└── README.md
```

## API エンドポイント

### POST /api/chat
チャットメッセージを送信し、AI応答を取得

**リクエスト:**
```json
{
  "sessionId": "uuid-string",
  "message": "ユーザーのメッセージ"
}
```

**レスポンス:**
```json
{
  "success": true,
  "data": {
    "sessionId": "uuid-string",
    "aiMessage": {
      "id": "message-id",
      "role": "assistant",
      "content": "AIの応答",
      "timestamp": "2025-01-01T00:00:00.000Z"
    }
  }
}
```

### GET /api/chat/history?sessionId=xxx
会話履歴を取得

### DELETE /api/chat?sessionId=xxx
会話セッションを削除

## デプロイ

### Vercelへのデプロイ

#### CLIを使用したデプロイ

1. Vercel CLIをインストール:
```bash
make deploy-setup
```

2. デプロイを実行:
```bash
make deploy-vercel
```

#### GUIを使用したデプロイ

1. [Vercel](https://vercel.com/)でアカウント作成
2. GitHubリポジトリと連携
3. プロジェクトをインポート
4. 環境変数を設定
5. デプロイ

### 環境変数の設定（Vercel）

Vercelのプロジェクト設定で以下を追加：
- `MONGODB_URI`
- `ANTHROPIC_API_KEY` (または他のAI API Key)
- `NODE_ENV=production`

## Makefileコマンド一覧

| コマンド | 説明 |
|---------|------|
| `make help` | すべてのコマンドを表示 |
| `make install` | 依存パッケージをインストール |
| `make setup` | 初期セットアップ（install + 環境変数確認） |
| `make dev` | 開発サーバーを起動 |
| `make build` | 本番用にビルド |
| `make start` | 本番サーバーを起動 |
| `make lint` | コードをリント |
| `make lint-fix` | コードをリントして自動修正 |
| `make check` | 環境とコードの整合性をチェック |
| `make check-env` | 環境変数が設定されているか確認 |
| `make setup-mongodb` | MongoDB Atlasセットアップガイドを表示 |
| `make deploy-setup` | Vercel CLIをインストール |
| `make deploy-vercel` | Vercelにデプロイ |
| `make clean` | ビルド成果物を削除 |
| `make clean-all` | すべての依存パッケージとビルド成果物を削除 |
| `make info` | プロジェクト情報を表示 |
| `make open` | ブラウザでアプリを開く |

## トラブルシューティング

### MongoDBに接続できない
- 接続文字列が正しいか確認
- ネットワークアクセス設定で `0.0.0.0/0` が許可されているか確認
- データベースユーザーのパスワードが正しいか確認

### AI APIが動作しない
- API Keyが正しく設定されているか確認
- API使用制限に達していないか確認
- `lib/ai-client.ts` で正しいAI APIクライアントを使用しているか確認

### ビルドエラー
- `node_modules` を削除して `npm install` を再実行
- TypeScriptエラーがないか確認
- 環境変数が正しく設定されているか確認

## ライセンス

MIT License

## 開発者

このプロジェクトは、AI チャットボット仕様書に基づいて開発されました。
