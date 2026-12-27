import type { FieldError, Paginated } from "../types";

const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000/api";

// Every failed request becomes an ApiError, so pages handle errors in one way.
export class ApiError extends Error {
  status: number; // 0 means the server could not be reached
  details: FieldError[];

  constructor(message: string, status: number, details: FieldError[] = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

interface ErrorBody {
  error?: { message?: string; details?: FieldError[] };
}

export type QueryParams = Record<string, string | number | undefined>;

export function toQuery(params: QueryParams): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  const text = query.toString();
  return text ? `?${text}` : "";
}

export async function request<T>(path: string, method = "GET", body?: object): Promise<T> {
  let response: Response;
  try {
    response = await fetch(BASE_URL + path, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("Cannot reach the server. Check that the API is running.", 0);
  }

  if (response.status === 204) return undefined as T; // DELETE has no body

  const json: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const error = (json as ErrorBody | null)?.error;
    throw new ApiError(
      error?.message ?? `Request failed (${response.status})`,
      response.status,
      error?.details,
    );
  }
  if (json === null) {
    throw new ApiError("The server sent an unreadable response.", response.status);
  }
  return json as T;
}

// For endpoints that answer with { data: ... }
export async function requestData<T>(path: string, method = "GET", body?: object): Promise<T> {
  const result = await request<{ data: T }>(path, method, body);
  return result.data;
}

// Reads every page of a list. Used to fill the dropdowns in the borrow form.
export async function requestAll<T>(path: string): Promise<T[]> {
  const items: T[] = [];
  let page = 1;
  let totalPages = 1;
  while (page <= totalPages) {
    const result = await request<Paginated<T>>(path + toQuery({ page, limit: 100 }));
    items.push(...result.data);
    totalPages = result.pagination.totalPages;
    page++;
  }
  return items;
}
