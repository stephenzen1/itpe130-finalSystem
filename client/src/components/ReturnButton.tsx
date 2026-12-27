import { useState } from "react";
import { borrowRecordsApi } from "../api";
import { errorMessage } from "../utils/format";

interface ReturnButtonProps {
  recordId: number;
  onReturned: () => void;
}

export default function ReturnButton({ recordId, onReturned }: ReturnButtonProps) {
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
      <button type="button" className="button button-primary" onClick={markReturned} disabled={busy}>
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
