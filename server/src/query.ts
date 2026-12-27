// Small helpers for search and pagination.
import type { QueryResultRow } from "pg";
import { pool } from "./db";
import type { ListResponse } from "./types";

// Collects WHERE conditions. Values are never glued into the SQL text:
// each one becomes a $1, $2... parameter (this prevents SQL injection).
export class Filters {
  private conditions: string[] = [];
  readonly values: unknown[] = [];

  // Use "?" in the condition where the value goes.
  add(condition: string, value: unknown): void {
    this.values.push(value);
    this.conditions.push(condition.replaceAll("?", `$${this.values.length}`));
  }

  // A condition with no user value.
  addRaw(condition: string): void {
    this.conditions.push(condition);
  }

  where(): string {
    return this.conditions.length ? `WHERE ${this.conditions.join(" AND ")}` : "";
  }
}

// "%text%" for ILIKE, treating % and _ typed by the user as normal characters.
export const likePattern = (search: string) => `%${search.replace(/[\\%_]/g, "\\$&")}%`;

// Runs a list query twice: once to count all matches, once to fetch one page.
export async function paginate<T extends QueryResultRow>(options: {
  select: string;
  from: string;
  filters: Filters;
  orderBy: string;
  page?: number | undefined;
  limit?: number | undefined;
}): Promise<ListResponse<T>> {
  const { select, from, filters, orderBy, page = 1, limit = 10 } = options;
  const where = filters.where();
  const n = filters.values.length;

  const count = await pool.query<{ total: number }>(
    `SELECT COUNT(*)::int AS total ${from} ${where}`,
    filters.values,
  );
  const rows = await pool.query<T>(
    `${select} ${from} ${where} ORDER BY ${orderBy} LIMIT $${n + 1} OFFSET $${n + 2}`,
    [...filters.values, limit, (page - 1) * limit],
  );

  const total = count.rows[0]?.total ?? 0;
  return {
    data: rows.rows,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}
