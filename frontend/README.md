# フロントエンド

タスク管理アプリの画面。React と Vite で作る。今は、かんばんボードの表示、検索、カードの追加、編集、削除、ドラッグ＆ドロップでの移動、ファイルの保存と読み込みができる。移動には `dnd-kit` を使う。

## 起動

先にデータベースとバックエンドを起動する（[ルートの README](../README.md)）。

```powershell
npm install   # 最初の1回
npm run dev   # http://localhost:5173/
```

| コマンド | 内容 |
| --- | --- |
| `npm run lint` | コードの確認 |
| `npm run build` | 配布用の組み立て |
| `npm test` | 画面の自動テスト（Vitest、React Testing Library） |

## ファイル

| ファイル | 役割 |
| --- | --- |
| `src/main.jsx` | 起点 |
| `src/App.jsx` | 検索条件と取得結果を持つ。取得に失敗したらエラーを表示する |
| `src/SearchForm.jsx` | キーワード、状態、優先順位の入力欄 |
| `src/Board.jsx` | カードを状態ごとの3列に分ける。並び替えとドラッグ＆ドロップ |
| `src/Card.jsx` | カード1枚。期限切れは赤色と ⚠ で表示する |
| `src/CardDialog.jsx` | カードを追加・編集する入力画面 |
| `src/FileButtons.jsx`、`src/backup.js` | ファイルの保存と読み込み |
| `src/sortModes.js` | 並び順の選択をブラウザに保存する |
| `src/api.js` | API の呼び出し |
| `src/constants.js` | 状態と優先順位の表示名 |
| `src/index.css` | 見た目 |

## 使う API

- `GET /api/cards?keyword=&status=&priority=`
- `POST /api/cards`
- `PUT /api/cards/{id}`
- `PUT /api/cards/{id}/position`
- `DELETE /api/cards/{id}`
- `GET /api/board`、`PUT /api/board`

開発中は、`/api` への通信を Vite がバックエンド（`127.0.0.1:8080`）へ中継する（`vite.config.js`）。
