// Shapes of the data sent to and received from the API.

export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  category: string;
  totalCopies: number;
  availableCopies: number; // computed by the server
  createdAt: string;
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
  borrowDate: string; // YYYY-MM-DD
  dueDate: string;
  returnDate: string | null;
  status: BorrowStatus; // computed by the server
  bookTitle: string;
  memberName: string;
  createdAt: string;
}

export type BookInput = Pick<Book, "title" | "author" | "isbn" | "category" | "totalCopies">;
export type MemberInput = Pick<Member, "name" | "email" | "studentId" | "phone">;
export type BorrowInput = Pick<
  BorrowRecord,
  "bookId" | "memberId" | "borrowDate" | "dueDate" | "returnDate"
>;

export interface Stats {
  totalBooks: number;
  totalMembers: number;
  activeLoans: number;
  overdueLoans: number;
}

export interface Paginated<T> {
  data: T[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface FieldError {
  field: string;
  message: string;
}
