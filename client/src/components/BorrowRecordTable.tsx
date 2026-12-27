import { Link } from "react-router";
import type { BorrowRecord } from "../types";
import { dueNote, formatDate } from "../utils/format";
import DataTable, { type Column } from "./DataTable";
import ReturnButton from "./ReturnButton";
import StatusBadge from "./StatusBadge";

interface BorrowRecordTableProps {
  records: BorrowRecord[];
  onChanged: () => void; // refetch after a record changes
  hide?: "book" | "member"; // leave out the column the page is already about
}

export default function BorrowRecordTable({ records, onChanged, hide }: BorrowRecordTableProps) {
  const columns: Column<BorrowRecord>[] = [];

  if (hide !== "book") {
    columns.push({
      header: "Book",
      render: (r) => (
        <Link to={`/books/${r.bookId}`} className="row-title">
          {r.bookTitle}
        </Link>
      ),
    });
  }
  if (hide !== "member") {
    columns.push({
      header: "Member",
      render: (r) => <Link to={`/members/${r.memberId}`}>{r.memberName}</Link>,
    });
  }
  columns.push(
    { header: "Borrowed", render: (r) => <span className="nowrap">{formatDate(r.borrowDate)}</span> },
    { header: "Due", render: (r) => <span className="nowrap">{formatDate(r.dueDate)}</span> },
    {
      header: "Status",
      render: (r) => (
        <>
          <StatusBadge status={r.status} />
          <span className="sub nowrap">{dueNote(r)}</span>
        </>
      ),
    },
    {
      header: "Actions",
      render: (r) => (
        <div className="actions">
          <Link to={`/borrow-records/${r.id}`} className="button button-quiet">
            View
          </Link>
          {r.status !== "returned" && <ReturnButton recordId={r.id} onReturned={onChanged} quiet />}
        </div>
      ),
    },
  );

  return <DataTable columns={columns} rows={records} />;
}
