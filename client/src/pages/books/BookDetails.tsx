import { useCallback } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { booksApi, borrowRecordsApi } from "../../api";
import BorrowRecordTable from "../../components/BorrowRecordTable";
import DeleteButton from "../../components/DeleteButton";
import PageHeader from "../../components/PageHeader";
import { AsyncContent, EmptyState } from "../../components/States";
import { useFetch } from "../../hooks/useFetch";

export default function BookDetails() {
  const { id = "" } = useParams();
  const navigate = useNavigate();

  const load = useCallback(async () => {
    const book = await booksApi.get(id);
    const records = await borrowRecordsApi.list({ bookId: book.id, limit: 100 });
    return { book, records: records.data };
  }, [id]);
  const result = useFetch(load);

  return (
    <AsyncContent {...result}>
      {({ book, records }) => (
        <>
          <PageHeader title={book.title}>
            <Link to={`/books/${book.id}/edit`} className="button">
              Edit
            </Link>
            <DeleteButton
              itemName={`the book "${book.title}"`}
              onDelete={() => booksApi.remove(book.id)}
              onDeleted={() => navigate("/books")}
            />
          </PageHeader>

          <dl className="card details">
            <dt>Author</dt>
            <dd>{book.author}</dd>
            <dt>ISBN</dt>
            <dd>{book.isbn}</dd>
            <dt>Category</dt>
            <dd>{book.category}</dd>
            <dt>Total copies</dt>
            <dd>{book.totalCopies}</dd>
            <dt>Available copies</dt>
            <dd>{book.availableCopies}</dd>
            <dt>Added</dt>
            <dd>{book.createdAt.slice(0, 10)}</dd>
          </dl>

          <div className="section-header">
            <h2>Borrow history</h2>
            {book.availableCopies > 0 && (
              <Link to={`/borrow-records/new?bookId=${book.id}`} className="button">
                Lend this book
              </Link>
            )}
          </div>
          {records.length === 0 ? (
            <EmptyState>This book has not been borrowed yet.</EmptyState>
          ) : (
            <BorrowRecordTable records={records} onChanged={result.reload} />
          )}
        </>
      )}
    </AsyncContent>
  );
}
