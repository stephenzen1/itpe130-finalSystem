import { useCallback } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { membersApi } from "../../api";
import BorrowRecordTable from "../../components/BorrowRecordTable";
import DeleteButton from "../../components/DeleteButton";
import PageHeader from "../../components/PageHeader";
import { AsyncContent, EmptyState } from "../../components/States";
import { useFetch } from "../../hooks/useFetch";
import { formatDate } from "../../utils/format";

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
          <PageHeader
            title={member.name}
            meta={`Student ID ${member.studentId}`}
            back={{ to: "/members", label: "All members" }}
          >
            <Link to={`/members/${member.id}/edit`} className="button">
              Edit
            </Link>
            <DeleteButton
              itemName={`the member "${member.name}"`}
              onDelete={() => membersApi.remove(member.id)}
              onDeleted={() => navigate("/members")}
            />
          </PageHeader>

          <dl className="facts">
            <div>
              <dt>Email</dt>
              <dd>{member.email}</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>{member.phone ?? "None"}</dd>
            </div>
            <div>
              <dt>Books out now</dt>
              <dd>{records.filter((r) => r.status !== "returned").length}</dd>
            </div>
            <div>
              <dt>Joined</dt>
              <dd>{formatDate(member.createdAt)}</dd>
            </div>
          </dl>

          <section className="section">
            <div className="section-header">
              <h2>Borrow records</h2>
              <Link to={`/borrow-records/new?memberId=${member.id}`} className="button">
                Lend a book
              </Link>
            </div>
            {records.length === 0 ? (
              <EmptyState>This member has no borrow records.</EmptyState>
            ) : (
              <BorrowRecordTable records={records} onChanged={result.reload} hide="member" />
            )}
          </section>
        </>
      )}
    </AsyncContent>
  );
}
