#!/bin/bash

# 環境変数設定補助スクリプト
# このスクリプトを実行すると、対話形式で環境変数を設定できます

set -e

echo "======================================"
echo "  環境変数設定ウィザード"
echo "======================================"
echo ""

# .env.localファイルのパス
ENV_FILE=".env.local"

# 既存のファイルがある場合は確認
if [ -f "$ENV_FILE" ]; then
    echo "⚠️  .env.local ファイルが既に存在します。"
    read -p "上書きしますか？ (y/n): " overwrite
    if [ "$overwrite" != "y" ]; then
        echo "中断しました。"
        exit 0
    fi
fi

echo ""
echo "📋 これから4つの環境変数を設定します。"
echo "   各サービスからAPIキーや接続情報を取得してください。"
echo ""

# MongoDB URI
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "1️⃣  MongoDB Atlas 接続文字列"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "MongoDB Atlasから接続文字列を取得してください。"
echo "URL: https://www.mongodb.com/cloud/atlas"
echo ""
echo "例: mongodb+srv://user:password@cluster.mongodb.net/chatbot?retryWrites=true&w=majority"
echo ""
read -p "MONGODB_URI を入力してください: " MONGODB_URI

# Anthropic API Key
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "2️⃣  Anthropic (Claude) APIキー"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Anthropic ConsoleからAPIキーを取得してください。"
echo "URL: https://console.anthropic.com/"
echo ""
echo "例: sk-ant-api03-xxxxxxxxxxxxx"
echo ""
read -p "ANTHROPIC_API_KEY を入力してください: " ANTHROPIC_API_KEY

# Upstash Redis URL
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "3️⃣  Upstash Redis REST URL"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Upstash ConsoleからREST URLを取得してください。"
echo "URL: https://console.upstash.com/"
echo ""
echo "例: https://xxxxxxxx.upstash.io"
echo ""
read -p "UPSTASH_REDIS_REST_URL を入力してください: " UPSTASH_REDIS_REST_URL

# Upstash Redis Token
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "4️⃣  Upstash Redis REST Token"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Upstash ConsoleからREST Tokenを取得してください。"
echo ""
echo "例: Axxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
echo ""
read -p "UPSTASH_REDIS_REST_TOKEN を入力してください: " UPSTASH_REDIS_REST_TOKEN

# .env.localファイルを作成
echo ""
echo "📝 .env.local ファイルを作成中..."
cat > "$ENV_FILE" << EOF
# MongoDB Atlas接続文字列
MONGODB_URI=${MONGODB_URI}

# Anthropic API Key
ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}

# Upstash Redis (Rate Limiting)
UPSTASH_REDIS_REST_URL=${UPSTASH_REDIS_REST_URL}
UPSTASH_REDIS_REST_TOKEN=${UPSTASH_REDIS_REST_TOKEN}

# 環境
NODE_ENV=development
EOF

echo ""
echo "✅ .env.local ファイルが作成されました！"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📋 設定内容の確認"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "MONGODB_URI: ${MONGODB_URI:0:30}... (${#MONGODB_URI}文字)"
echo "ANTHROPIC_API_KEY: ${ANTHROPIC_API_KEY:0:20}... (${#ANTHROPIC_API_KEY}文字)"
echo "UPSTASH_REDIS_REST_URL: ${UPSTASH_REDIS_REST_URL}"
echo "UPSTASH_REDIS_REST_TOKEN: ${UPSTASH_REDIS_REST_TOKEN:0:20}... (${#UPSTASH_REDIS_REST_TOKEN}文字)"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🎉 設定完了！"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "次のステップ:"
echo "1. MongoDBインデックスをセットアップ: make setup-indexes"
echo "2. 開発サーバーを起動: make dev"
echo ""
