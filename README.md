# タスク管理アプリ

使う技術の版は [TECH_STACK.md](TECH_STACK.md)、文書は `docs/`、画面の試作品は `prototype/index.html`。

## 最初の準備

1. JDK 25、Node.js、PostgreSQL 18 を導入する
2. PowerShell で `powershell -ExecutionPolicy Bypass -File scripts\setup-db.ps1` を実行し、Cursor を再起動する
3. `frontend` フォルダで `npm install` を実行する

## 開発中の起動

2つのターミナルで、それぞれ実行する。

```powershell
cd backend; .\gradlew.bat bootRun
```

```powershell
cd frontend; npm run dev
```

ブラウザで http://localhost:5173/ を開くと画面が表示される。

## データベースなしで起動する

データベースの準備前に、バックエンドの起動だけを確認する場合。

```powershell
cd backend
.\gradlew.bat bootRun --args="--spring.profiles.active=nodb"
```

ログに `Started TaskboardApplication` と出れば起動できている。
