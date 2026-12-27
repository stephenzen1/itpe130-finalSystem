// Client-side rules. The server checks the same things again.
import type { FormErrors } from "../hooks/useForm";

export interface BookFormValues {
  title: string;
  author: string;
  isbn: string;
  category: string;
  totalCopies: string; // inputs give strings; converted before sending
}

export interface MemberFormValues {
  name: string;
  email: string;
  studentId: string;
  phone: string;
}

export interface BorrowFormValues {
  bookId: string;
  memberId: string;
  borrowDate: string;
  dueDate: string;
  returnDate: string;
}

const REQUIRED = "This field is required.";

export function validateBook(values: BookFormValues): FormErrors<BookFormValues> {
  const errors: FormErrors<BookFormValues> = {};
  if (!values.title.trim()) errors.title = REQUIRED;
  if (!values.author.trim()) errors.author = REQUIRED;
  if (!values.category.trim()) errors.category = REQUIRED;

  const isbn = values.isbn.trim();
  const digits = isbn.replace(/-/g, "");
  if (!isbn) errors.isbn = REQUIRED;
  else if (!/^(\d{10}|\d{13})$/.test(digits)) {
    errors.isbn = "ISBN must have 10 or 13 digits (hyphens allowed).";
  }

  const copies = Number(values.totalCopies);
  if (!values.totalCopies.trim()) errors.totalCopies = REQUIRED;
  else if (!Number.isInteger(copies) || copies < 1) {
    errors.totalCopies = "Enter a whole number of at least 1.";
  }
  return errors;
}

export function validateMember(values: MemberFormValues): FormErrors<MemberFormValues> {
  const errors: FormErrors<MemberFormValues> = {};
  if (!values.name.trim()) errors.name = REQUIRED;
  if (!values.studentId.trim()) errors.studentId = REQUIRED;

  const email = values.email.trim();
  if (!email) errors.email = REQUIRED;
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Enter a valid email address.";
  return errors;
}

export function validateBorrow(values: BorrowFormValues): FormErrors<BorrowFormValues> {
  const errors: FormErrors<BorrowFormValues> = {};
  if (!values.bookId) errors.bookId = "Choose a book.";
  if (!values.memberId) errors.memberId = "Choose a member.";
  if (!values.borrowDate) errors.borrowDate = REQUIRED;
  if (!values.dueDate) errors.dueDate = REQUIRED;

  // YYYY-MM-DD strings compare correctly as text.
  if (values.borrowDate && values.dueDate && values.dueDate < values.borrowDate) {
    errors.dueDate = "Due date cannot be before the borrow date.";
  }
  if (values.borrowDate && values.returnDate && values.returnDate < values.borrowDate) {
    errors.returnDate = "Return date cannot be before the borrow date.";
  }
  return errors;
}
