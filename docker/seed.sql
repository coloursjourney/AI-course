-- 動作確認用のテストデータ（手動で投入する。投入方法は README.md）
-- タスク名が「[テスト]」で始まるカードだけを入れ直すので、何度実行してもよい
BEGIN;

DELETE FROM cards WHERE starts_with(title, '[テスト]');

INSERT INTO cards (title, description, status, priority, due_date, position)
SELECT v.title, v.description, v.status, v.priority, v.due_date::date,
       -- 各列の今あるカードの後ろに並べる
       (SELECT coalesce(max(c.position) + 1, 0) FROM cards c WHERE c.status = v.status)
           + row_number() OVER (PARTITION BY v.status ORDER BY v.no) - 1
FROM (VALUES
    (1, '[テスト] 資料を作る',       '発表用のスライドを作る',       'todo',  'high', '2026-12-30'),
    (2, '[テスト] 会議室を予約する', '来週の打ち合わせ用',           'todo',  'mid',  '2027-01-08'),
    (3, '[テスト] 机を片付ける',     '古い資料を整理する',           'todo',  'low',  NULL),
    (4, '[テスト] APIを実装する',    'READ の API を作る',           'doing', 'high', '2027-01-05'),
    (5, '[テスト] 参考書を読む',     'Spring Boot の章',             'doing', 'mid',  NULL),
    (6, '[テスト] 進み具合の報告',   '達成率 100% になったら送る',   'doing', 'low',  '2027-01-15'),
    (7, '[テスト] 環境を構築する',   'Docker で PostgreSQL を起動',  'done',  'high', '2026-12-28'),
    (8, '[テスト] 要件を定義する',   '',                             'done',  'mid',  NULL)
) AS v (no, title, description, status, priority, due_date);

COMMIT;
