import { useCallback } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { booksApi, borrowRecordsApi, membersApi } from "../../api";
import PageHeader from "../../components/PageHeader";
import { AsyncContent, EmptyState } from "../../components/States";
import { useFetch } from "../../hooks/useFetch";
import { daysFromToday, today } from "../../utils/format";
import BorrowForm from "./BorrowForm";

// Books and members fill the two dropdowns.
async function loadChoices() {
  const [books, members] = await Promise.all([booksApi.all(), membersApi.all()]);
  return { books, members };
}

export function NewBorrow() {
  const navigate = useNavigate();
  const [params] = useSearchParams(); // ?bookId= or ?memberId= preselects a dropdown
  const result = useFetch(loadChoices);

  return (
    <>
      <PageHeader
        title="New borrow record"
        back={{ to: "/borrow-records", label: "All borrow records" }}
      />
      <AsyncContent {...result}>
        {({ books, members }) =>
          books.length === 0 || members.length === 0 ? (
            <EmptyState>
              Add at least one <Link to="/books/new">book</Link> and one{" "}
              <Link to="/members/new">member</Link> first.
            </EmptyState>
          ) : (
            <BorrowForm
              initial={{
                bookId: params.get("bookId") ?? "",
                memberId: params.get("memberId") ?? "",
                borrowDate: today(),
                dueDate: daysFromToday(14),
                returnDate: "",
              }}
              books={books}
              members={members}
              submitLabel="Create record"
              cancelTo="/borrow-records"
              onSave={async (input) => {
                const record = await borrowRecordsApi.create(input);
                navigate(`/borrow-records/${record.id}`);
              }}
            />
          )
        }
      </AsyncContent>
    </>
  );
}

export function EditBorrow() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const load = useCallback(async () => {
    const [record, choices] = await Promise.all([borrowRecordsApi.get(id), loadChoices()]);
    return { record, ...choices };
  }, [id]);
  const result = useFetch(load);

  return (
    <>
      <PageHeader
        title="Edit borrow record"
        back={{ to: `/borrow-records/${id}`, label: `Borrow record #${id}` }}
      />
      <AsyncContent {...result}>
        {({ record, books, members }) => (
          <BorrowForm
            key={record.id}
            initial={{
              bookId: String(record.bookId),
              memberId: String(record.memberId),
              borrowDate: record.borrowDate,
              dueDate: record.dueDate,
              returnDate: record.returnDate ?? "",
            }}
            books={books}
            members={members}
            submitLabel="Save changes"
            cancelTo={`/borrow-records/${record.id}`}
            onSave={async (input) => {
              await borrowRecordsApi.update(record.id, input);
              navigate(`/borrow-records/${record.id}`);
            }}
          />
        )}
      </AsyncContent>
    </>
  );
}
