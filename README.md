# ドラッグストア会員マイページ

## 1. このリポジトリについて

動画講義のサンプルコードをポートフォリオの手本とするにあたって、修正すべき4点を反映したサンプルです。

- 題材は元サンプルから変えてあります。
- 機能は「ログイン」「会員情報の表示・編集」「ログアウト」だけ。
- 構成は元サンプルのchapter7ブランチに合わせてあります。

## 2. 動かし方

**必要なもの**：Java 21、Node.js 22.22 以上、Docker Desktop

コマンドは、特に断りがなければ`README.md`があるフォルダ（以下「ルート」）で実行します。

**① `.env` を作る（初回だけ）**

`.env.example`をコピーして`.env`を作る。

`.env` の `ここに自分で決めた…` と書かれた 3 か所を、半角英数字の値に書き換えます。

`INITIAL_MEMBER_LOGIN_ID` と `INITIAL_MEMBER_PASSWORD` が、ログインに使う ID とパスワード。

**② DB（MySQL）を起動する**

```bash
docker compose up -d
```

**③ backend（Spring Boot）を起動する**

IntelliJ IDEA または Eclipse で `backend` フォルダを Maven プロジェクトとして開き、[MypageApplication.java](backend/src/main/java/com/example/mypage/MypageApplication.java) を実行します。

**④ frontend（React）を起動する**（別のターミナルで）

```bash
cd frontend
npm install   # 初回だけ
npm run dev
```

**⑤ ブラウザで開く**

http://localhost:5173 を開き、`.env` で決めた ID とパスワードでログインします。

## 3. 各ポイントの解説

### ① フォルダ構成


```text
backend/src/main/java/com/example/mypage/
├── config/       設定（セキュリティ、初期データ）
├── controller/   API の入り口
├── service/      業務の処理
├── repository/   DB の読み書き
├── entity/       テーブルに対応するクラス
└── dto/          画面とやり取りするデータの形

frontend/src/
├── App.jsx       URL と画面の対応だけを書く
├── pages/        画面
├── components/   共通部品（ヘッダー）
└── api/          サーバーとの通信（fetch はここだけ）
```

画面では `fetch` を直接書かず `src/api/` の関数を呼ぶので、CSRF トークンの付与などを 1 か所にまとめられます。

### ② CSRF トークン

CSRF は、罠サイトからログイン中の利用者になりすましてリクエストを送らせる攻撃です。
サーバーが渡すランダムなトークンを付けたリクエストだけを受け付けることで防ぎます（罠サイトはトークンを読めません）。

- [SecurityConfig.java](backend/src/main/java/com/example/mypage/config/SecurityConfig.java)：`csrf.spa()` で CSRF 対策を有効にし、トークンを `XSRF-TOKEN` Cookie で渡します。
- [client.js](frontend/src/api/client.js)：POST のたびにその時点の Cookie を読み、`X-XSRF-TOKEN` ヘッダーで送ります（トークンはログイン・ログアウトで変わるため）。

**POST が 403 になる場合** → `fetch` を直接書かず `apiPost` を通してください。

### ③ パスワードを Git で管理しない

公開リポジトリのコードにパスワードを書くと誰でも見られます。秘密の値は Git に上げない `.env` に書きます。

- [.gitignore](.gitignore)：`.env` を Git の対象外にします。
- [.env.example](.env.example)：必要な値の見本（ダミー）です。
- [DataInitializer.java](backend/src/main/java/com/example/mypage/config/DataInitializer.java)：`.env` の値で初期会員を作り、パスワードは BCrypt でハッシュ化して保存します。値が空なら起動を止めます。

**よくあるエラー**

- `INITIAL_MEMBER_LOGIN_ID または INITIAL_MEMBER_PASSWORD が設定されていません` → `.env` に値を書く。
- `Access denied for user '${MYSQL_USER}'` や `The "MYSQL_DATABASE" variable is not set` → ルートに `.env` がない（`.env.txt` などになっていないか確認）。
- `.env` のパスワードを変えたのにログインできない → 初期会員は未作成のときだけ作られます。`docker compose down -v`（**DB のデータはすべて消えます**）のあと②からやり直します。

### ④ React Router

- [main.jsx](frontend/src/main.jsx)：全体を `<BrowserRouter>` で包む。
- [App.jsx](frontend/src/App.jsx)：`<Routes>` / `<Route>` で URL と画面を対応させる。
- [Header.jsx](frontend/src/components/Header.jsx)、[LoginPage.jsx](frontend/src/pages/LoginPage.jsx)：リンクは `<Link>`、処理後の移動は `useNavigate()`。
- [MemberPage.jsx](frontend/src/pages/MemberPage.jsx)：未ログイン（401）なら `/login` へ移動。

**リロードで 404 になる** → `npm run dev` では起きません。ビルドして別サーバーで公開する場合は、どの URL にも `index.html` を返す設定が必要です。

### 補足：開発者ツールで見かけるもの

- コンソールの `401 (Unauthorized)` は、未ログイン確認やパスワード誤りへの応答なので異常ではありません。
- 開発中に同じ GET が 2 回送られるのは、React の `StrictMode` によるものです。

## 4. 自分のポートフォリオに取り入れるときの注意

- **`.env` をコミットしてしまったら、パスワードを変更してください。** 削除しても Git の履歴に残ります。
- コミット前に `git status` で `.env` が出ていないか確認しましょう。
- `.env.example` には本物の値を書きません。
- POST は自分で `fetch` を書かず、CSRF トークンを付ける共通処理（`apiPost`）を通します。
- `application.yml` の `ddl-auto: update` は学習用の設定です。
