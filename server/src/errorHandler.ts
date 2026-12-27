// The single place where errors become HTTP responses.
import type { NextFunction, Request, Response } from "express";
import { DatabaseError } from "pg";
import { HttpError } from "./errors";
import type { ErrorResponse, FieldError } from "./types";

// Database unique constraint name -> the request field it belongs to.
const uniqueFields: Record<string, FieldError> = {
  books_isbn_unique: { field: "isbn", message: "A book with this ISBN already exists" },
  members_email_key: { field: "email", message: "A member with this email already exists" },
  members_student_id_key: { field: "studentId", message: "A member with this student ID already exists" },
  one_active_loan_per_book: { field: "bookId", message: "This member already has an active loan of this book" },
};

function toHttpError(error: unknown): HttpError {
  if (error instanceof HttpError) return error;

  if (error instanceof DatabaseError) {
    // 23505 = unique value already used
    const duplicate = uniqueFields[error.constraint ?? ""];
    if (error.code === "23505" && duplicate) {
      return new HttpError(400, duplicate.message, [duplicate]);
    }
    // 23001 / 23503 = foreign key: the row is still referenced by borrow records
    if (error.code === "23001" || error.code === "23503") {
      return new HttpError(400, "Cannot delete: this record still has borrow records");
    }
    // 22021 = text containing a character PostgreSQL cannot store (e.g. \u0000)
    if (error.code === "22021") {
      return new HttpError(400, "Text contains an invalid character");
    }
  }

  // Errors from express.json() carry a 4xx status.
  if (error instanceof Error && "type" in error && "status" in error) {
    if (error.type === "entity.parse.failed") {
      return new HttpError(400, "Request body is not valid JSON");
    }
    if (typeof error.status === "number" && error.status < 500) {
      return new HttpError(error.status, error.message);
    }
  }

  console.error(error); // full details stay in the server log only
  return new HttpError(500, "Internal server error");
}

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response<ErrorResponse>,
  next: NextFunction,
): void {
  if (res.headersSent) {
    next(error);
    return;
  }
  const { status, message, details } = toHttpError(error);
  res.status(status).json({ error: details ? { message, details } : { message } });
}
