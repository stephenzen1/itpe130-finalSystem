import FormActions from "../../components/FormActions";
import FormField from "../../components/FormField";
import { useForm } from "../../hooks/useForm";
import type { Book, BorrowInput, Member } from "../../types";
import { validateBorrow, type BorrowFormValues } from "../../utils/validation";

interface BorrowFormProps {
  initial: BorrowFormValues;
  books: Book[];
  members: Member[];
  submitLabel: string;
  cancelTo: string;
  onSave: (input: BorrowInput) => Promise<void>;
}

export default function BorrowForm(props: BorrowFormProps) {
  const { values, errors, formError, submitting, setValue, handleSubmit } = useForm(
    props.initial,
    validateBorrow,
    (v) =>
      props.onSave({
        bookId: Number(v.bookId),
        memberId: Number(v.memberId),
        borrowDate: v.borrowDate,
        dueDate: v.dueDate,
        returnDate: v.returnDate || null,
      }),
  );

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      {formError && (
        <p className="alert" role="alert">
          {formError}
        </p>
      )}
      <FormField label="Book" error={errors.bookId} wide>
        <select value={values.bookId} onChange={(e) => setValue("bookId", e.target.value)}>
          <option value="">Select a book</option>
          {props.books.map((book) => (
            <option key={book.id} value={book.id}>
              {book.title} ({book.availableCopies} available)
            </option>
          ))}
        </select>
      </FormField>
      <FormField label="Member" error={errors.memberId} wide>
        <select value={values.memberId} onChange={(e) => setValue("memberId", e.target.value)}>
          <option value="">Select a member</option>
          {props.members.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name} ({member.studentId})
            </option>
          ))}
        </select>
      </FormField>
      <FormField label="Borrow date" error={errors.borrowDate}>
        <input
          type="date"
          value={values.borrowDate}
          onChange={(e) => setValue("borrowDate", e.target.value)}
        />
      </FormField>
      <FormField label="Due date" error={errors.dueDate}>
        <input
          type="date"
          value={values.dueDate}
          onChange={(e) => setValue("dueDate", e.target.value)}
        />
      </FormField>
      <FormField label="Return date (leave empty if not returned)" error={errors.returnDate}>
        <input
          type="date"
          value={values.returnDate}
          onChange={(e) => setValue("returnDate", e.target.value)}
        />
      </FormField>
      <FormActions submitting={submitting} submitLabel={props.submitLabel} cancelTo={props.cancelTo} />
    </form>
  );
}
