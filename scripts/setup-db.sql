-- アプリ用の利用者とデータベースを作る（scripts/setup-db.ps1 から実行する）
CREATE ROLE taskboard LOGIN;
\password taskboard
CREATE DATABASE taskboard OWNER taskboard;
CREATE DATABASE taskboard_test OWNER taskboard;
