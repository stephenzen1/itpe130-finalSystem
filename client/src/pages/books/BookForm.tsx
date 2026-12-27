import FormActions from "../../components/FormActions";
import FormField from "../../components/FormField";
import { useForm } from "../../hooks/useForm";
import type { BookInput } from "../../types";
import { validateBook, type BookFormValues } from "../../utils/validation";

interface BookFormProps {
  initial: BookFormValues;
  categories: string[]; // suggestions only
  submitLabel: string;
  cancelTo: string;
  onSave: (input: BookInput) => Promise<void>;
}

// Used by both the create page and the edit page.
export default function BookForm(props: BookFormProps) {
  const { values, errors, formError, submitting, setValue, handleSubmit } = useForm(
    props.initial,
    validateBook,
    (v) =>
      props.onSave({
        title: v.title.trim(),
        author: v.author.trim(),
        isbn: v.isbn.trim(),
        category: v.category.trim(),
        totalCopies: Number(v.totalCopies),
      }),
  );

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      {formError && (
        <p className="alert" role="alert">
          {formError}
        </p>
      )}
      <FormField label="Title" wide error={errors.title}>
        <input value={values.title} onChange={(e) => setValue("title", e.target.value)} />
      </FormField>
      <FormField label="Author" error={errors.author}>
        <input value={values.author} onChange={(e) => setValue("author", e.target.value)} />
      </FormField>
      <FormField label="Category" hint="Pick one or type a new one." error={errors.category}>
        <input
          list="categories"
          value={values.category}
          onChange={(e) => setValue("category", e.target.value)}
        />
      </FormField>
      <datalist id="categories">
        {props.categories.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>
      <FormField label="ISBN" hint="10 or 13 digits. Hyphens are fine." error={errors.isbn}>
        <input value={values.isbn} onChange={(e) => setValue("isbn", e.target.value)} />
      </FormField>
      <FormField label="Total copies" error={errors.totalCopies}>
        <input
          type="number"
          min="1"
          step="1"
          value={values.totalCopies}
          onChange={(e) => setValue("totalCopies", e.target.value)}
        />
      </FormField>
      <FormActions submitting={submitting} submitLabel={props.submitLabel} cancelTo={props.cancelTo} />
    </form>
  );
}
