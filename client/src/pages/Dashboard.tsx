import { useCallback } from "react";
import { Link } from "react-router";
import { borrowRecordsApi, getStats } from "../api";
import BorrowRecordTable from "../components/BorrowRecordTable";
import PageHeader from "../components/PageHeader";
import { AsyncContent, EmptyState } from "../components/States";
import { useFetch } from "../hooks/useFetch";
import { formatDate, today } from "../utils/format";

const ROWS = 5; // rows shown in each table

export default function Dashboard() {
  // One load for the whole page, so "Mark returned" refreshes the figures and both tables.
  const load = useCallback(async () => {
    const [stats, overdue, borrowed] = await Promise.all([
      getStats(),
      borrowRecordsApi.list({ status: "overdue", limit: ROWS }),
      borrowRecordsApi.list({ status: "borrowed", limit: ROWS }),
    ]);
    return { stats, overdue, borrowed };
  }, []);
  const result = useFetch(load);

  return (
    <>
      <PageHeader title="Dashboard" meta={formatDate(today())}>
        <Link to="/borrow-records/new" className="button button-primary">
          New borrow record
        </Link>
      </PageHeader>

      <AsyncContent {...result}>
        {({ stats, overdue, borrowed }) => (
          <>
            <div className="figures">
              <Link to="/books" className="figure">
                <strong>{stats.totalBooks}</strong> Books
              </Link>
              <Link to="/members" className="figure">
                <strong>{stats.totalMembers}</strong> Members
              </Link>
              <Link to="/borrow-records" className="figure">
                <strong>{stats.activeLoans}</strong> Active loans
              </Link>
              {/* Red only when something is late */}
              <Link
                to="/borrow-records?status=overdue"
                className={stats.overdueLoans > 0 ? "figure figure-late" : "figure"}
              >
                <strong>{stats.overdueLoans}</strong> Overdue loans
              </Link>
            </div>

            <section className="section">
              <div className="section-header">
                <h2>Overdue loans</h2>
                {overdue.pagination.total > overdue.data.length && (
                  <Link to="/borrow-records?status=overdue">See all overdue</Link>
                )}
              </div>
              {overdue.data.length === 0 ? (
                <EmptyState>Nothing is overdue.</EmptyState>
              ) : (
                <BorrowRecordTable records={overdue.data} onChanged={result.reload} />
              )}
            </section>

            {/* Loans that are not late yet */}
            <section className="section">
              <div className="section-header">
                <h2>Out on loan</h2>
                {borrowed.data.length > 0 && (
                  <Link to="/borrow-records?status=borrowed">See all</Link>
                )}
              </div>
              {borrowed.data.length === 0 ? (
                <EmptyState>No other books are out on loan.</EmptyState>
              ) : (
                <BorrowRecordTable records={borrowed.data} onChanged={result.reload} />
              )}
            </section>
          </>
        )}
      </AsyncContent>
    </>
  );
}
