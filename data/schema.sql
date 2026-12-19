BEGIN;

CREATE TABLE IF NOT EXISTS categories (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name varchar(40) NOT NULL UNIQUE CHECK (name ~ '[^[:space:]]'),
  description varchar(200) NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS habits (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  category_id integer NOT NULL,
  title varchar(60) NOT NULL CHECK (title ~ '[^[:space:]]'),
  description varchar(300) NOT NULL DEFAULT '',
  target_days integer NOT NULL CHECK (target_days BETWEEN 1 AND 9999),
  CONSTRAINT habit_category_fk FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS habits_category_idx ON habits(category_id);

CREATE TABLE IF NOT EXISTS completions (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  habit_id integer NOT NULL,
  date date NOT NULL CHECK (date BETWEEN DATE '0001-01-01' AND DATE '9999-12-31'),
  note varchar(200) NOT NULL DEFAULT '',
  CONSTRAINT completion_habit_fk FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE,
  CONSTRAINT completion_habit_date_unique UNIQUE (habit_id, date)
);

COMMIT;
