# タスクの読み取り・検索機能 実装記録

作成日：2026-12-31

- Issue：[#8](https://github.com/coloursjourney/AI-course/issues/8)
- PR：[#9](https://github.com/coloursjourney/AI-course/pull/9)
- ブランチ：`feature/#8-card-search-api`

## 追加した API

| メソッドとパス | 内容 |
| --- | --- |
| `GET /api/cards?keyword=&status=&priority=` | 条件に合うカードを取得する（条件は任意） |
| `GET /api/cards/{id}` | カードを1件取得する |

## Controller 層と Service 層

ファイルは `backend/src/main/java/com/example/taskboard/` にある。

| 層 | ファイル | 追加した内容 |
| --- | --- | --- |
| Controller | `CardController.java` | 上の2つの API。`status` と `priority` の値の確認、カードがないときの 404 |
| Service | `CardService.java` | `search`（指定された条件だけで検索）、`find`（1件取得） |
| Repository | `CardRepository.java` | 条件検索を使うための指定（`JpaSpecificationExecutor`） |

## テストデータ

`docker/seed.sql` を使い、PostgreSQL に8件を投入した。投入方法は [README](../README.md) を参照。

## 確認したこと

- 自動テスト（`gradlew test`）が成功した
- サーバーを起動して HTTP で通信し、次の結果を確認した

| 呼び出し | 結果 |
| --- | --- |
| `keyword=資料` | 2件 |
| `keyword=api` | 1件（大文字の「API」にも一致） |
| `keyword=%` | 1件（`%` は普通の文字として検索） |
| `status=doing` | 3件 |
| `priority=high` | 3件 |
| `status=doing&priority=high` | 1件 |
| 該当なし | 空の一覧 |
| `/api/cards/8` | 1件 |
| 存在しない ID | 404 |
| 不正な `status`、数字でない ID | 400 |
