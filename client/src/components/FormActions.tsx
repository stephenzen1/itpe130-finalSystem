import { Link } from "react-router";

interface FormActionsProps {
  submitting: boolean;
  submitLabel: string;
  cancelTo: string;
}

export default function FormActions({ submitting, submitLabel, cancelTo }: FormActionsProps) {
  return (
    <div className="actions">
      <button type="submit" className="button button-primary" disabled={submitting}>
        {submitting ? "Saving…" : submitLabel}
      </button>
      <Link to={cancelTo} className="button">
        Cancel
      </Link>
    </div>
  );
}
