import { useCallback } from "react";
import { Link } from "react-router";
import { borrowRecordsApi, getStats } from "../api";
import BorrowRecordTable from "../components/BorrowRecordTable";
import PageHeader from "../components/PageHeader";
import { AsyncContent, EmptyState } from "../components/States";
import { useFetch } from "../hooks/useFetch";

export default function Dashboard() {
  const load = useCallback(async () => {
    const [stats, overdue] = await Promise.all([
      getStats(),
      borrowRecordsApi.list({ status: "overdue", limit: 5 }),
    ]);
    return { stats, overdue: overdue.data };
  }, []);
  const result = useFetch(load);

  return (
    <>
      <PageHeader title="Dashboard">
        <Link to="/borrow-records/new" className="button button-primary">
          New borrow record
        </Link>
      </PageHeader>

      <AsyncContent {...result}>
        {({ stats, overdue }) => (
          <>
            <div className="stats">
              <Link to="/books" className="card stat">
                <strong>{stats.totalBooks}</strong> Books
              </Link>
              <Link to="/members" className="card stat">
                <strong>{stats.totalMembers}</strong> Members
              </Link>
              <Link to="/borrow-records" className="card stat">
                <strong>{stats.activeLoans}</strong> Active loans
              </Link>
              <Link to="/borrow-records?status=overdue" className="card stat stat-danger">
                <strong>{stats.overdueLoans}</strong> Overdue loans
              </Link>
            </div>

            <h2>Overdue loans</h2>
            {overdue.length === 0 ? (
              <EmptyState>No overdue loans.</EmptyState>
            ) : (
              <BorrowRecordTable records={overdue} onChanged={result.reload} />
            )}
          </>
        )}
      </AsyncContent>
    </>
  );
}
