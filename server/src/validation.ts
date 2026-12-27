// All input validation (Zod). Each schema is typed against an interface in types.ts.
import { z } from "zod";
import { badRequest } from "./errors";
import type { BookInput, BorrowInput, MemberInput } from "./types";

const MAX_INT = 2147483647; // largest PostgreSQL INTEGER

const text = (label: string) =>
  z
    .string({ error: `${label} is required and must be text` })
    .trim()
    .min(1, `${label} is required`)
    .max(200, `${label} must be at most 200 characters`);

const id = (label: string) =>
  z
    .int({ error: `${label} is required and must be a whole number` })
    .min(1, `${label} must be a positive number`)
    .max(MAX_INT, `${label} is too large`);

const date = (label: string) =>
  z.iso.date({ error: `${label} must be a real date in YYYY-MM-DD format` });

export const bookSchema: z.ZodType<BookInput> = z.object({
  title: text("Title"),
  author: text("Author"),
  isbn: text("ISBN").refine((value) => {
    const digits = value.replaceAll("-", "");
    return /^[0-9-]+$/.test(value) && (digits.length === 10 || digits.length === 13);
  }, "ISBN must have 10 or 13 digits (hyphens allowed)"),
  category: text("Category"),
  totalCopies: z
    .int({ error: "Total copies is required and must be a whole number" })
    .min(1, "Total copies must be at least 1")
    .max(10000, "Total copies must be at most 10000"),
});

export const memberSchema: z.ZodType<MemberInput> = z.object({
  name: text("Name"),
  // saved in lowercase so "A@x.com" and "a@x.com" count as the same email
  email: text("Email").toLowerCase().pipe(z.email("Email is not a valid email address")),
  studentId: text("Student ID"),
  // phone is optional: missing, null or "" are all saved as null
  phone: z
    .string({ error: "Phone must be text" })
    .trim()
    .max(30, "Phone must be at most 30 characters")
    .nullish()
    .transform((value) => value || null),
});

export const borrowSchema: z.ZodType<BorrowInput> = z
  .object({
    bookId: id("Book"),
    memberId: id("Member"),
    borrowDate: date("Borrow date"),
    dueDate: date("Due date"),
    returnDate: date("Return date")
      .nullish()
      .transform((value) => value ?? null),
  })
  // "YYYY-MM-DD" strings can be compared directly
  .refine((b) => b.dueDate >= b.borrowDate, {
    path: ["dueDate"],
    message: "Due date cannot be before the borrow date",
  })
  .refine((b) => b.returnDate === null || b.returnDate >= b.borrowDate, {
    path: ["returnDate"],
    message: "Return date cannot be before the borrow date",
  });

// ----- Query strings -----
// An empty value such as ?search= means "not given".
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === "" ? undefined : value), schema.optional());

const wholeNumber = (label: string, max: number) =>
  z.coerce
    .number({ error: `${label} must be a number` })
    .int(`${label} must be a whole number`)
    .min(1, `${label} must be at least 1`)
    .max(max, `${label} must be at most ${max}`);

const pageFields = {
  search: optional(z.string({ error: "search must be a single value" }).trim()),
  page: optional(wholeNumber("page", 1000000)),
  limit: optional(wholeNumber("limit", 100)),
};

export const bookQuerySchema = z.object({
  ...pageFields,
  category: optional(z.string({ error: "category must be a single value" }).trim()),
});

export const memberQuerySchema = z.object(pageFields);

export const borrowQuerySchema = z.object({
  ...pageFields,
  status: optional(
    z.enum(["borrowed", "returned", "overdue"], {
      error: "status must be borrowed, returned or overdue",
    }),
  ),
  memberId: optional(wholeNumber("memberId", MAX_INT)),
  bookId: optional(wholeNumber("bookId", MAX_INT)),
});

// Checks the data and either returns it typed, or throws a 400 with field errors.
export function validate<T>(schema: z.ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (result.success) return result.data;

  const details = result.error.issues.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message,
  }));
  throw badRequest("Validation failed", details);
}

// For POST/PUT: the body must be a JSON object.
export function validateBody<T>(schema: z.ZodType<T>, body: unknown): T {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw badRequest("Request body must be a JSON object (Content-Type: application/json)");
  }
  return validate(schema, body);
}

// The :id part of a URL must be a positive whole number.
export function parseId(value: unknown): number {
  const number = Number(value);
  if (typeof value !== "string" || !/^\d+$/.test(value) || number < 1 || number > MAX_INT) {
    throw badRequest("Invalid id: it must be a positive whole number");
  }
  return number;
}
