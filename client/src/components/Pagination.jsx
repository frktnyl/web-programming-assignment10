export default function Pagination({ page, limit, total, loading, onPageChange }) {
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        type="button"
        disabled={loading || page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </button>

      <span className="pagination-info">
        Page {page} of {totalPages} ({total} {total === 1 ? 'book' : 'books'})
      </span>

      <button
        type="button"
        disabled={loading || page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </button>
    </nav>
  );
}
