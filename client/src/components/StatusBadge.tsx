import type { BorrowStatus } from "../types";

export default function StatusBadge({ status }: { status: BorrowStatus }) {
  return <span className={`badge badge-${status}`}>{status}</span>;
}
