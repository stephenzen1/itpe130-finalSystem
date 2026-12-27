import { Link } from "react-router";
import type { BorrowRecord } from "../types";
import DataTable, { type Column } from "./DataTable";
import ReturnButton from "./ReturnButton";
import StatusBadge from "./StatusBadge";

interface BorrowRecordTableProps {
  records: BorrowRecord[];
  onChanged: () => void; // refetch after a record changes
}

export default function BorrowRecordTable({ records, onChanged }: BorrowRecordTableProps) {
  const columns: Column<BorrowRecord>[] = [
    { header: "Book", render: (r) => <Link to={`/books/${r.bookId}`}>{r.bookTitle}</Link> },
    { header: "Member", render: (r) => <Link to={`/members/${r.memberId}`}>{r.memberName}</Link> },
    { header: "Borrowed", render: (r) => r.borrowDate },
    { header: "Due", render: (r) => r.dueDate },
    { header: "Returned", render: (r) => r.returnDate ?? "—" },
    { header: "Status", render: (r) => <StatusBadge status={r.status} /> },
    {
      header: "Actions",
      render: (r) => (
        <div className="actions">
          <Link to={`/borrow-records/${r.id}`} className="button">
            View
          </Link>
          {r.status !== "returned" && <ReturnButton recordId={r.id} onReturned={onChanged} />}
        </div>
      ),
    },
  ];

  return <DataTable columns={columns} rows={records} />;
}
