import { Router, type Request, type Response } from "express";
import { pool } from "../db";
import { fieldError, notFound } from "../errors";
import { Filters, likePattern, paginate } from "../query";
import { transaction } from "../transaction";
import type { Book, ItemResponse, ListResponse } from "../types";
import { bookQuerySchema, bookSchema, parseId, validate, validateBody } from "../validation";

// availableCopies is not stored: it is calculated from the active loans.
const SELECT = `
  SELECT b.id, b.title, b.author, b.isbn, b.category,
         b.total_copies AS "totalCopies",
         b.total_copies - (SELECT COUNT(*) FROM borrow_records r
                           WHERE r.book_id = b.id AND r.return_date IS NULL)::int AS "availableCopies",
         b.created_at AS "createdAt"`;
const FROM = "FROM books b";

async function findBook(id: number): Promise<Book> {
  const result = await pool.query<Book>(`${SELECT} ${FROM} WHERE b.id = $1`, [id]);
  const book = result.rows[0];
  if (!book) throw notFound("Book");
  return book;
}

export const booksRouter = Router();

booksRouter.get("/", async (req: Request, res: Response<ListResponse<Book>>) => {
  const { search, category, page, limit } = validate(bookQuerySchema, req.query);
  const filters = new Filters();
  if (search) filters.add("(b.title ILIKE ? OR b.author ILIKE ? OR b.isbn ILIKE ?)", likePattern(search));
  if (category) filters.add("b.category = ?", category);

  res.json(await paginate<Book>({ select: SELECT, from: FROM, filters, orderBy: "b.title, b.id", page, limit }));
});

// Must be declared before "/:id", otherwise "categories" would be read as an id.
booksRouter.get("/categories", async (_req: Request, res: Response<ItemResponse<string[]>>) => {
  const result = await pool.query<{ category: string }>("SELECT DISTINCT category FROM books ORDER BY category");
  res.json({ data: result.rows.map((row) => row.category) });
});

booksRouter.get("/:id", async (req: Request, res: Response<ItemResponse<Book>>) => {
  res.json({ data: await findBook(parseId(req.params.id)) });
});

booksRouter.post("/", async (req: Request, res: Response<ItemResponse<Book>>) => {
  const input = validateBody(bookSchema, req.body);
  const result = await pool.query<{ id: number }>(
    `INSERT INTO books (title, author, isbn, category, total_copies)
     VALUES ($1, $2, $3, $4, $5) RETURNING id`,
    [input.title, input.author, input.isbn, input.category, input.totalCopies],
  );
  res.status(201).json({ data: await findBook(result.rows[0]!.id) });
});

booksRouter.put("/:id", async (req: Request, res: Response<ItemResponse<Book>>) => {
  const id = parseId(req.params.id);
  const input = validateBody(bookSchema, req.body);

  await transaction(async (client) => {
    // FOR UPDATE locks the book so nobody can borrow it while we check.
    const book = await client.query("SELECT id FROM books WHERE id = $1 FOR UPDATE", [id]);
    if (book.rowCount === 0) throw notFound("Book");

    const loans = await client.query<{ count: number }>(
      "SELECT COUNT(*)::int AS count FROM borrow_records WHERE book_id = $1 AND return_date IS NULL",
      [id],
    );
    const activeLoans = loans.rows[0]!.count;
    if (input.totalCopies < activeLoans) {
      throw fieldError("totalCopies", `Total copies cannot be less than the ${activeLoans} copies currently on loan`);
    }

    await client.query(
      `UPDATE books SET title = $1, author = $2, isbn = $3, category = $4, total_copies = $5
       WHERE id = $6`,
      [input.title, input.author, input.isbn, input.category, input.totalCopies, id],
    );
  });

  res.json({ data: await findBook(id) });
});

booksRouter.delete("/:id", async (req: Request, res: Response) => {
  // If the book has borrow records the database refuses (error handler -> 400).
  const result = await pool.query("DELETE FROM books WHERE id = $1", [parseId(req.params.id)]);
  if (result.rowCount === 0) throw notFound("Book");
  res.status(204).end();
});
