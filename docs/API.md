# API Documentation

Base URL: `http://localhost:4000/api`. Requests and responses are JSON (`Content-Type: application/json`). Dates are `"YYYY-MM-DD"` strings.

## Response shapes
```json
{ "data": { } }
{ "data": [], "pagination": { "page": 1, "limit": 10, "total": 0, "totalPages": 0 } }
{ "error": { "message": "Validation failed", "details": [ { "field": "title", "message": "Title is required" } ] } }
```

| Status | When |
|---|---|
| 200 | Successful GET, PUT, PATCH |
| 201 | Successful POST |
| 204 | Successful DELETE (no body) |
| 400 | Invalid data, id, query or JSON; duplicate value; business rule; deleting a book or member that has borrow records |
| 404 | Unknown record or route |
| 500 | Unexpected error: `{"error":{"message":"Internal server error"}}` |

## General

### GET /health
Request body: none. `200`
```json
{ "status": "ok" }
```

### GET /stats
Request body: none. `200`
```json
{ "data": { "totalBooks": 10, "totalMembers": 6, "activeLoans": 5, "overdueLoans": 2 } }
```

## Books

**Book body** (POST and PUT, all fields required; PUT replaces the whole record)
```json
{ "title": "Clean Code", "author": "Robert C. Martin", "isbn": "978-0132350884", "category": "Programming", "totalCopies": 3 }
```
Rules: text is trimmed, not empty, at most 200 characters; `isbn` has 10 or 13 digits (hyphens allowed) and is unique; `totalCopies` is a whole number from 1 to 10000 and not below the copies on loan.

**Book response**
```json
{ "data": { "id": 1, "title": "Clean Code", "author": "Robert C. Martin", "isbn": "978-0132350884", "category": "Programming", "totalCopies": 3, "availableCopies": 2, "createdAt": "2026-12-27" } }
```

### GET /books
Query (all optional): `search` (title, author or ISBN), `category` (exact), `page` (default 1), `limit` (default 10, max 100). Sorted by title.
`GET /books?search=code&category=Programming&page=1&limit=10` returns `200`
```json
{ "data": [ { "id": 1, "title": "Clean Code", "author": "Robert C. Martin", "isbn": "978-0132350884", "category": "Programming", "totalCopies": 3, "availableCopies": 2, "createdAt": "2026-12-27" } ],
  "pagination": { "page": 1, "limit": 10, "total": 1, "totalPages": 1 } }
```
`400` for a bad `page` or `limit`.

### GET /books/categories
`200`
```json
{ "data": ["Computer Science", "Filipino Literature", "History", "Programming", "Science"] }
```

### GET /books/:id
`200` Book response. `400` bad id. `404` `{"error":{"message":"Book not found"}}`

### POST /books
Body: Book body. `201` Book response. `400` validation or duplicate ISBN:
```json
{ "error": { "message": "A book with this ISBN already exists", "details": [ { "field": "isbn", "message": "A book with this ISBN already exists" } ] } }
```

### PUT /books/:id
Body: Book body. `200` Book response. `400` validation, duplicate ISBN, or `totalCopies` below active loans. `404` unknown id.

### DELETE /books/:id
`204`. `404` unknown id. `400` when borrow records exist:
```json
{ "error": { "message": "Cannot delete: this record still has borrow records" } }
```

## Members

**Member body** (`phone` is optional; missing, `null` or `""` is saved as `null`)
```json
{ "name": "Juan Dela Cruz", "email": "juan.delacruz@example.com", "studentId": "2024-0001", "phone": "09170000001" }
```
Rules: `name`, `email`, `studentId` required; `email` valid, saved in lowercase, unique; `studentId` unique; `phone` at most 30 characters.

**Member response**
```json
{ "data": { "id": 1, "name": "Juan Dela Cruz", "email": "juan.delacruz@example.com", "studentId": "2024-0001", "phone": "09170000001", "createdAt": "2026-12-27" } }
```

### GET /members
Query: `search` (name, email or student ID), `page`, `limit`. Sorted by name. `200` paginated list of members.
```json
{ "data": [ { "id": 1, "name": "Juan Dela Cruz", "email": "juan.delacruz@example.com", "studentId": "2024-0001", "phone": "09170000001", "createdAt": "2026-12-27" } ],
  "pagination": { "page": 1, "limit": 10, "total": 1, "totalPages": 1 } }
```

### GET /members/:id
`200` Member response. `400` bad id. `404` `Member not found`.

### GET /members/:id/borrow-records
The member's borrow records, newest first (not paginated). `404` unknown member. `200`
```json
{ "data": [ { "id": 1, "bookId": 1, "memberId": 1, "borrowDate": "2026-12-24", "dueDate": "2027-01-07", "returnDate": null, "status": "borrowed", "bookTitle": "Clean Code", "memberName": "Juan Dela Cruz", "createdAt": "2026-12-27" } ] }
```

### POST /members
Body: Member body. `201` Member response. `400` validation or duplicate `email` / `studentId` (named in `details`).

### PUT /members/:id
Body: Member body. `200` Member response. `400` as for POST. `404` unknown id.

### DELETE /members/:id
`204`. `404` unknown id. `400` when the member has borrow records.

## Borrow records

**Borrow body** (`returnDate` optional)
```json
{ "bookId": 7, "memberId": 3, "borrowDate": "2026-12-27", "dueDate": "2027-01-10", "returnDate": null }
```
Rules: `dueDate` and `returnDate` are not before `borrowDate`; book and member must exist; an active loan (no `returnDate`) needs an available copy; a member cannot hold two active loans of the same book.

**Borrow record response** (`status`, `bookTitle`, `memberName` are read only)
```json
{ "data": { "id": 9, "bookId": 7, "memberId": 3, "borrowDate": "2026-12-27", "dueDate": "2027-01-10", "returnDate": null, "status": "borrowed", "bookTitle": "El Filibusterismo", "memberName": "Jose Reyes", "createdAt": "2026-12-27" } }
```

### GET /borrow-records
Query: `status` (`borrowed` | `returned` | `overdue`), `memberId`, `bookId`, `search` (book title or member name), `page`, `limit`. Newest borrow date first. `200` paginated list; `400` for a bad query value.
`GET /borrow-records?status=overdue&limit=1`
```json
{ "data": [ { "id": 2, "bookId": 2, "memberId": 2, "borrowDate": "2026-12-07", "dueDate": "2026-12-21", "returnDate": null, "status": "overdue", "bookTitle": "The Pragmatic Programmer", "memberName": "Maria Santos", "createdAt": "2026-12-27" } ],
  "pagination": { "page": 1, "limit": 1, "total": 2, "totalPages": 2 } }
```

### GET /borrow-records/:id
`200` Borrow record response. `404` `Borrow record not found`.

### POST /borrow-records
Body: Borrow body. `201` Borrow record response. `400` validation or business rule, for example:
```json
{ "error": { "message": "No copies of this book are available", "details": [ { "field": "bookId", "message": "No copies of this book are available" } ] } }
```

### PUT /borrow-records/:id
Body: Borrow body. `200` Borrow record response. `400` as for POST. `404` unknown id.

### PATCH /borrow-records/:id/return
No body. Sets `returnDate` to today. `200` Borrow record response with `"status": "returned"`. `404` unknown id. `400`:
```json
{ "error": { "message": "This book has already been returned" } }
```
(also `400` `Cannot return a book before its borrow date`).

### DELETE /borrow-records/:id
`204`. `404` unknown id.
