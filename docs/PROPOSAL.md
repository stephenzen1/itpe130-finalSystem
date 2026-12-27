# Project Proposal: Library Borrowing System

**Group No.:** [Group No.]  |  **Year & Section:** [Year & Section]  |  **Members:** Stephen, Jericho Angelo

## 1. Problem
Small school and community libraries often track borrowing in a paper logbook or a spreadsheet. This makes it hard to answer simple questions:

- Is a copy of this book still available?
- Who has it, and when is it due?
- Which loans are already overdue?

Entries can be duplicated, mistyped or lost, and searching a logbook is slow.

## 2. Users
| User | Need |
|---|---|
| Librarian / library assistant (main user) | Record books, members and loans; find overdue loans quickly |
| Students / members (indirect) | Accurate availability and fewer mistakes on their record |

## 3. Objectives
1. Keep one accurate database of books, members and borrow records.
2. Show how many copies of each book are available.
3. Identify overdue loans automatically.
4. Reject invalid data with a clear message.
5. Offer search, filter and pagination processed on the server.

## 4. Scope
**Included**
- Create, view, edit and delete books, members and borrow records
- Mark a loan as returned
- Dashboard totals (books, members, active loans, overdue loans)
- Search, category filter, status filter, pagination

**Not included**
- Login, accounts or user roles
- Fines and payments
- Reservations, email or SMS reminders
- Barcode scanning
- Public online deployment (runs on a laptop)

## 5. Entities and ERD
Book, Member, Borrow Record. One book has many borrow records; one member has many borrow records. See [ERD.md](ERD.md).

![ERD](ERD.png)

## 6. Endpoint list
All under `/api`. Details in [API.md](API.md).

| Method | Path | Purpose |
|---|---|---|
| GET | /health, /stats | Server check, dashboard totals |
| GET | /books, /books/categories, /books/:id | List, categories, one book |
| POST / PUT / DELETE | /books, /books/:id | Create, replace, delete |
| GET | /members, /members/:id, /members/:id/borrow-records | List, one member, their loans |
| POST / PUT / DELETE | /members, /members/:id | Create, replace, delete |
| GET | /borrow-records, /borrow-records/:id | List, one record |
| POST / PUT / DELETE | /borrow-records, /borrow-records/:id | Create, replace, delete |
| PATCH | /borrow-records/:id/return | Mark as returned |

## 7. Wireframes

Every page has the same top navigation bar. On a phone the columns stack and the tables stay usable.

### Dashboard `/`
```
+---------------------------------------------------------------+
| Library        Dashboard | Books | Members | Borrow Records   |
+---------------------------------------------------------------+
| Dashboard                                                     |
| [ Total books ] [ Members ] [ Active loans ] [ Overdue ]      |
+---------------------------------------------------------------+
```

### Books list `/books`
```
| Books                                           [ + Add book ]|
| Search [______________]   Category [ All v ]                  |
| Title        Author      Category   Available   Actions       |
| ...          ...         ...        2 / 3       View Edit Del |
|                      < Prev   Page 1 of 2   Next >            |
```

### Book form `/books/new` and `/books/:id/edit`
```
| Add book / Edit book                                          |
| Title        [______________________]                         |
| Author       [______________________]                         |
| ISBN         [______________________]  ! error message here   |
| Category     [______________________]                         |
| Total copies [___]                                            |
| [ Save ]  [ Cancel ]                                          |
```

### Book details `/books/:id`
```
| < Back                                                        |
| Book title                                [ Edit ] [ Delete ] |
| Author, ISBN, Category, Total copies, Available copies        |
```

### Members list `/members`
```
| Members                                       [ + Add member ]|
| Search [______________]                                       |
| Name        Student ID    Email         Actions               |
|                      < Prev   Page 1 of 1   Next >            |
```

### Member form `/members/new` and `/members/:id/edit`
```
| Name             [______________________]                     |
| Email            [______________________]                     |
| Student ID       [______________________]                     |
| Phone (optional) [______________________]                     |
| [ Save ]  [ Cancel ]                                          |
```

### Member details `/members/:id`
```
| Member name                               [ Edit ] [ Delete ] |
| Email, Student ID, Phone                                      |
| Borrow records                                                |
| Book         Borrowed     Due          Status                 |
```

### Borrow records list `/borrow-records`
```
| Borrow records                                [ + New record ]|
| Search [__________]   Status [ All v ]                        |
| Book      Member     Borrowed   Due      Status    Actions    |
| ...       ...        ...        ...      OVERDUE   Return ... |
|                      < Prev   Page 1 of 1   Next >            |
```

### Borrow record form `/borrow-records/new` and `/borrow-records/:id/edit`
```
| Book        [ choose a book v ]                               |
| Member      [ choose a member v ]                             |
| Borrow date [ yyyy-mm-dd ]                                    |
| Due date    [ yyyy-mm-dd ]                                    |
| Return date [ yyyy-mm-dd ] (optional)                         |
| [ Save ]  [ Cancel ]                                          |
```

### Borrow record details `/borrow-records/:id`
```
| Borrow record            [ Mark returned ] [ Edit ] [ Delete ]|
| Book, Member, Borrow date, Due date, Return date, Status      |
```

### Delete confirmation and not found `*`
```
+-----------------------------+      | 404 - Page not found          |
| Delete this record?         |      | [ Go to dashboard ]           |
|        [ Cancel ] [ Delete ]|
+-----------------------------+
```

## 8. Task assignment (2 members)
Each member owns backend and frontend code so both can be defended. **Confirm or adjust this split before the defense, and commit your own parts from your own GitHub account.**

| Area | Stephen (Leader) | Jericho Angelo |
|---|---|---|
| Backend | Server setup, database schema and seed, Books endpoints, Borrow Record endpoints, stats | Members endpoints, validation schemas, error-handling middleware |
| Frontend | Dashboard, Book pages (list, details, form) | API module, shared components, Member pages, Borrow Record pages |
| Documents | README, ERD | API docs, Postman collection |
| Presentation | Slides 1-5, part of demo | Slides 6, 7, 9, 10, part of demo |

The exact files for each member are listed in [DEFENSE_GUIDE.md](DEFENSE_GUIDE.md).
