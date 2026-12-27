interface CopiesProps {
  available: number;
  total: number;
}

const MAX_SPINES = 10; // more than this would not fit in a table cell

// Draws one small book spine per copy: filled = on the shelf, outline = lent out.
export default function Copies({ available, total }: CopiesProps) {
  return (
    <span className="copies">
      {total <= MAX_SPINES && (
        <span className="spines" aria-hidden="true">
          {Array.from({ length: total }, (_, i) => (
            <i key={i} className={i < available ? "in" : undefined} />
          ))}
        </span>
      )}
      {available} of {total}
    </span>
  );
}
