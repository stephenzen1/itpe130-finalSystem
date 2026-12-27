import { useState, type FormEvent } from "react";
import { ApiError } from "../api";
import { errorMessage } from "../utils/format";

export type FormErrors<T> = Partial<Record<keyof T, string>>;

// Shared form logic: values, client validation, submit, and server errors.
export function useForm<T extends object>(
  initial: T,
  validate: (values: T) => FormErrors<T>,
  onSubmit: (values: T) => Promise<void>,
) {
  const [values, setValues] = useState<T>(initial);
  const [errors, setErrors] = useState<FormErrors<T>>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function setValue<K extends keyof T>(name: K, value: T[K]) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError("");

    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit(values);
    } catch (error) {
      const serverErrors: FormErrors<T> = {};
      const others: string[] = [];
      if (error instanceof ApiError) {
        for (const detail of error.details) {
          // Show the message beside the field if the form has that field.
          if (detail.field in values) serverErrors[detail.field as keyof T] = detail.message;
          else others.push(detail.message);
        }
      }
      setErrors(serverErrors);
      setFormError([errorMessage(error), ...others].join(" "));
      setSubmitting(false);
    }
  }

  return { values, errors, formError, submitting, setValue, handleSubmit };
}
