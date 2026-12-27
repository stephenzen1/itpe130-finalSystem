import type { Paginated } from "../types";

interface PaginationProps {
  pagination: Paginated<unknown>["pagination"];
  onChange: (page: number) => void;
}

export default function Pagination({ pagination, onChange }: PaginationProps) {
  const { page, limit, total, totalPages } = pagination;
  if (total === 0) return null;

  const first = (page - 1) * limit + 1;
  const last = Math.min(page * limit, total);
  return (
    <div className="pagination">
      <span>{first > total ? `${total} in total` : `Showing ${first} to ${last} of ${total}`}</span>
      {(totalPages > 1 || page > 1) && (
        <div className="actions">
          <button type="button" className="button" disabled={page <= 1} onClick={() => onChange(page - 1)}>
            Previous
          </button>
          <button
            type="button"
            className="button"
            disabled={page >= totalPages}
            onClick={() => onChange(page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
