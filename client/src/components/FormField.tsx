import type { ReactNode } from "react";

interface FormFieldProps {
  label: string;
  error?: string;
  children: ReactNode; // the input or select
}

// The label wraps the input, so clicking the label focuses it.
export default function FormField({ label, error, children }: FormFieldProps) {
  return (
    <label className={error ? "field field-invalid" : "field"}>
      <span>{label}</span>
      {children}
      {error && (
        <small className="field-error" role="alert">
          {error}
        </small>
      )}
    </label>
  );
}
