import type { Paginated } from "../types";

interface PaginationProps {
  pagination: Paginated<unknown>["pagination"];
  onChange: (page: number) => void;
}

export default function Pagination({ pagination, onChange }: PaginationProps) {
  const { page, total, totalPages } = pagination;
  return (
    <div className="pagination">
      <button type="button" className="button" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Previous
      </button>
      <span>
        Page {page} of {Math.max(totalPages, 1)} ({total} total)
      </span>
      <button
        type="button"
        className="button"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Next
      </button>
    </div>
  );
}
