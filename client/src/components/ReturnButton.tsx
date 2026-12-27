import { useState } from "react";
import { borrowRecordsApi } from "../api";
import { errorMessage } from "../utils/format";

interface ReturnButtonProps {
  recordId: number;
  onReturned: () => void;
  quiet?: boolean; // link style, for table rows
}

export default function ReturnButton({ recordId, onReturned, quiet }: ReturnButtonProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function markReturned() {
    setBusy(true);
    setError("");
    try {
      await borrowRecordsApi.markReturned(recordId);
      onReturned();
    } catch (err) {
      setError(errorMessage(err));
    }
    setBusy(false);
  }

  return (
    <>
      <button type="button" className={quiet ? "button button-quiet" : "button button-primary"} onClick={markReturned} disabled={busy}>
        {busy ? "Saving…" : "Mark returned"}
      </button>
      {error && (
        <small className="field-error" role="alert">
          {error}
        </small>
      )}
    </>
  );
}
