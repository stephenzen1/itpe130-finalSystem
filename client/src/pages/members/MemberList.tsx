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

  const columns = (rowsOnPage: number): Column<Member>[] => [
    { header: "Name", render: (m) => <Link to={`/members/${m.id}`}>{m.name}</Link> },
    { header: "Student ID", render: (m) => m.studentId },
    { header: "Email", render: (m) => m.email },
    { header: "Phone", render: (m) => m.phone ?? "—" },
    {
      header: "Actions",
      render: (m) => (
        <div className="actions">
          <Link to={`/members/${m.id}/edit`} className="button">
            Edit
          </Link>
          <DeleteButton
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
              <EmptyState>No members found.</EmptyState>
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
