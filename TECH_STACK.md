# 技術スタック（版の一覧）

確認日：2027-01-01。選んだ理由は [docs/技術スタック.md](docs/技術スタック.md) を参照。

## バックエンド

| 技術 | 版 | 版を決めている場所 |
| --- | --- | --- |
| Java（Eclipse Temurin JDK） | **25.0.5.1**（LTS） | `backend/build.gradle`（25） |
| Spring Boot | **4.2.1** | `backend/build.gradle` |
| Gradle | **9.9.4** | `backend/gradle/wrapper/gradle-wrapper.properties` |

主な依存関係（版は Spring Boot が管理）

| 技術 | 版 |
| --- | --- |
| Spring Web MVC | **7.1.1** |
| 組み込み Tomcat | **11.0.30** |
| Spring Data JPA | **4.2.1** |
| Hibernate ORM | **7.4.18** |
| Hibernate Validator | **9.1.6** |
| Flyway | **12.11.0** |
| PostgreSQL JDBC ドライバー | **42.7.15** |

## データベース

| 技術 | 版 | 版を決めている場所 |
| --- | --- | --- |
| PostgreSQL | **18.7** | `compose.yaml`（`postgres:18`） |

## フロントエンド

| 技術 | 版 | 版を決めている場所 |
| --- | --- | --- |
| Node.js | **26.15.1** | このパソコンに導入した版 |
| npm | **11.21.3** | このパソコンに導入した版 |
| React / React DOM | **19.3.1** | `frontend/package-lock.json` |
| Vite | **8.4.6** | `frontend/package-lock.json` |
| @vitejs/plugin-react | **6.4.0** | `frontend/package-lock.json` |
| oxlint | **1.100.0** | `frontend/package-lock.json` |
| Vitest | **5.1.2** | `frontend/package-lock.json` |
| React Testing Library | **16.3.3** | `frontend/package-lock.json` |
| jsdom | **31.3.0** | `frontend/package-lock.json` |
| @dnd-kit/core | **6.3.1** | `frontend/package-lock.json` |
| @dnd-kit/sortable | **10.0.0** | `frontend/package-lock.json` |
| @dnd-kit/utilities | **3.2.2** | `frontend/package-lock.json` |

言語は JavaScript（TypeScript は使っていない）。

## 開発ツール

| 技術 | 版 |
| --- | --- |
| Git | **2.56.1**（Windows 版） |
| Docker Engine（Docker Desktop） | **29.10.2** |
| Docker Compose | **5.8.1** |

版を上げたときは、この表も直す。
