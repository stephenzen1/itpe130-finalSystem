import type { BorrowRecord } from "../types";

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong.";
}

// Local date as YYYY-MM-DD (toISOString would give the UTC date).
export function toDateString(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function today(): string {
  return toDateString(new Date());
}

export function daysFromToday(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toDateString(date);
}

// "2026-12-21" -> "Dec 21, 2026". Built from the parts so time zones cannot move the day.
export function formatDate(value: string): string {
  const [year = 0, month = 1, day = 1] = value.slice(0, 10).split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

function countDays(days: number): string {
  return days === 1 ? "1 day" : `${days} days`;
}

// Short note beside the status, e.g. "6 days late" or "Due in 3 days".
export function dueNote(record: Pick<BorrowRecord, "dueDate" | "returnDate">): string {
  if (record.returnDate) return `on ${formatDate(record.returnDate)}`;
  const days = daysBetween(today(), record.dueDate);
  if (days < 0) return `${countDays(-days)} late`;
  if (days === 0) return "Due today";
  return `Due in ${countDays(days)}`;
}
