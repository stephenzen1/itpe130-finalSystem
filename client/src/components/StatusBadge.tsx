import type { BorrowStatus } from "../types";

const labels: Record<BorrowStatus, string> = {
  borrowed: "Borrowed",
  overdue: "Overdue",
  returned: "Returned",
};

export default function StatusBadge({ status }: { status: BorrowStatus }) {
  return <span className={`status status-${status}`}>{labels[status]}</span>;
}
