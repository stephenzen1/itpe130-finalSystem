import { useCallback } from "react";
import { Link } from "react-router";
import { membersApi } from "../../api";
import DataTable, { type Column } from "../../components/DataTable";
import DeleteButton from "../../components/DeleteButton";
import PageHeader from "../../components/PageHeader";
import Pagination from "../../components/Pagination";
import SearchForm from "../../components/SearchForm";
import { AsyncContent, EmptyState } from "../../components/States";
import { useFetch } from "../../hooks/useFetch";
import { useListParams } from "../../hooks/useListParams";
import type { Member } from "../../types";

export default function MemberList() {
  const { page, get, setFilter, setPage } = useListParams();
  const search = get("search");

  const load = useCallback(() => membersApi.list({ search, page, limit: 10 }), [search, page]);
  const result = useFetch(load);

  function afterDelete(rowsOnPage: number) {
    if (rowsOnPage === 1 && page > 1) setPage(page - 1);
    else result.reload();
  }

  // An empty table can mean three things, so say which one it is.
  function emptyMessage(total: number) {
    if (total > 0) return "No members on this page.";
    if (search) return `No members match "${search}".`;
    return "No members yet. Add a member to start lending books.";
  }

  const columns = (rowsOnPage: number): Column<Member>[] => [
    {
      header: "Name",
      render: (m) => (
        <>
          <Link to={`/members/${m.id}`} className="row-title">
            {m.name}
          </Link>
          <span className="sub">{m.email}</span>
        </>
      ),
    },
    { header: "Student ID", render: (m) => m.studentId },
    { header: "Phone", render: (m) => m.phone ?? "None" },
    {
      header: "Actions",
      render: (m) => (
        <div className="actions">
          <Link to={`/members/${m.id}/edit`} className="button button-quiet">
            Edit
          </Link>
          <DeleteButton
            quiet
            itemName={`the member "${m.name}"`}
            onDelete={() => membersApi.remove(m.id)}
            onDeleted={() => afterDelete(rowsOnPage)}
          />
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Members">
        <Link to="/members/new" className="button button-primary">
          Add member
        </Link>
      </PageHeader>

      <div className="filters">
        <SearchForm
          value={search}
          placeholder="Search members"
          onSearch={(value) => setFilter("search", value)}
        />
      </div>

      <AsyncContent {...result}>
        {({ data, pagination }) => (
          <>
            {data.length === 0 ? (
              <EmptyState>{emptyMessage(pagination.total)}</EmptyState>
            ) : (
              <DataTable columns={columns(data.length)} rows={data} />
            )}
            <Pagination pagination={pagination} onChange={setPage} />
          </>
        )}
      </AsyncContent>
    </>
  );
}
