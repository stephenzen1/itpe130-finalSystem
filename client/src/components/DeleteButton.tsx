import { useState } from "react";
import { errorMessage } from "../utils/format";
import ConfirmDialog from "./ConfirmDialog";

interface DeleteButtonProps {
  itemName: string;
  onDelete: () => Promise<void>;
  onDeleted: () => void; // refresh the list or leave the page
  quiet?: boolean; // link style, for table rows
}

export default function DeleteButton({ itemName, onDelete, onDeleted, quiet }: DeleteButtonProps) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function confirm() {
    setBusy(true);
    setError("");
    try {
      await onDelete();
      setOpen(false);
      setBusy(false);
      onDeleted();
    } catch (err) {
      // e.g. 400: the record still has borrow records
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className={quiet ? "button button-quiet button-danger" : "button button-danger"}
        onClick={() => {
          setError("");
          setOpen(true);
        }}
      >
        Delete
      </button>
      {open && (
        <ConfirmDialog
          title={`Delete ${itemName}?`}
          message="This cannot be undone."
          confirmLabel="Delete"
          busy={busy}
          error={error}
          onConfirm={confirm}
          onCancel={() => setOpen(false)}
        />
      )}
    </>
  );
}
