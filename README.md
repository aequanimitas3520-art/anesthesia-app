# 麻酔振り返りノート - PWA セットアップガイド

このガイドでは、麻酔振り返りノートアプリをPWA（Progressive Web App）として公開し、iPhoneのホーム画面から起動できるようにする手順を説明します。

---

## 📋 目次

1. [事前準備](#1-事前準備)
2. [プロジェクトのセットアップ](#2-プロジェクトのセットアップ)
3. [アイコンの作成](#3-アイコンの作成)
4. [ローカルでの動作確認](#4-ローカルでの動作確認)
5. [GitHubへのアップロード](#5-githubへのアップロード)
6. [Vercelへのデプロイ](#6-vercelへのデプロイ)
7. [iPhoneへのインストール](#7-iphoneへのインストール)
8. [トラブルシューティング](#8-トラブルシューティング)

---

## 1. 事前準備

### 1-1. Node.js のインストール

Node.js がインストールされていない場合は、以下の手順でインストールします。

**Mac の場合:**

```bash
# Homebrewがインストールされていない場合は先にインストール
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Node.jsをインストール
brew install node
```

**または、公式サイトからダウンロード:**

1. https://nodejs.org/ja/ にアクセス
2. 「LTS（推奨版）」をダウンロード
3. ダウンロードしたファイルを実行してインストール

**インストール確認:**

```bash
node --version   # v18.0.0 以上が表示されればOK
npm --version    # 9.0.0 以上が表示されればOK
```

### 1-2. コードエディタのインストール（推奨）

Visual Studio Code（無料）をおすすめします。

1. https://code.visualstudio.com/ からダウンロード
2. インストール後、日本語拡張機能を追加

### 1-3. GitHubアカウントの作成

1. https://github.com/ にアクセス
2. 「Sign up」からアカウントを作成
3. メールアドレスの確認を完了

### 1-4. Vercelアカウントの作成

1. https://vercel.com/ にアクセス
2. 「Sign Up」→「Continue with GitHub」を選択
3. GitHubアカウントと連携

---

## 2. プロジェクトのセットアップ

### 2-1. プロジェクトフォルダの配置

1. ダウンロードした `anesthesia-pwa` フォルダを任意の場所に配置
   - 例: `~/Documents/anesthesia-pwa`
   - 日本語を含まないパスを推奨

### 2-2. ターミナルを開く

**Mac の場合:**
- Spotlight検索（Cmd + Space）で「ターミナル」と入力して起動
- または、Finder → アプリケーション → ユーティリティ → ターミナル

### 2-3. プロジェクトフォルダに移動

```bash
cd ~/Documents/anesthesia-pwa
```

### 2-4. 依存パッケージのインストール

```bash
npm install
```

以下のような出力が表示されれば成功です：
```
added 200 packages in 30s
```

⚠️ **警告（WARN）は無視してOKです。エラー（ERR）が出た場合は対処が必要です。**

---

## 3. アイコンの作成

PWAにはアイコン画像が必要です。以下のいずれかの方法で作成してください。

### 方法A: オンラインツールを使う（簡単・推奨）

1. **Canva（無料）を使用:**
   - https://www.canva.com/ にアクセス
   - 「デザインを作成」→「カスタムサイズ」→ 512 x 512 px
   - シンプルなアイコンをデザイン（背景色 #3B82F6 推奨）
   - PNG形式でダウンロード

2. **アイコンのリサイズ:**
   - https://www.iloveimg.com/ja/resize-image にアクセス
   - 512x512のアイコンをアップロード
   - 192x192にリサイズして保存

3. **ファイルを配置:**
   ```
   public/icons/icon-192.png  （192x192）
   public/icons/icon-512.png  （512x512）
   ```

### 方法B: 同梱のSVGを変換する

1. https://svgtopng.com/ にアクセス
2. `public/icons/icon.svg` をアップロード
3. 512x512 でダウンロード → `icon-512.png` として保存
4. 192x192 でダウンロード → `icon-192.png` として保存
5. 両方を `public/icons/` に配置

### 方法C: コマンドラインで変換（上級者向け）

```bash
# ImageMagickをインストール
brew install imagemagick

# SVGからPNGに変換
convert -background none -resize 512x512 public/icons/icon.svg public/icons/icon-512.png
convert -background none -resize 192x192 public/icons/icon.svg public/icons/icon-192.png
```

---

## 4. ローカルでの動作確認

### 4-1. 開発サーバーの起動

```bash
npm run dev
```

以下のような出力が表示されます：
```
  VITE v5.0.0  ready in 500 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.1.10:5173/
```

### 4-2. ブラウザで確認

1. ブラウザで http://localhost:5173/ を開く
2. アプリが正常に動作することを確認
3. 記録の追加・表示・分析機能をテスト

### 4-3. 同じWi-Fi内のiPhoneで確認（オプション）

1. iPhoneのSafariで `http://192.168.x.x:5173/` を開く
   - ※ 上記の「Network」に表示されたアドレスを使用
2. 実機での動作を確認

### 4-4. 開発サーバーの停止

ターミナルで `Ctrl + C` を押す

---

## 5. GitHubへのアップロード

### 5-1. Gitの初期設定（初回のみ）

```bash
git config --global user.name "あなたの名前"
git config --global user.email "your-email@example.com"
```

### 5-2. GitHubでリポジトリを作成

1. https://github.com/new にアクセス
2. 以下を入力:
   - Repository name: `anesthesia-reflection-app`
   - Description: `麻酔科医のための振り返りアプリ`
   - **Private** を選択（公開したくない場合）
3. 「Create repository」をクリック

### 5-3. ローカルからGitHubへプッシュ

表示される手順に従うか、以下を実行：

```bash
# Gitリポジトリを初期化
git init

# すべてのファイルをステージング
git add .

# 最初のコミット
git commit -m "Initial commit: 麻酔振り返りノートPWA"

# メインブランチに設定
git branch -M main

# GitHubリポジトリを追加（URLは自分のものに置き換え）
git remote add origin https://github.com/YOUR_USERNAME/anesthesia-reflection-app.git

# プッシュ
git push -u origin main
```

⚠️ **初回プッシュ時にGitHubの認証が求められます。**
- ブラウザが開いて認証を求められた場合は「Authorize」をクリック
- パスワードを求められた場合は、GitHubの「Personal Access Token」を使用

---

## 6. Vercelへのデプロイ

### 6-1. Vercelでプロジェクトをインポート

1. https://vercel.com/dashboard にアクセス
2. 「Add New...」→「Project」をクリック
3. 「Import Git Repository」で先ほど作成したリポジトリを選択
4. 「Import」をクリック

### 6-2. デプロイ設定

設定画面が表示されたら、以下を確認：

| 項目 | 設定値 |
|------|--------|
| Framework Preset | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm install` |

**そのまま「Deploy」をクリック**

### 6-3. デプロイ完了を待つ

- 1〜2分でデプロイが完了します
- 完了すると `https://anesthesia-reflection-app.vercel.app` のようなURLが発行されます
- 「Visit」をクリックして動作確認

### 6-4. カスタムドメインの設定（オプション）

独自ドメインを持っている場合：

1. Vercelダッシュボードでプロジェクトを選択
2. 「Settings」→「Domains」
3. 独自ドメインを追加し、DNSを設定

---

## 7. iPhoneへのインストール

### 7-1. Safariでアクセス

1. iPhoneの **Safari** で、Vercelから発行されたURLを開く
   - 例: `https://anesthesia-reflection-app.vercel.app`
   - ⚠️ Chrome や他のブラウザでは「ホーム画面に追加」ができません

### 7-2. ホーム画面に追加

1. 画面下部の「共有」ボタン（□に↑のアイコン）をタップ
2. 下にスクロールして「**ホーム画面に追加**」をタップ
3. 名前を確認（「振り返りノート」など）
4. 「**追加**」をタップ

### 7-3. アプリとして起動

1. ホーム画面に追加されたアイコンをタップ
2. ブラウザのUIなしで、アプリのように起動します
3. 記録した内容は端末に保存され、オフラインでも利用可能

---

## 8. トラブルシューティング

### Q1: `npm install` でエラーが出る

```bash
# キャッシュをクリアして再試行
npm cache clean --force
rm -rf node_modules
npm install
```

### Q2: ローカルで動作しない

```bash
# ポートが使用中の可能性
npm run dev -- --port 3000
```

### Q3: Vercelでビルドエラーが出る

1. ローカルでビルドを確認:
   ```bash
   npm run build
   ```
2. エラーメッセージを確認して修正
3. 再度プッシュ:
   ```bash
   git add .
   git commit -m "Fix build error"
   git push
   ```

### Q4: iPhoneでホーム画面に追加できない

- **Safari以外のブラウザを使っていないか確認**
- URLが `https://` で始まっているか確認（HTTPではPWAが動作しません）

### Q5: アイコンが表示されない

- `public/icons/icon-192.png` と `icon-512.png` が存在するか確認
- ファイル名が正確か確認（大文字小文字も区別されます）

### Q6: オフラインで動作しない

- 一度オンラインでアプリを開いてから、オフラインで試す
- Service Workerがキャッシュを構築するまで少し時間がかかることがあります

---

## 📱 アプリの更新方法

コードを修正した後、以下の手順で更新を反映します：

```bash
# 変更をコミット
git add .
git commit -m "Update: 変更内容の説明"

# GitHubにプッシュ
git push
```

Vercelが自動的に新しいバージョンをデプロイします（1〜2分）。

iPhoneでは、アプリを開くと自動的に最新版に更新されます。

---

## 🔒 セキュリティに関する注意

- このアプリのデータは各ユーザーの端末（localStorage）に保存されます
- サーバーにデータが送信されることはありません
- ただし、端末を紛失した場合やブラウザのデータを消去した場合、記録も消えます

---

## 📞 サポート

問題が解決しない場合は、お気軽にご相談ください。
