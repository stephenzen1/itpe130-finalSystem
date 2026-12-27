import { Router, type Request, type Response } from "express";
import { pool } from "../db";
import { notFound } from "../errors";
import { Filters, likePattern, paginate } from "../query";
import type { BorrowRecord, ItemResponse, ListResponse, Member } from "../types";
import { memberQuerySchema, memberSchema, parseId, validate, validateBody } from "../validation";
import { BORROW_FROM, BORROW_SELECT } from "./borrowRecords";

const COLUMNS = `id, name, email, student_id AS "studentId", phone, created_at AS "createdAt"`;

async function findMember(id: number): Promise<Member> {
  const result = await pool.query<Member>(`SELECT ${COLUMNS} FROM members WHERE id = $1`, [id]);
  const member = result.rows[0];
  if (!member) throw notFound("Member");
  return member;
}

export const membersRouter = Router();

membersRouter.get("/", async (req: Request, res: Response<ListResponse<Member>>) => {
  const { search, page, limit } = validate(memberQuerySchema, req.query);
  const filters = new Filters();
  if (search) filters.add("(name ILIKE ? OR email ILIKE ? OR student_id ILIKE ?)", likePattern(search));

  res.json(
    await paginate<Member>({
      select: `SELECT ${COLUMNS}`,
      from: "FROM members",
      filters,
      orderBy: "name, id",
      page,
      limit,
    }),
  );
});

membersRouter.get("/:id", async (req: Request, res: Response<ItemResponse<Member>>) => {
  res.json({ data: await findMember(parseId(req.params.id)) });
});

// The "one" side of the relationship: all borrow records of one member.
membersRouter.get("/:id/borrow-records", async (req: Request, res: Response<ItemResponse<BorrowRecord[]>>) => {
  const member = await findMember(parseId(req.params.id)); // 404 if unknown
  const result = await pool.query<BorrowRecord>(
    `${BORROW_SELECT} ${BORROW_FROM} WHERE r.member_id = $1 ORDER BY r.borrow_date DESC, r.id DESC`,
    [member.id],
  );
  res.json({ data: result.rows });
});

membersRouter.post("/", async (req: Request, res: Response<ItemResponse<Member>>) => {
  const input = validateBody(memberSchema, req.body);
  const result = await pool.query<Member>(
    `INSERT INTO members (name, email, student_id, phone)
     VALUES ($1, $2, $3, $4) RETURNING ${COLUMNS}`,
    [input.name, input.email, input.studentId, input.phone],
  );
  res.status(201).json({ data: result.rows[0]! });
});

membersRouter.put("/:id", async (req: Request, res: Response<ItemResponse<Member>>) => {
  const id = parseId(req.params.id);
  const input = validateBody(memberSchema, req.body);
  const result = await pool.query<Member>(
    `UPDATE members SET name = $1, email = $2, student_id = $3, phone = $4
     WHERE id = $5 RETURNING ${COLUMNS}`,
    [input.name, input.email, input.studentId, input.phone, id],
  );
  const member = result.rows[0];
  if (!member) throw notFound("Member");
  res.json({ data: member });
});

membersRouter.delete("/:id", async (req: Request, res: Response) => {
  // If the member has borrow records the database refuses (error handler -> 400).
  const result = await pool.query("DELETE FROM members WHERE id = $1", [parseId(req.params.id)]);
  if (result.rowCount === 0) throw notFound("Member");
  res.status(204).end();
});
