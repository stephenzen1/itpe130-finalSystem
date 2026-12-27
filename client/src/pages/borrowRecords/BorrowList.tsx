import { useCallback } from "react";
import { Link } from "react-router";
import { borrowRecordsApi } from "../../api";
import BorrowRecordTable from "../../components/BorrowRecordTable";
import PageHeader from "../../components/PageHeader";
import Pagination from "../../components/Pagination";
import SearchForm from "../../components/SearchForm";
import { AsyncContent, EmptyState } from "../../components/States";
import { useFetch } from "../../hooks/useFetch";
import { useListParams } from "../../hooks/useListParams";

export default function BorrowList() {
  const { page, get, setFilter, setPage } = useListParams();
  const search = get("search");
  const status = get("status");

  const load = useCallback(
    () => borrowRecordsApi.list({ search, status, page, limit: 10 }),
    [search, status, page],
  );
  const result = useFetch(load);

  return (
    <>
      <PageHeader title="Borrow records">
        <Link to="/borrow-records/new" className="button button-primary">
          New borrow record
        </Link>
      </PageHeader>

      <div className="filters">
        <SearchForm
          value={search}
          placeholder="Search by book or member"
          onSearch={(value) => setFilter("search", value)}
        />
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => setFilter("status", e.target.value)}
        >
          <option value="">All statuses</option>
          <option value="borrowed">Borrowed</option>
          <option value="overdue">Overdue</option>
          <option value="returned">Returned</option>
        </select>
      </div>

      <AsyncContent {...result}>
        {({ data, pagination }) => (
          <>
            {data.length === 0 ? (
              <EmptyState>
                {search || status
                  ? "No borrow records match your search or filter."
                  : "There are no borrow records yet."}
              </EmptyState>
            ) : (
              <BorrowRecordTable records={data} onChanged={result.reload} />
            )}
            <Pagination pagination={pagination} onChange={setPage} />
          </>
        )}
      </AsyncContent>
    </>
  );
}
