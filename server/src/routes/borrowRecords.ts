import { Router, type Request, type Response } from "express";
import type { PoolClient } from "pg";
import { pool } from "../db";
import { badRequest, fieldError, notFound } from "../errors";
import { Filters, likePattern, paginate } from "../query";
import { transaction } from "../transaction";
import type { BorrowInput, BorrowRecord, BorrowStatus, ItemResponse, ListResponse } from "../types";
import { borrowQuerySchema, borrowSchema, parseId, validate, validateBody } from "../validation";

// status is not stored: it is worked out from the dates every time.
export const BORROW_SELECT = `
  SELECT r.id, r.book_id AS "bookId", r.member_id AS "memberId",
         r.borrow_date AS "borrowDate", r.due_date AS "dueDate", r.return_date AS "returnDate",
         CASE WHEN r.return_date IS NOT NULL THEN 'returned'
              WHEN r.due_date < CURRENT_DATE THEN 'overdue'
              ELSE 'borrowed' END AS status,
         b.title AS "bookTitle", m.name AS "memberName", r.created_at AS "createdAt"`;

// JOINs bring in the book title and member name.
export const BORROW_FROM = `
  FROM borrow_records r
  JOIN books b ON b.id = r.book_id
  JOIN members m ON m.id = r.member_id`;

const statusConditions: Record<BorrowStatus, string> = {
  returned: "r.return_date IS NOT NULL",
  overdue: "r.return_date IS NULL AND r.due_date < CURRENT_DATE",
  borrowed: "r.return_date IS NULL AND r.due_date >= CURRENT_DATE",
};

async function findRecord(id: number): Promise<BorrowRecord> {
  const result = await pool.query<BorrowRecord>(`${BORROW_SELECT} ${BORROW_FROM} WHERE r.id = $1`, [id]);
  const record = result.rows[0];
  if (!record) throw notFound("Borrow record");
  return record;
}

// Business rules shared by POST and PUT. recordId is the record being edited
// (0 for a new one), so that it is not counted against itself.
async function checkLoanRules(client: PoolClient, input: BorrowInput, recordId: number): Promise<void> {
  // Lock the book so two people cannot take the last copy at the same moment.
  const books = await client.query<{ total_copies: number }>(
    "SELECT total_copies FROM books WHERE id = $1 FOR UPDATE",
    [input.bookId],
  );
  const book = books.rows[0];
  if (!book) throw fieldError("bookId", "Selected book does not exist");

  const member = await client.query("SELECT id FROM members WHERE id = $1", [input.memberId]);
  if (member.rowCount === 0) throw fieldError("memberId", "Selected member does not exist");

  if (input.returnDate !== null) return; // already returned: no copy is taken

  const loans = await client.query<{ total: number; mine: number }>(
    `SELECT COUNT(*)::int AS total,
            COUNT(*) FILTER (WHERE member_id = $2)::int AS mine
     FROM borrow_records
     WHERE book_id = $1 AND return_date IS NULL AND id <> $3`,
    [input.bookId, input.memberId, recordId],
  );
  const { total, mine } = loans.rows[0]!;
  if (mine > 0) throw fieldError("bookId", "This member already has an active loan of this book");
  if (total >= book.total_copies) throw fieldError("bookId", "No copies of this book are available");
}

export const borrowRecordsRouter = Router();

borrowRecordsRouter.get("/", async (req: Request, res: Response<ListResponse<BorrowRecord>>) => {
  const { search, status, memberId, bookId, page, limit } = validate(borrowQuerySchema, req.query);
  const filters = new Filters();
  if (search) filters.add("(b.title ILIKE ? OR m.name ILIKE ?)", likePattern(search));
  if (status) filters.addRaw(statusConditions[status]);
  if (memberId) filters.add("r.member_id = ?", memberId);
  if (bookId) filters.add("r.book_id = ?", bookId);

  res.json(
    await paginate<BorrowRecord>({
      select: BORROW_SELECT,
      from: BORROW_FROM,
      filters,
      orderBy: "r.borrow_date DESC, r.id DESC",
      page,
      limit,
    }),
  );
});

borrowRecordsRouter.get("/:id", async (req: Request, res: Response<ItemResponse<BorrowRecord>>) => {
  res.json({ data: await findRecord(parseId(req.params.id)) });
});

borrowRecordsRouter.post("/", async (req: Request, res: Response<ItemResponse<BorrowRecord>>) => {
  const input = validateBody(borrowSchema, req.body);

  const id = await transaction(async (client) => {
    await checkLoanRules(client, input, 0);
    const result = await client.query<{ id: number }>(
      `INSERT INTO borrow_records (book_id, member_id, borrow_date, due_date, return_date)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [input.bookId, input.memberId, input.borrowDate, input.dueDate, input.returnDate],
    );
    return result.rows[0]!.id;
  });

  res.status(201).json({ data: await findRecord(id) });
});

borrowRecordsRouter.put("/:id", async (req: Request, res: Response<ItemResponse<BorrowRecord>>) => {
  const id = parseId(req.params.id);
  const input = validateBody(borrowSchema, req.body);

  await transaction(async (client) => {
    const existing = await client.query("SELECT id FROM borrow_records WHERE id = $1 FOR UPDATE", [id]);
    if (existing.rowCount === 0) throw notFound("Borrow record");

    await checkLoanRules(client, input, id);
    await client.query(
      `UPDATE borrow_records
       SET book_id = $1, member_id = $2, borrow_date = $3, due_date = $4, return_date = $5
       WHERE id = $6`,
      [input.bookId, input.memberId, input.borrowDate, input.dueDate, input.returnDate, id],
    );
  });

  res.json({ data: await findRecord(id) });
});

// Shortcut for "the member brought the book back today".
borrowRecordsRouter.patch("/:id/return", async (req: Request, res: Response<ItemResponse<BorrowRecord>>) => {
  const id = parseId(req.params.id);
  const result = await pool.query(
    `UPDATE borrow_records SET return_date = CURRENT_DATE
     WHERE id = $1 AND return_date IS NULL AND borrow_date <= CURRENT_DATE`,
    [id],
  );
  if (result.rowCount === 0) {
    const record = await findRecord(id); // 404 if unknown
    throw badRequest(
      record.returnDate
        ? "This book has already been returned"
        : "Cannot return a book before its borrow date",
    );
  }
  res.json({ data: await findRecord(id) });
});

borrowRecordsRouter.delete("/:id", async (req: Request, res: Response) => {
  const result = await pool.query("DELETE FROM borrow_records WHERE id = $1", [parseId(req.params.id)]);
  if (result.rowCount === 0) throw notFound("Borrow record");
  res.status(204).end();
});
