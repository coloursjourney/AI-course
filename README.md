# タスク管理アプリ

使う技術の版は [TECH_STACK.md](TECH_STACK.md)、文書は `docs/`、画面の試作品は `prototype/index.html`。

## 開発の流れ

1. Issue を登録する
2. 最新の main から `feature/#<Issue番号>-<短い説明>` ブランチを作る
3. 日本語でコミットしてプッシュする
4. PR を作り、内容を確認してマージする（main への直接プッシュはできない）

詳しいルールは [CLAUDE.md](CLAUDE.md)。

## 最初の準備

1. JDK 25、Node.js、Docker Desktop を導入する
2. `.env.example` を `.env` にコピーして、`DB_PASSWORD` に好きなパスワードを英数字で設定する
3. `frontend` フォルダで `npm install` を実行する

## 開発中の起動

データベースを起動してから（下記）、2つのターミナルで、それぞれ実行する。

```powershell
cd backend; .\gradlew.bat bootRun
```

```powershell
cd frontend; npm run dev
```

ブラウザで http://localhost:5173/ を開くと画面が表示される。

## データベース

PostgreSQL は Docker で動かす（`localhost:5433`）。Docker Desktop を起動してから、このフォルダで実行する。

```powershell
docker compose up -d --wait   # 起動
docker compose stop           # 停止（データは残る）
docker compose exec db psql -U taskboard -c "select * from cards"   # 中身を確認
```

`docker compose down -v` を実行すると、保存したデータも消える。
`.env` のパスワードは最初の起動で登録されるため、後から書き換えても変わらない。

### テストデータと検索の確認

バックエンドを一度起動してテーブルを作ってから、テストデータを投入する（何度実行してもよい）。

```powershell
docker compose cp docker/seed.sql db:/tmp/seed.sql
docker compose exec db psql -U taskboard -v ON_ERROR_STOP=1 -f /tmp/seed.sql
```

API で取得する。日本語の検索語は URL エンコードする（`%E8%B3%87%E6%96%99` は「資料」）。

```powershell
curl.exe "http://localhost:8080/api/cards?keyword=%E8%B3%87%E6%96%99"
curl.exe "http://localhost:8080/api/cards?status=doing&priority=high"
curl.exe "http://localhost:8080/api/cards/1"   # id は上の結果にある値
```

バックエンドのテスト（`cd backend; .\gradlew.bat test`）も、データベースを起動してから実行する。
