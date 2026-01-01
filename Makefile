.PHONY: help install dev build start lint clean test check-env setup-env setup-mongodb setup-indexes deploy-vercel

# デフォルトのターゲット
.DEFAULT_GOAL := help

# 色付き出力用
CYAN := \033[0;36m
GREEN := \033[0;32m
YELLOW := \033[0;33m
RED := \033[0;31m
NC := \033[0m # No Color

##@ ヘルプ

help: ## このヘルプメッセージを表示
	@echo "$(CYAN)AI チャットボット - Makefile コマンド一覧$(NC)"
	@echo ""
	@awk 'BEGIN {FS = ":.*##"; printf "使用方法:\n  make $(CYAN)<target>$(NC)\n"} /^[a-zA-Z_-]+:.*?##/ { printf "  $(CYAN)%-15s$(NC) %s\n", $$1, $$2 } /^##@/ { printf "\n$(YELLOW)%s$(NC)\n", substr($$0, 5) } ' $(MAKEFILE_LIST)

##@ 初期セットアップ

install: ## 依存パッケージをインストール
	@echo "$(GREEN)📦 依存パッケージをインストール中...$(NC)"
	npm install
	@echo "$(GREEN)✓ インストール完了$(NC)"

setup: install check-env ## 初期セットアップを実行（install + 環境変数確認）
	@echo "$(GREEN)✓ 初期セットアップ完了$(NC)"
	@echo "$(YELLOW)次のステップ:$(NC)"
	@echo "  1. .env.local を編集して MongoDB URI と API キーを設定"
	@echo "  2. make dev で開発サーバーを起動"

check-env: ## 環境変数が設定されているか確認
	@echo "$(CYAN)🔍 環境変数を確認中...$(NC)"
	@if [ ! -f .env.local ]; then \
		echo "$(RED)❌ .env.local が見つかりません$(NC)"; \
		echo "$(YELLOW).env.example をコピーして .env.local を作成してください:$(NC)"; \
		echo "  cp .env.example .env.local"; \
		echo "$(YELLOW)または、対話形式で設定:$(NC)"; \
		echo "  make setup-env"; \
		exit 1; \
	fi
	@if grep -q "your_anthropic_api_key_here" .env.local 2>/dev/null; then \
		echo "$(YELLOW)⚠️  .env.local に実際のAPIキーを設定してください$(NC)"; \
	else \
		echo "$(GREEN)✓ .env.local が設定されています$(NC)"; \
	fi

setup-env: ## 対話形式で環境変数を設定
	@echo "$(CYAN)🔧 環境変数設定ウィザードを起動します...$(NC)"
	@./setup-env.sh

##@ 開発

dev: check-env ## 開発サーバーを起動
	@echo "$(GREEN)🚀 開発サーバーを起動中...$(NC)"
	npm run dev

build: ## 本番用にビルド
	@echo "$(GREEN)🔨 ビルド中...$(NC)"
	npm run build
	@echo "$(GREEN)✓ ビルド完了$(NC)"

start: build ## 本番環境でサーバーを起動（ビルド後）
	@echo "$(GREEN)▶️  本番サーバーを起動中...$(NC)"
	npm run start

lint: ## コードをリント
	@echo "$(CYAN)🔍 リント中...$(NC)"
	npm run lint

lint-fix: ## コードをリントして自動修正
	@echo "$(CYAN)🔧 リントして自動修正中...$(NC)"
	npm run lint -- --fix

##@ テスト・検証

test: lint ## リントを実行（テストの代わり）
	@echo "$(GREEN)✓ リント完了$(NC)"

check: check-env lint ## 環境とコードの整合性をチェック
	@echo "$(GREEN)✓ チェック完了$(NC)"

##@ データベース

setup-mongodb: ## MongoDB Atlas セットアップガイドを表示
	@echo "$(CYAN)MongoDB Atlas セットアップ手順:$(NC)"
	@echo ""
	@echo "1. https://www.mongodb.com/cloud/atlas にアクセス"
	@echo "2. アカウントを作成（無料）"
	@echo "3. 無料クラスター（M0）を作成"
	@echo "4. Database Access でユーザーを作成"
	@echo "5. Network Access で 0.0.0.0/0 を許可"
	@echo "6. Connect > Drivers で接続文字列を取得"
	@echo "7. .env.local の MONGODB_URI に接続文字列を設定"
	@echo ""
	@echo "詳細は README.md を参照してください"

setup-indexes: check-env ## MongoDBインデックスをセットアップ
	@echo "$(CYAN)📊 MongoDBインデックスをセットアップ中...$(NC)"
	npm run setup:mongodb
	@echo "$(GREEN)✓ インデックスのセットアップ完了$(NC)"

##@ デプロイ

deploy-vercel: build ## Vercel にデプロイ（事前にビルド）
	@echo "$(GREEN)🚀 Vercel にデプロイ中...$(NC)"
	@if ! command -v vercel &> /dev/null; then \
		echo "$(RED)❌ Vercel CLI がインストールされていません$(NC)"; \
		echo "$(YELLOW)インストールコマンド:$(NC)"; \
		echo "  npm install -g vercel"; \
		exit 1; \
	fi
	vercel --prod

deploy-setup: ## Vercel CLI をインストール
	@echo "$(CYAN)📦 Vercel CLI をインストール中...$(NC)"
	npm install -g vercel
	@echo "$(GREEN)✓ Vercel CLI インストール完了$(NC)"
	@echo "$(YELLOW)次のコマンドでデプロイできます:$(NC)"
	@echo "  make deploy-vercel"

##@ クリーンアップ

clean: ## ビルド成果物を削除
	@echo "$(CYAN)🧹 クリーンアップ中...$(NC)"
	rm -rf .next
	rm -rf out
	rm -rf node_modules/.cache
	@echo "$(GREEN)✓ クリーンアップ完了$(NC)"

clean-all: clean ## すべての依存パッケージとビルド成果物を削除
	@echo "$(RED)🗑️  すべてのファイルを削除中...$(NC)"
	rm -rf node_modules
	rm -rf .next
	rm -rf out
	@echo "$(GREEN)✓ 完全クリーンアップ完了$(NC)"
	@echo "$(YELLOW)再度セットアップするには: make install$(NC)"

##@ ユーティリティ

info: ## プロジェクト情報を表示
	@echo "$(CYAN)━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━$(NC)"
	@echo "$(GREEN)  AI チャットボット プロジェクト情報$(NC)"
	@echo "$(CYAN)━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━$(NC)"
	@echo ""
	@echo "$(YELLOW)プロジェクト名:$(NC) AI Chatbot"
	@echo "$(YELLOW)バージョン:$(NC) 1.0.0"
	@echo "$(YELLOW)フレームワーク:$(NC) Next.js 16+"
	@echo "$(YELLOW)データベース:$(NC) MongoDB Atlas"
	@echo "$(YELLOW)AI API:$(NC) Claude (Anthropic)"
	@echo ""
	@echo "$(CYAN)主要な依存パッケージ:$(NC)"
	@npm list --depth=0 2>/dev/null | grep -E "(next|react|hono|mongodb|anthropic)" || echo "  依存パッケージ未インストール"
	@echo ""
	@echo "$(CYAN)ローカルURL:$(NC) http://localhost:3000"
	@echo ""

open: ## ブラウザでアプリを開く
	@echo "$(GREEN)🌐 ブラウザを開いています...$(NC)"
	@if command -v open &> /dev/null; then \
		open http://localhost:3000; \
	elif command -v xdg-open &> /dev/null; then \
		xdg-open http://localhost:3000; \
	else \
		echo "$(YELLOW)ブラウザで http://localhost:3000 を開いてください$(NC)"; \
	fi

logs: ## 開発サーバーのログを表示
	@echo "$(CYAN)📋 ログを確認中...$(NC)"
	@echo "開発サーバーを起動してログを確認してください: make dev"
