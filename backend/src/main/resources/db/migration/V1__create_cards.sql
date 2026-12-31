CREATE TABLE cards (
    id          bigint      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title       text        NOT NULL CHECK (title ~ '\S'),
    description text        NOT NULL DEFAULT '',
    status      varchar(10) NOT NULL CHECK (status IN ('todo', 'doing', 'done')),
    priority    varchar(10) NOT NULL DEFAULT 'mid' CHECK (priority IN ('high', 'mid', 'low')),
    due_date    date,
    position    integer     NOT NULL
);
