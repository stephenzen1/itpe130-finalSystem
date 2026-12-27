import { useCallback } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { membersApi } from "../../api";
import BorrowRecordTable from "../../components/BorrowRecordTable";
import DeleteButton from "../../components/DeleteButton";
import PageHeader from "../../components/PageHeader";
import { AsyncContent, EmptyState } from "../../components/States";
import { useFetch } from "../../hooks/useFetch";

export default function MemberDetails() {
  const { id = "" } = useParams();
  const navigate = useNavigate();

  // One member has many borrow records.
  const load = useCallback(async () => {
    const [member, records] = await Promise.all([
      membersApi.get(id),
      membersApi.borrowRecords(id),
    ]);
    return { member, records };
  }, [id]);
  const result = useFetch(load);

  return (
    <AsyncContent {...result}>
      {({ member, records }) => (
        <>
          <PageHeader title={member.name}>
            <Link to={`/members/${member.id}/edit`} className="button">
              Edit
            </Link>
            <DeleteButton
              itemName={`the member "${member.name}"`}
              onDelete={() => membersApi.remove(member.id)}
              onDeleted={() => navigate("/members")}
            />
          </PageHeader>

          <dl className="card details">
            <dt>Student ID</dt>
            <dd>{member.studentId}</dd>
            <dt>Email</dt>
            <dd>{member.email}</dd>
            <dt>Phone</dt>
            <dd>{member.phone ?? "—"}</dd>
            <dt>Joined</dt>
            <dd>{member.createdAt.slice(0, 10)}</dd>
          </dl>

          <div className="section-header">
            <h2>Borrow records</h2>
            <Link to={`/borrow-records/new?memberId=${member.id}`} className="button">
              Lend a book
            </Link>
          </div>
          {records.length === 0 ? (
            <EmptyState>This member has no borrow records.</EmptyState>
          ) : (
            <BorrowRecordTable records={records} onChanged={result.reload} />
          )}
        </>
      )}
    </AsyncContent>
  );
}
