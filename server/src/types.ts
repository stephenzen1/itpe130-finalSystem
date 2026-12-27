// ----- Entities (what the API returns) -----
export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  category: string;
  totalCopies: number;
  availableCopies: number; // computed: totalCopies - active loans
  createdAt: string; // "YYYY-MM-DD"
}

export interface Member {
  id: number;
  name: string;
  email: string;
  studentId: string;
  phone: string | null;
  createdAt: string;
}

export type BorrowStatus = "borrowed" | "returned" | "overdue";

export interface BorrowRecord {
  id: number;
  bookId: number;
  memberId: number;
  borrowDate: string;
  dueDate: string;
  returnDate: string | null;
  status: BorrowStatus; // computed from the dates
  bookTitle: string;
  memberName: string;
  createdAt: string;
}

export interface Stats {
  totalBooks: number;
  totalMembers: number;
  activeLoans: number;
  overdueLoans: number;
}

// ----- Request bodies (POST and PUT) -----
export interface BookInput {
  title: string;
  author: string;
  isbn: string;
  category: string;
  totalCopies: number;
}

export interface MemberInput {
  name: string;
  email: string;
  studentId: string;
  phone: string | null;
}

export interface BorrowInput {
  bookId: number;
  memberId: number;
  borrowDate: string;
  dueDate: string;
  returnDate: string | null;
}

// ----- Responses -----
export interface ItemResponse<T> {
  data: T;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ListResponse<T> {
  data: T[];
  pagination: Pagination;
}

export interface FieldError {
  field: string;
  message: string;
}

export interface ErrorResponse {
  error: {
    message: string;
    details?: FieldError[];
  };
}
