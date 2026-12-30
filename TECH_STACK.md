# 技術スタック（版の一覧）

確認日：2026-12-29。選んだ理由は [docs/技術スタック.md](docs/技術スタック.md) を参照。

## バックエンド

| 技術 | 版 | 版を決めている場所 |
| --- | --- | --- |
| Java（Eclipse Temurin JDK） | **25.0.5**（LTS） | `backend/build.gradle`（25） |
| Spring Boot | **4.2.1** | `backend/build.gradle` |
| Gradle | **9.9.4** | `backend/gradle/wrapper/gradle-wrapper.properties` |

依存関係（版は Spring Boot が管理）：Web MVC、Data JPA、Validation、Flyway、PostgreSQL ドライバー

## データベース

| 技術 | 版 |
| --- | --- |
| PostgreSQL（Docker イメージ `postgres:18`） | **18** |

## フロントエンド

| 技術 | 版 | 版を決めている場所 |
| --- | --- | --- |
| Node.js | **26.15.1** | このパソコンに導入した版 |
| npm | **11.21.3** | このパソコンに導入した版 |
| React | **19.3.1** | `frontend/package-lock.json` |
| Vite | **8.4.6** | `frontend/package-lock.json` |
| oxlint | **1.100.0** | `frontend/package-lock.json` |

版を上げたときは、この表も直す。
