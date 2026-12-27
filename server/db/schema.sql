-- Library Borrowing System. Safe to run again: existing tables and data are kept.
-- One member -> many borrow_records. One book -> many borrow_records.

CREATE TABLE IF NOT EXISTS books (
  id           INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title        TEXT    NOT NULL,
  author       TEXT    NOT NULL,
  isbn         TEXT    NOT NULL,
  category     TEXT    NOT NULL,
  total_copies INTEGER NOT NULL CHECK (total_copies >= 1),
  created_at   DATE    NOT NULL DEFAULT CURRENT_DATE
);

-- ISBN is unique ignoring hyphens.
CREATE UNIQUE INDEX IF NOT EXISTS books_isbn_unique ON books (REPLACE(isbn, '-', ''));

CREATE TABLE IF NOT EXISTS members (
  id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name       TEXT NOT NULL,
  email      TEXT NOT NULL UNIQUE,
  student_id TEXT NOT NULL UNIQUE,
  phone      TEXT,
  created_at DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE IF NOT EXISTS borrow_records (
  id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  book_id     INTEGER NOT NULL REFERENCES books (id)   ON DELETE RESTRICT,
  member_id   INTEGER NOT NULL REFERENCES members (id) ON DELETE RESTRICT,
  borrow_date DATE NOT NULL,
  due_date    DATE NOT NULL,
  return_date DATE,
  created_at  DATE NOT NULL DEFAULT CURRENT_DATE,
  CHECK (due_date >= borrow_date),
  CHECK (return_date IS NULL OR return_date >= borrow_date)
);

-- A member cannot hold two active loans of the same book.
CREATE UNIQUE INDEX IF NOT EXISTS one_active_loan_per_book
  ON borrow_records (member_id, book_id) WHERE return_date IS NULL;
