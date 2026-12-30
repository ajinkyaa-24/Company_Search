type Props = { page: number; pageCount: number; onChange: (page: number) => void };

export function Pagination({ page, pageCount, onChange }: Props) {
  if (page > pageCount) {
    return (
      <div className="panel space-y-3">
        <p>There is no page {page} for this search.</p>
        <button type="button" onClick={() => onChange(1)} className="button">
          Go to page 1
        </button>
      </div>
    );
  }
  if (pageCount === 1) return null;

  return (
    <nav aria-label="Pages" className="flex items-center justify-between gap-3 sm:justify-center">
      <button
        type="button"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        className="button"
      >
        Previous
      </button>
      <span>
        Page {page} of {pageCount}
      </span>
      <button
        type="button"
        disabled={page === pageCount}
        onClick={() => onChange(page + 1)}
        className="button"
      >
        Next
      </button>
    </nav>
  );
}
