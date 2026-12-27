# Defense Guide

Read this together and open each file while reading. You are graded on explaining **and changing** your own code.

## 1. Who explains what (confirm this split)

| Stephen | Jericho Angelo |
|---|---|
| `server/src/app.ts`, `index.ts`, `config.ts`, `db.ts`, `transaction.ts` | `server/src/validation.ts`, `errorHandler.ts`, `errors.ts`, `query.ts`, `types.ts` |
| `server/src/routes/books.ts`, `borrowRecords.ts`, `stats.ts` | `server/src/routes/members.ts` |
| `server/db/schema.sql`, `seed.ts`, `setup.ts`, `start.ts` | `client/src/api/`, `hooks/`, `components/`, `utils/` |
| `client/src/App.tsx`, `pages/Dashboard.tsx`, `pages/books/` | `client/src/pages/members/`, `pages/borrowRecords/` |

**Commits:** the instructor checks GitHub history. Each of you should understand, then commit and push, your own files from your own account over several days.

## 2. From button click to database: creating a book

1. **Page:** `client/src/pages/books/BookFormPages.tsx` (`NewBook`) shows `BookForm.tsx`.
2. **Click "Create book":** the submit button in `components/FormActions.tsx` submits the form.
3. **Client validation:** `hooks/useForm.ts` `handleSubmit` calls `validateBook` in `utils/validation.ts`. If there are errors, they appear beside the fields and nothing is sent.
4. **API module:** `booksApi.create` in `client/src/api/index.ts` calls `request` in `api/http.ts`, which runs `fetch` with `POST`, a JSON body and the base URL from `VITE_API_URL`.
5. **Express:** `server/src/app.ts` applies `cors` and `express.json()`, then sends `/api/books` to `booksRouter`.
6. **Route:** `routes/books.ts` `booksRouter.post` calls `validateBody(bookSchema, req.body)` (`validation.ts`).
7. **Database:** `pool.query` runs `INSERT ... VALUES ($1..$5) RETURNING id`. The values are parameters, so SQL injection is not possible. `findBook` then selects the new row, including `availableCopies`.
8. **Response:** `201` with `{ "data": book }`.
9. **Back in React:** the page navigates to `/books/:id`, and `BookDetails.tsx` loads fresh data with `useFetch`.

**If something is wrong:** the route throws, Express 5 passes errors from `async` handlers to `errorHandler.ts`, it answers `400` with `details`, `useForm` puts each message beside its field.

### Extra step for a borrow record
`routes/borrowRecords.ts` runs inside `transaction()`: `BEGIN`, lock the book row (`SELECT ... FOR UPDATE`), check the rules (`checkLoanRules`), `INSERT`, `COMMIT`. Any error causes `ROLLBACK`. The lock stops two people from taking the last copy at the same moment.

## 3. Why each status code

| Code | Used for | Why |
|---|---|---|
| 200 | GET, PUT, PATCH | Success, with data |
| 201 | POST | A new record was created |
| 204 | DELETE | Success, nothing to send back |
| 400 | Bad input, bad id, bad JSON, duplicate, business rule, delete blocked | The client must change the request |
| 404 | Unknown record or route | The thing asked for does not exist |
| 500 | Anything unexpected | Server fault; details are logged, not sent to the client |

- A missing book in `POST /borrow-records` is **400**, not 404: the URL is fine, the body has a wrong value.
- A duplicate ISBN could also be 409. We use 400 because the assignment's list of codes is 200, 201, 204, 400, 404, 500.
- `PUT` replaces the whole record. `PATCH /return` changes only the return date.

## 4. Likely questions

**How are the entities connected?** `borrow_records.book_id` and `member_id` are foreign keys (`db/schema.sql`). The API joins the tables to return `bookTitle` and `memberName` (`BORROW_SELECT`, `BORROW_FROM`), and offers `GET /members/:id/borrow-records` and `?bookId=`.

**Show the type for this entity.** `Book` in `server/src/types.ts` and `client/src/types.ts`.

**What if a field has the wrong type?** TypeScript only checks our code when compiling; it cannot check data arriving over the network. Zod checks at run time, so `"totalCopies": "3"` gets `400` "Total copies is required and must be a whole number".

**Why validate on both sides?** The client gives quick feedback. The server protects the data, because Postman can skip the client.

**Why are `availableCopies` and `status` not columns?** They are calculated from the loans and dates, so they can never become out of date.

**How does search and pagination work?** `query.ts`: `Filters` builds the `WHERE` with `$1, $2`; `paginate` runs a `COUNT(*)`, then the page using `LIMIT` and `OFFSET = (page - 1) * limit`.

**What is CORS and why is it needed?** The client runs on port 5173 and the API on 4000, which the browser treats as different origins. `app.ts` allows only `CLIENT_ORIGIN`.

**What is in `.env` and why not commit it?** Port, database URL and client origin; it may contain passwords. `.env.example` shows the names.

**Why does `/books/categories` come before `/books/:id`?** Express matches routes in order; otherwise "categories" would be read as an id.

**How does the list refresh after a delete?** `DeleteButton` calls `onDeleted`, which calls `reload()` from `useFetch` or changes the page.

**Why does `useFetch` have `ignore`?** So a slow, old request cannot overwrite the result of a newer one.

**What happens if the server is off?** `fetch` fails, `http.ts` throws "Cannot reach the server...", and the page shows it with **Try again**.

**Where do dates get handled?** `db.ts` keeps `DATE` values as `"YYYY-MM-DD"` text, so time zones cannot move them by a day.

## 5. Small live changes to practise

Practise each, then undo it. `npm run dev` reloads by itself. Run `npm run typecheck` in the folder you changed.

| Change | File and edit | Show it |
|---|---|---|
| Name needs at least 2 letters | `server/src/validation.ts`, `memberSchema`: `name: text("Name").min(2, "Name must be at least 2 characters"),` | Add a member named "A": server message appears under Name |
| Same rule on the client | `client/src/utils/validation.ts`, `validateMember`: add `else if (values.name.trim().length < 2) errors.name = "At least 2 characters.";` after the name check | Message appears without a request |
| Lower the copy limit | `server/src/validation.ts`, `bookSchema`: `.max(10000, ...)` to `.max(50, "Total copies must be at most 50")` | Save a book with 51 copies |
| Default loan is 7 days | `client/src/pages/borrowRecords/BorrowFormPages.tsx`: `daysFromToday(14)` to `daysFromToday(7)` | Open New borrow record |
| 5 books per page | `client/src/pages/books/BookList.tsx`: `limit: 10` to `limit: 5` | Books list now has 2 pages |
| Also search by category | `server/src/routes/books.ts`: add `OR b.category ILIKE ?` inside the search condition | Search "science" |

### Bigger change: add an optional "publisher" field to books
1. Database: add `ALTER TABLE books ADD COLUMN IF NOT EXISTS publisher TEXT NOT NULL DEFAULT '';` at the end of `server/db/schema.sql`, then `npm run db:setup`.
2. `server/src/types.ts`: add `publisher: string;` to `Book` and `BookInput`.
3. `server/src/validation.ts`: add `publisher: z.string().trim().max(200).default(""),` to `bookSchema`.
4. `server/src/routes/books.ts`: add `b.publisher` to `SELECT`, and the column and value to `INSERT` and `UPDATE` (renumber the `$` parameters).
5. `client/src/types.ts`: same as step 2.
6. `client/src/utils/validation.ts`: add `publisher: string;` to `BookFormValues`.
7. `client/src/pages/books/BookFormPages.tsx`: add `publisher` to `emptyBook` and to the edit form's `initial`.
8. `BookForm.tsx`: add `publisher: v.publisher.trim()` to the saved object and a new `FormField`.
9. `BookDetails.tsx`: show it.

TypeScript errors will point to most places you miss (SQL strings are not checked).

## 6. Demo day checklist
- [ ] Laptop charged; `npm install` already done (no internet needed afterwards)
- [ ] Three terminals: `npm run db`, `npm run dev` (server), `npm run dev` (client)
- [ ] `npm run seed` just before presenting
- [ ] Postman open with the collection imported
- [ ] Browser zoom readable from the back of the room
- [ ] Rehearse once with a timer (target: 10 minutes)

## 7. Confirm before submitting
- [ ] Replace `Stephen`, `Jericho Angelo`, `[Group No.]`, `[Year & Section]` in `README.md`, `docs/PROPOSAL.md`, `docs/DEFENSE_GUIDE.md` and `docs/presentation.html`, then make the PDF again: open the HTML in Edge or Chrome, Print, Save as PDF, margins **None**, background graphics **on**.
- [ ] Agree on the task split (section 1) and change the documents if you divide the work differently.
- [ ] Slide 9 lists technical problems that came up while building this code. Present only what you understand, and replace any with problems your group really faced.
- [ ] Rehearse: planned time is 9:55 (slides 5:05, demo 4:50), which leaves little spare time.
- [ ] Create the GitHub repository, commit your own parts, and share it with the instructor.
- [ ] Each member submits the peer evaluation form individually.
