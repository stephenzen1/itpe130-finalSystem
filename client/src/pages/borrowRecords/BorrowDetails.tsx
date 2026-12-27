import { useCallback } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { borrowRecordsApi } from "../../api";
import DeleteButton from "../../components/DeleteButton";
import PageHeader from "../../components/PageHeader";
import ReturnButton from "../../components/ReturnButton";
import { AsyncContent } from "../../components/States";
import StatusBadge from "../../components/StatusBadge";
import { useFetch } from "../../hooks/useFetch";

export default function BorrowDetails() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const load = useCallback(() => borrowRecordsApi.get(id), [id]);
  const result = useFetch(load);

  return (
    <AsyncContent {...result}>
      {(record) => (
        <>
          <PageHeader title={`Borrow record #${record.id}`}>
            {record.status !== "returned" && (
              <ReturnButton recordId={record.id} onReturned={result.reload} />
            )}
            <Link to={`/borrow-records/${record.id}/edit`} className="button">
              Edit
            </Link>
            <DeleteButton
              itemName={`borrow record #${record.id}`}
              onDelete={() => borrowRecordsApi.remove(record.id)}
              onDeleted={() => navigate("/borrow-records")}
            />
          </PageHeader>

          <dl className="card details">
            <dt>Book</dt>
            <dd>
              <Link to={`/books/${record.bookId}`}>{record.bookTitle}</Link>
            </dd>
            <dt>Member</dt>
            <dd>
              <Link to={`/members/${record.memberId}`}>{record.memberName}</Link>
            </dd>
            <dt>Borrow date</dt>
            <dd>{record.borrowDate}</dd>
            <dt>Due date</dt>
            <dd>{record.dueDate}</dd>
            <dt>Return date</dt>
            <dd>{record.returnDate ?? "—"}</dd>
            <dt>Status</dt>
            <dd>
              <StatusBadge status={record.status} />
            </dd>
          </dl>
          <p>
            <Link to="/borrow-records">← All borrow records</Link>
          </p>
        </>
      )}
    </AsyncContent>
  );
}
