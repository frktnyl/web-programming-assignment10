export default function BookList({
  books,
  loading,
  busyId,
  onToggleRead,
  onChangeRating,
  onEdit,
  onDelete,
  onSelectTag,
}) {
  if (loading) {
    return <p className="status-text">Loading books...</p>;
  }

  if (books.length === 0) {
    return <p className="status-text">No books match the current filters.</p>;
  }

  return (
    <ul className="book-list">
      {books.map((book) => {
        const isBusy = busyId === book.id;
        return (
          <li key={book.id} className="card book-item">
            <div className="book-main">
              <div className="book-header">
                <h3>{book.title}</h3>
                <span className="badge">{book.genre}</span>
              </div>
              <p className="book-meta">
                by <strong>{book.author?.name || 'Unknown Author'}</strong> ·{' '}
                {book.year}
              </p>
              {Array.isArray(book.tags) && book.tags.length > 0 && (
                <div className="tag-list">
                  {book.tags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      className="tag-chip"
                      onClick={() => onSelectTag?.(tag)}
                      title={`Filter by tag "${tag}"`}
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="book-actions">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onToggleRead(book)}
              >
                {book.read ? 'Read ✓' : 'Mark Read'}
              </button>

              <label className="rating-control">
                <span>Rating:</span>
                <select
                  value={book.rating ?? ''}
                  disabled={isBusy || !book.read}
                  onChange={(e) => {
                    const val =
                      e.target.value === '' ? null : Number(e.target.value);
                    onChangeRating(book, val);
                  }}
                >
                  <option value="">None</option>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n} ★
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                disabled={isBusy}
                onClick={() => onEdit(book)}
              >
                Edit
              </button>

              <button
                type="button"
                className="btn-danger"
                disabled={isBusy}
                onClick={() => onDelete(book)}
              >
                Delete
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
