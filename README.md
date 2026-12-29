# タスク管理アプリ

文書は `docs/`、画面の試作品は `prototype/index.html`。

## 最初の準備

1. JDK 25、Node.js、PostgreSQL 18 を導入する
2. PowerShell で `powershell -ExecutionPolicy Bypass -File scripts\setup-db.ps1` を実行し、Cursor を再起動する
3. `frontend` フォルダで `npm install` を実行する

## 開発中の起動

2つのターミナルで、それぞれ実行する。

```powershell
cd backend; .\mvnw.cmd spring-boot:run
```

```powershell
cd frontend; npm run dev
```

ブラウザで http://localhost:5173/ を開き、「サーバー：接続できました」と出れば起動できている。
