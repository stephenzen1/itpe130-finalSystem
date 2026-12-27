import type { ReactNode } from "react";

export function LoadingState() {
  return (
    <div className="state state-loading" role="status">
      Loading…
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="state state-error" role="alert">
      <p>{message}</p>
      <button type="button" className="button" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <div className="state">{children}</div>;
}

interface AsyncContentProps<T> {
  data?: T;
  loading: boolean;
  error?: string;
  reload: () => void;
  children: (data: T) => ReactNode;
}

// Shows loading or error, and renders the children only when data is ready.
export function AsyncContent<T>({ data, loading, error, reload, children }: AsyncContentProps<T>) {
  if (loading) return <LoadingState />;
  if (error !== undefined) return <ErrorState message={error} onRetry={reload} />;
  if (data === undefined) return null;
  return <>{children(data)}</>;
}
