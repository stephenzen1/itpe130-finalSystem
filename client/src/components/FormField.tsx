import type { ReactNode } from "react";

interface FormFieldProps {
  label: string;
  hint?: string;
  error?: string;
  wide?: boolean; // take the full width of the form
  children: ReactNode; // the input or select
}

// The label wraps the input, so clicking the label focuses it.
export default function FormField({ label, hint, error, wide, children }: FormFieldProps) {
  const classes = ["field", error && "field-invalid", wide && "field-wide"].filter(Boolean);
  return (
    <label className={classes.join(" ")}>
      <span>{label}</span>
      {children}
      {hint && !error && <small className="field-hint">{hint}</small>}
      {error && (
        <small className="field-error" role="alert">
          {error}
        </small>
      )}
    </label>
  );
}
