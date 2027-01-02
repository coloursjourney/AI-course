# タスク管理アプリ

タスクを「未着手」「作業中」「完了」の3列で確認する、Trello 風のアプリ。自分のパソコンで起動して、1人で使う。

## 目次

- [実装の状況](#実装の状況)
- [構成](#構成)
- [最初の準備](#最初の準備)
- [起動と停止](#起動と停止)
- [フロントエンド](#フロントエンド)
- [バックエンド](#バックエンド)
- [データベース](#データベース)
- [テストと確認](#テストと確認)
- [文書](#文書)
- [開発の流れ](#開発の流れ)

## 実装の状況

番号は[要件定義](docs/要件定義.md)の機能要件。

| No. | 機能 | 画面 | API |
| --- | --- | --- | --- |
| F-1 | 状況の一覧表示（3列と件数） | できた | できた |
| F-2 | カードの移動 | できた | できた |
| F-3 | カードの追加 | できた | できた |
| F-4 | 期限の設定 | できた | できた |
| F-5 | データの保存 | できた | できた |
| F-6 | カードの編集 | できた | できた |
| F-7 | カードの削除 | できた | できた |
| F-8 | 期限切れの警告 | できた | ―（画面で判定） |
| F-9 | 順番の入れ替え | できた | できた |
| F-10 | ファイルへの保存 | できた | ―（画面で作る） |
| F-11 | ファイルからの読み込み | できた | できた |
| F-14 | 優先順位の設定 | できた | できた |
| F-15 | 並び替え | できた | ―（画面で並び替える） |
| F-16 | カードの検索 | できた | できた |

## 構成

```text
ブラウザ
   │  http://localhost:5173
フロントエンド（React + Vite）
   │  /api を中継
バックエンド（Spring Boot、localhost:8080）
   │  Spring Data JPA
データベース（PostgreSQL、Docker、localhost:5433）
```

### 使う技術と版

確認日：2027-01-01

| 分類 | 技術 | 版 |
| --- | --- | --- |
| フロントエンド | Node.js | 26.15.1 |
| フロントエンド | npm | 11.21.3 |
| フロントエンド | React / React DOM | 19.3.1 |
| フロントエンド | Vite | 8.4.6 |
| フロントエンド | @dnd-kit/core | 6.3.1 |
| フロントエンド | @dnd-kit/sortable | 10.0.0 |
| フロントエンド | @dnd-kit/utilities | 3.2.2 |
| フロントエンド | @vitejs/plugin-react | 6.4.0 |
| フロントエンド | oxlint | 1.100.0 |
| フロントエンド | Vitest | 5.1.2 |
| フロントエンド | React Testing Library | 16.3.3 |
| フロントエンド | jsdom | 31.3.0 |
| バックエンド | Java（Eclipse Temurin JDK） | 25.0.5.1（LTS） |
| バックエンド | Spring Boot | 4.2.1 |
| バックエンド | Gradle | 9.9.4 |
| バックエンド | Spring Web MVC | 7.1.1 |
| バックエンド | 組み込み Tomcat | 11.0.30 |
| バックエンド | Spring Data JPA | 4.2.1 |
| バックエンド | Hibernate ORM | 7.4.18 |
| バックエンド | Hibernate Validator | 9.1.6 |
| データベース | PostgreSQL | 18.7 |
| データベース | Flyway | 12.11.0 |
| データベース | PostgreSQL JDBC ドライバー | 42.7.15 |
| 開発ツール | Git（Windows 版） | 2.56.1 |
| 開発ツール | Docker Engine | 29.10.2 |
| 開発ツール | Docker Compose | 5.8.1 |

言語はフロントエンドが JavaScript（TypeScript は使っていない）、バックエンドが Java。版を上げたときは、この表と [TECH_STACK.md](TECH_STACK.md) の両方を直す。

| フォルダ | 内容 |
| --- | --- |
| `frontend/` | 画面（React） |
| `backend/` | API（Spring Boot） |
| `docker/` | テスト用データベースの作成と、テストデータの SQL |
| `scripts/` | 開発用のスクリプト |
| `docs/` | 文書 |
| `prototype/` | 画面のイメージ確認用の試作品 |

## 最初の準備

1. JDK 25、Node.js、Docker Desktop を導入する
2. `.env.example` を `.env` にコピーして、`DB_PASSWORD` に好きなパスワードを英数字で設定する（`.env` は Git に入れない）
3. `frontend` フォルダで `npm install` を実行する

## 起動と停止

ポートは固定で、別のポートでは起動しない。使われていたら、次で空ける。

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/stop-dev-ports.ps1
```

1. Docker Desktop を起動し、リポジトリのルートでデータベースを起動する

   ```powershell
   docker compose up -d --wait
   ```

2. 別々のターミナルで、バックエンドとフロントエンドを起動する

   ```powershell
   cd backend; .\gradlew.bat bootRun
   ```

   ```powershell
   cd frontend; npm run dev
   ```

3. ブラウザで http://localhost:5173/ を開く

停止するときは、各ターミナルで Ctrl+C を押し、`docker compose stop` を実行する。

## フロントエンド

開くと全カードが3列に表示される。

- 各列の見出しに、表示中の件数が出る
- カードには、タスク名、説明（入力した場合）、優先順位、期限（設定した場合）が出る
- 各列は、最初は手動の順番で表示する。「優先順位」「期限」ボタンで並び替えられる。押してあるボタンをもう一度押すと手動の順番に戻る。列の中の入れ替えは手動のときだけできる
- 期限を過ぎた「完了」以外のカードは、赤色と ⚠ で表示する
- キーワード、優先順位で検索できる。「クリア」で全件に戻る
- 取得に失敗すると、エラーを表示する
- 各列の「＋ 追加」で、その列にカードを追加できる。タスク名は必須
- カードの「編集」で、タスク名、説明、優先順位、期限を変更できる
- カードにマウスを重ねると出る「削除」で、確認してから削除できる
- カードをドラッグして、別の列への移動と、列の中の順番の入れ替えができる。検索中は移動できない
- 並び順の選択はブラウザに保存され、開き直しても残る
- 「ファイルに保存」で全カードを `taskBoard_YYYYMMDD.json` に保存し、「ファイルから読み込む」で置き換える（読み込む前に確認する）

画面は自動では更新されないので、データを直接変えたときは再読み込みする。

ファイルの役割は [frontend/README.md](frontend/README.md)。

## バックエンド

| メソッドとパス | 内容 |
| --- | --- |
| `GET /api/board` | 全カードを状態ごとに取得する |
| `GET /api/cards` | カードを検索する |
| `GET /api/cards/{id}` | カードを1件取得する |
| `POST /api/cards` | カードを追加する（列の一番下） |
| `PUT /api/cards/{id}` | タスク名、説明、優先順位、期限を変更する |
| `PUT /api/cards/{id}/position` | 状態と順番（0 が一番上）を変更する |
| `DELETE /api/cards/{id}` | カードを削除する |
| `PUT /api/board` | ファイルの内容で全カードを置き換える |

検索の条件はすべて任意で、指定したものをすべて満たすカードを返す。指定がなければ全件を返す。

| 条件 | 内容 |
| --- | --- |
| `keyword` | タスク名か説明の部分一致（大文字と小文字を区別しない） |
| `status` | `todo`（未着手）、`doing`（作業中）、`done`（完了） |
| `priority` | `high`（高）、`mid`（中）、`low`（低） |

追加で送る項目は次のとおり。

| 項目 | 必須 | 内容 |
| --- | --- | --- |
| `title` | 必須 | 空白だけは不可 |
| `description` | 任意 | 省略すると空文字 |
| `status` | 任意 | 省略すると `todo` |
| `priority` | 任意 | 省略すると `mid` |
| `dueDate` | 任意 | `YYYY-MM-DD` |

入力が正しくないときは 400、カードがないときは 404 を返す。サーバーは、このパソコンからの接続だけを受け付ける。

呼び出しの例（日本語は URL エンコードする。`%E8%B3%87%E6%96%99` は「資料」）。

```powershell
curl.exe "http://localhost:8080/api/cards?keyword=%E8%B3%87%E6%96%99"
curl.exe "http://localhost:8080/api/cards?status=doing&priority=high"
```

JSON の形式は[データ設計](docs/データ設計.md)を参照する。

## データベース

テーブルは、バックエンドの起動時に Flyway が作る。項目は[データ設計](docs/データ設計.md)を参照する。

```powershell
docker compose stop                                               # 停止（データは残る）
docker compose exec db psql -U taskboard -c "select * from cards"  # 中身を確認
```

- `docker compose down -v` を実行すると、保存したデータも消える
- `.env` のパスワードは最初の起動で登録されるため、後から書き換えても変わらない

テストデータは、バックエンドを一度起動した後に投入する。タスク名が「[テスト]」で始まるカードを入れ直すので、何度実行してもよい。

```powershell
docker compose cp docker/seed.sql db:/tmp/seed.sql
docker compose exec db psql -U taskboard -v ON_ERROR_STOP=1 -f /tmp/seed.sql
```

## テストと確認

| 対象 | コマンド |
| --- | --- |
| バックエンドのテスト（データベースの起動が必要） | `cd backend; .\gradlew.bat test` |
| フロントエンドのコード確認 | `cd frontend; npm run lint` |
| フロントエンドの組み立て | `cd frontend; npm run build` |
| フロントエンドのテスト | `cd frontend; npm test` |

## 完成版の起動

画面を組み立てて jar に入れると、フロントエンドのサーバーなしで使える。データベースを起動してから実行する。

```powershell
cd frontend; npm run build
cd ..\backend; .\gradlew.bat bootJar
java -jar build\libs\taskboard-0.0.1-SNAPSHOT.jar   # backend フォルダで実行する
```

ブラウザで http://localhost:8080/ を開く。

## 文書

| 文書 | 内容 |
| --- | --- |
| [要件定義](docs/要件定義.md) | 機能要件、ユースケース、非機能要件 |
| [画面設計](docs/画面設計.md) | 画面と操作 |
| [データ設計](docs/データ設計.md) | 項目、テーブル、API |
| [技術スタック](docs/技術スタック.md) | 技術を選んだ理由 |
| [版の一覧](TECH_STACK.md) | 使っている版 |
| [実行計画書](docs/実行計画書.md) | 開発の段階 |
| [READ機能の実装記録](docs/READ機能_実装記録.md) | 読み取り・検索の実装と確認結果 |

## 開発の流れ

1. Issue を登録する
2. 最新の main から `feature/#<Issue番号>-<短い説明>` ブランチを作る
3. 日本語でコミットしてプッシュする
4. PR を作り、内容を確認してマージする（main への直接プッシュはできない）

詳しいルールは [CLAUDE.md](CLAUDE.md)。
