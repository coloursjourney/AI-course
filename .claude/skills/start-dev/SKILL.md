---
name: start-dev
description: 開発サーバー（データベース、バックエンド、フロントエンド）を指定のポートで起動する。サーバーの起動、再起動、動作確認を頼まれたときに使う。
---

# 開発サーバーの起動

ポートは固定する。データベース 5433、バックエンド 8080、フロントエンド 5173。
**別のポートで起動しない。** 使われていたら、使っているプロセスを停止して、指定のポートで起動する。

1. ポートを空ける（リポジトリのルートで）

   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File scripts/stop-dev-ports.ps1
   ```

2. データベースを起動する（Docker Desktop が停止していたら先に起動する）

   ```powershell
   docker compose up -d --wait
   ```

3. バックエンドをバックグラウンドで起動する（`backend` フォルダ）

   ```powershell
   .\gradlew.bat bootRun
   ```

4. フロントエンドをバックグラウンドで起動する（`frontend` フォルダ）

   ```powershell
   npm run dev
   ```

5. `http://localhost:5173/api/board` が 200 を返すことを確かめてから、`http://localhost:5173/` を案内する。

起動に失敗したら、ポートを変えずに原因を調べて報告する。
