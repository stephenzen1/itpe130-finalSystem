import { useCallback } from "react";
import { useNavigate, useParams } from "react-router";
import { booksApi } from "../../api";
import PageHeader from "../../components/PageHeader";
import { AsyncContent } from "../../components/States";
import { useFetch } from "../../hooks/useFetch";
import BookForm from "./BookForm";

const emptyBook = { title: "", author: "", isbn: "", category: "", totalCopies: "1" };

export function NewBook() {
  const navigate = useNavigate();
  const categories = useFetch(booksApi.categories);

  return (
    <>
      <PageHeader title="Add book" back={{ to: "/books", label: "All books" }} />
      <BookForm
        initial={emptyBook}
        categories={categories.data ?? []}
        submitLabel="Create book"
        cancelTo="/books"
        onSave={async (input) => {
          const book = await booksApi.create(input);
          navigate(`/books/${book.id}`); // the details page fetches fresh data
        }}
      />
    </>
  );
}

export function EditBook() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const load = useCallback(() => booksApi.get(id), [id]);
  const result = useFetch(load);
  const categories = useFetch(booksApi.categories);

  return (
    <>
      <PageHeader title="Edit book" back={{ to: `/books/${id}`, label: "Book details" }} />
      <AsyncContent {...result}>
        {(book) => (
          <BookForm
            key={book.id}
            initial={{
              title: book.title,
              author: book.author,
              isbn: book.isbn,
              category: book.category,
              totalCopies: String(book.totalCopies),
            }}
            categories={categories.data ?? []}
            submitLabel="Save changes"
            cancelTo={`/books/${book.id}`}
            onSave={async (input) => {
              await booksApi.update(book.id, input);
              navigate(`/books/${book.id}`);
            }}
          />
        )}
      </AsyncContent>
    </>
  );
}
