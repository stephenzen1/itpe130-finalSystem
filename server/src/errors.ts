import type { FieldError } from "./types";

// Throw this from any route; the error middleware turns it into a JSON response.
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: FieldError[],
  ) {
    super(message);
  }
}

export const badRequest = (message: string, details?: FieldError[]) =>
  new HttpError(400, message, details);

// A 400 that points at one form field.
export const fieldError = (field: string, message: string) =>
  badRequest(message, [{ field, message }]);

export const notFound = (what: string) => new HttpError(404, `${what} not found`);
