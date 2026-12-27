import { Router, type Request, type Response } from "express";
import { pool } from "../db";
import type { ItemResponse, Stats } from "../types";

export const statsRouter = Router();

statsRouter.get("/", async (_req: Request, res: Response<ItemResponse<Stats>>) => {
  const result = await pool.query<Stats>(`
    SELECT (SELECT COUNT(*) FROM books)::int AS "totalBooks",
           (SELECT COUNT(*) FROM members)::int AS "totalMembers",
           (SELECT COUNT(*) FROM borrow_records WHERE return_date IS NULL)::int AS "activeLoans",
           (SELECT COUNT(*) FROM borrow_records
             WHERE return_date IS NULL AND due_date < CURRENT_DATE)::int AS "overdueLoans"`);
  res.json({ data: result.rows[0]! });
});
