import { useCallback } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { borrowRecordsApi } from "../../api";
import DeleteButton from "../../components/DeleteButton";
import PageHeader from "../../components/PageHeader";
import ReturnButton from "../../components/ReturnButton";
import { AsyncContent } from "../../components/States";
import StatusBadge from "../../components/StatusBadge";
import { useFetch } from "../../hooks/useFetch";
import { dueNote, formatDate } from "../../utils/format";

export default function BorrowDetails() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const load = useCallback(() => borrowRecordsApi.get(id), [id]);
  const result = useFetch(load);

  return (
    <AsyncContent {...result}>
      {(record) => (
        <>
          <PageHeader
            title={`Borrow record #${record.id}`}
            back={{ to: "/borrow-records", label: "All borrow records" }}
          >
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

          <div className="loan">
            <dl className="facts">
              <div>
                <dt>Book</dt>
                <dd>
                  <Link to={`/books/${record.bookId}`}>{record.bookTitle}</Link>
                </dd>
              </div>
              <div>
                <dt>Member</dt>
                <dd>
                  <Link to={`/members/${record.memberId}`}>{record.memberName}</Link>
                </dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>
                  <StatusBadge status={record.status} />
                  <span className="sub">{dueNote(record)}</span>
                </dd>
              </div>
            </dl>

            {/* Looks like the date due slip inside a library book */}
            <section className="slip">
              <h2 className="slip-title">Date due</h2>
              <dl>
                <div>
                  <dt>Borrowed</dt>
                  <dd>{formatDate(record.borrowDate)}</dd>
                </div>
                <div>
                  <dt>Due</dt>
                  <dd>{formatDate(record.dueDate)}</dd>
                </div>
                <div>
                  <dt>Returned</dt>
                  <dd>{record.returnDate ? formatDate(record.returnDate) : "Not yet"}</dd>
                </div>
              </dl>
            </section>
          </div>
        </>
      )}
    </AsyncContent>
  );
}
