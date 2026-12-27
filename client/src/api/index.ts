// The only place in the app that talks to the backend.
import type {
  Book,
  BookInput,
  BorrowInput,
  BorrowRecord,
  Member,
  MemberInput,
  Paginated,
  Stats,
} from "../types";
import { request, requestAll, requestData, toQuery, type QueryParams } from "./http";

export { ApiError } from "./http";

export const getStats = () => requestData<Stats>("/stats");

export const booksApi = {
  list: (params: QueryParams) => request<Paginated<Book>>(`/books${toQuery(params)}`),
  all: () => requestAll<Book>("/books"),
  categories: () => requestData<string[]>("/books/categories"),
  get: (id: string) => requestData<Book>(`/books/${encodeURIComponent(id)}`),
  create: (input: BookInput) => requestData<Book>("/books", "POST", input),
  update: (id: number, input: BookInput) => requestData<Book>(`/books/${id}`, "PUT", input),
  remove: (id: number) => request<void>(`/books/${id}`, "DELETE"),
};

export const membersApi = {
  list: (params: QueryParams) => request<Paginated<Member>>(`/members${toQuery(params)}`),
  all: () => requestAll<Member>("/members"),
  get: (id: string) => requestData<Member>(`/members/${encodeURIComponent(id)}`),
  borrowRecords: (id: string) =>
    requestData<BorrowRecord[]>(`/members/${encodeURIComponent(id)}/borrow-records`),
  create: (input: MemberInput) => requestData<Member>("/members", "POST", input),
  update: (id: number, input: MemberInput) => requestData<Member>(`/members/${id}`, "PUT", input),
  remove: (id: number) => request<void>(`/members/${id}`, "DELETE"),
};

export const borrowRecordsApi = {
  list: (params: QueryParams) =>
    request<Paginated<BorrowRecord>>(`/borrow-records${toQuery(params)}`),
  get: (id: string) => requestData<BorrowRecord>(`/borrow-records/${encodeURIComponent(id)}`),
  create: (input: BorrowInput) => requestData<BorrowRecord>("/borrow-records", "POST", input),
  update: (id: number, input: BorrowInput) =>
    requestData<BorrowRecord>(`/borrow-records/${id}`, "PUT", input),
  markReturned: (id: number) =>
    requestData<BorrowRecord>(`/borrow-records/${id}/return`, "PATCH"),
  remove: (id: number) => request<void>(`/borrow-records/${id}`, "DELETE"),
};
