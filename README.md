# TodoApp — Next.js + Turso

React Native アプリをWebに移植したタスク管理アプリです。  
**Next.js 14 (App Router) + TypeScript + Tailwind CSS + Turso (libSQL)**

---

## 機能

- ✅ タスクの追加・編集・削除・完了
- 🎯 ステージタスク（複数ステージを順番に完了）
- 🔁 繰り返しタスク（毎日・毎週）
- 📋 テンプレートからタスク生成
- 🏷 カテゴリ・期限・メモ
- 📱 モバイルファースト（最大幅600px）

---

## セットアップ

### 1. リポジトリのクローン & 依存パッケージインストール

```bash
git clone <your-repo>
cd todoapp
npm install
```

### 2. Turso のセットアップ

```bash
# Turso CLI のインストール（macOS）
brew install tursodatabase/tap/turso

# または curl
curl -sSfL https://get.tur.so/install.sh | bash

# ログイン
turso auth login

# DBを作成
turso db create todoapp

# 接続URLを確認
turso db show todoapp
# → URL: libsql://todoapp-<username>.turso.io

# 認証トークンを生成
turso db tokens create todoapp
```

### 3. 環境変数を設定

`.env.local` ファイルを作成し、以下を記述：

```env
TURSO_DATABASE_URL=libsql://todoapp-<username>.turso.io
TURSO_AUTH_TOKEN=<上で生成したトークン>
```

### 4. 開発サーバー起動

```bash
npm run dev
```

http://localhost:3000 でアクセスできます。

---

## Vercel へのデプロイ

### 方法A: Vercel CLI

```bash
npm i -g vercel
vercel

# 環境変数の追加
vercel env add TURSO_DATABASE_URL
vercel env add TURSO_AUTH_TOKEN

# 本番デプロイ
vercel --prod
```

### 方法B: GitHub 連携 (推奨)

1. GitHubにプッシュ
2. [vercel.com](https://vercel.com) でプロジェクトをインポート
3. **Environment Variables** に以下を追加：
   - `TURSO_DATABASE_URL` = `libsql://todoapp-<username>.turso.io`
   - `TURSO_AUTH_TOKEN` = `<token>`
4. Deploy ボタンをクリック

> **スキーマ自動作成：** アプリ初回アクセス時に自動でテーブルが作成されます。

---

## プロジェクト構造

```
todoapp/
├── app/
│   ├── layout.tsx              # ルートレイアウト（BottomNav含む）
│   ├── page.tsx                # ホーム画面（SSR）
│   ├── HomeClient.tsx          # ホーム画面（Client）
│   ├── tasks/
│   │   ├── page.tsx            # タスク一覧（SSR）
│   │   ├── TasksClient.tsx     # タスク一覧（Client）
│   │   ├── new/page.tsx        # タスク追加
│   │   └── [id]/
│   │       ├── page.tsx        # タスク詳細（SSR）
│   │       ├── TaskDetailClient.tsx
│   │       └── edit/page.tsx   # タスク編集
│   ├── templates/
│   │   ├── page.tsx            # テンプレート一覧（SSR）
│   │   ├── TemplatesClient.tsx
│   │   └── new/page.tsx        # テンプレート作成
│   └── api/
│       ├── tasks/route.ts      # GET, POST
│       ├── tasks/[id]/route.ts # GET, PUT, DELETE
│       ├── tasks/[id]/complete/route.ts  # PATCH
│       ├── stages/[id]/complete/route.ts # POST
│       ├── templates/route.ts  # GET, POST
│       ├── templates/[id]/route.ts       # DELETE
│       └── templates/[id]/use/route.ts  # POST（テンプレートからタスク生成）
├── components/
│   ├── TaskForm.tsx            # タスク追加・編集フォーム
│   ├── TemplateForm.tsx        # テンプレート作成フォーム
│   └── ui/
│       ├── TaskCard.tsx        # タスクカード
│       ├── StageBar.tsx        # ステージ進捗バー
│       ├── CheckButton.tsx     # チェックボタン
│       ├── CategoryBadge.tsx   # カテゴリバッジ
│       ├── BottomNav.tsx       # 下部ナビゲーション
│       └── FAB.tsx             # フローティングアクションボタン
├── lib/
│   ├── db.ts                   # Turso クライアント + スキーマ初期化
│   ├── api.ts                  # クライアントサイド fetch ヘルパー
│   └── utils.ts                # 日付・繰り返しルール ユーティリティ
└── types/
    └── index.ts                # 型定義 + カテゴリ定数
```

---

## カラーパレット

| 用途 | カラーコード |
|------|-------------|
| メイン（紫） | `#534AB7` |
| 背景（薄紫） | `#EEEDFE` |
| 完了（緑）  | `#1D9E75` |
| 期限警告    | `#D85A30` |
| エラー      | `#E24B4A` |

---

## DB スキーマ（Turso / libSQL）

```sql
tasks          — タスク本体
stages         — ステージタスクの各ステージ
templates      — テンプレート
template_stages — テンプレートのステージ定義
```

スキーマは初回 API リクエスト時に `initSchema()` で自動作成されます。
# todoapp
