type Props = { page: number; pageCount: number; onChange: (page: number) => void };

export function Pagination({ page, pageCount, onChange }: Props) {
  if (page > pageCount) {
    return (
      <p>
        There is no page {page} for this search.{" "}
        <button type="button" onClick={() => onChange(1)} className="border px-2">
          Go to page 1
        </button>
      </p>
    );
  }
  if (pageCount === 1) return null;

  return (
    <nav aria-label="Pages" className="flex items-center gap-4">
      <button
        type="button"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        className="border p-2 disabled:opacity-50"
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
        className="border p-2 disabled:opacity-50"
      >
        Next
      </button>
    </nav>
  );
}
