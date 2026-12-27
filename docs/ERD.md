# Entity Relationship Diagram

![ERD](ERD.png)

```mermaid
erDiagram
    BOOKS ||--o{ BORROW_RECORDS : "is borrowed in"
    MEMBERS ||--o{ BORROW_RECORDS : "makes"

    BOOKS {
        int id PK
        text title
        text author
        text isbn UK "unique ignoring hyphens"
        text category
        int total_copies "at least 1"
        date created_at
    }
    MEMBERS {
        int id PK
        text name
        text email UK
        text student_id UK
        text phone "nullable"
        date created_at
    }
    BORROW_RECORDS {
        int id PK
        int book_id FK
        int member_id FK
        date borrow_date
        date due_date "on or after borrow_date"
        date return_date "nullable"
        date created_at
    }
```

## Relationships
- One **book** has many **borrow records** (`borrow_records.book_id`).
- One **member** has many **borrow records** (`borrow_records.member_id`).
- Both foreign keys are `ON DELETE RESTRICT`: a book or member with borrow history cannot be deleted (the API answers 400).

## Computed values (not stored)
| Field | How it is computed |
|---|---|
| `availableCopies` | `total_copies` minus records of that book with no `return_date` |
| `status` | `returned` if `return_date` is set; else `overdue` if `due_date` is before today; else `borrowed` |

The JSON API uses camelCase (`totalCopies`), the database uses snake_case (`total_copies`).

## Database rules (server/db/schema.sql)
- `total_copies >= 1`, `due_date >= borrow_date`, `return_date >= borrow_date` are `CHECK` constraints.
- A unique index on `(member_id, book_id) WHERE return_date IS NULL` stops one member holding two active loans of the same book.
