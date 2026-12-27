import { useCallback } from "react";
import { Link } from "react-router";
import { booksApi } from "../../api";
import Copies from "../../components/Copies";
import DataTable, { type Column } from "../../components/DataTable";
import DeleteButton from "../../components/DeleteButton";
import PageHeader from "../../components/PageHeader";
import Pagination from "../../components/Pagination";
import SearchForm from "../../components/SearchForm";
import { AsyncContent, EmptyState } from "../../components/States";
import { useFetch } from "../../hooks/useFetch";
import { useListParams } from "../../hooks/useListParams";
import type { Book } from "../../types";

export default function BookList() {
  const { page, get, setFilter, setPage } = useListParams();
  const search = get("search");
  const category = get("category");

  const load = useCallback(
    () => booksApi.list({ search, category, page, limit: 10 }),
    [search, category, page],
  );
  const result = useFetch(load);
  const categories = useFetch(booksApi.categories);

  // After deleting the only row of a later page, go back one page.
  function afterDelete(rowsOnPage: number) {
    categories.reload();
    if (rowsOnPage === 1 && page > 1) setPage(page - 1);
    else result.reload();
  }

  // An empty list means different things with and without a filter.
  const emptyText =
    search || category
      ? "No books match your search. Try another word or category."
      : "No books yet. Use Add book to enter the first one.";

  const columns = (rowsOnPage: number): Column<Book>[] => [
    {
      header: "Title",
      render: (b) => (
        <>
          <Link to={`/books/${b.id}`} className="row-title">
            {b.title}
          </Link>
          <span className="sub">{b.author}</span>
        </>
      ),
    },
    { header: "ISBN", render: (b) => <span className="nowrap">{b.isbn}</span> },
    { header: "Category", render: (b) => b.category },
    {
      header: "Available",
      render: (b) => <Copies available={b.availableCopies} total={b.totalCopies} />,
    },
    {
      header: "Actions",
      render: (b) => (
        <div className="actions">
          <Link to={`/books/${b.id}/edit`} className="button button-quiet">
            Edit
          </Link>
          <DeleteButton
            itemName={`the book "${b.title}"`}
            onDelete={() => booksApi.remove(b.id)}
            onDeleted={() => afterDelete(rowsOnPage)}
            quiet
          />
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Books">
        <Link to="/books/new" className="button button-primary">
          Add book
        </Link>
      </PageHeader>

      <div className="filters">
        <SearchForm
          value={search}
          placeholder="Search books"
          onSearch={(value) => setFilter("search", value)}
        />
        <select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => setFilter("category", e.target.value)}
        >
          <option value="">All categories</option>
          {categories.data?.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      <AsyncContent {...result}>
        {({ data, pagination }) => (
          <>
            {data.length === 0 ? (
              <EmptyState>{emptyText}</EmptyState>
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
