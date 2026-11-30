import { useState } from 'react';

export default function AuthorPanel({
  authors,
  submitting,
  busyAuthorId,
  onAddAuthor,
  onDeleteAuthor,
}) {
  const [name, setName] = useState('');
  const [born, setBorn] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    const payload = {
      name,
      ...(born !== '' ? { born: Number(born) } : {}),
    };
    const ok = await onAddAuthor(payload);
    if (ok) {
      setName('');
      setBorn('');
    }
  }

  return (
    <section className="card author-panel" aria-label="Manage authors">
      <h2>Authors</h2>

      <form className="author-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Author name"
          aria-label="Author name"
        />
        <input
          type="number"
          value={born}
          onChange={(e) => setBorn(e.target.value)}
          placeholder="Birth year (optional)"
          aria-label="Birth year"
        />
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Adding...' : 'Add Author'}
        </button>
      </form>

      {authors.length === 0 ? (
        <p className="status-text">No authors yet.</p>
      ) : (
        <ul className="author-list">
          {authors.map((author) => (
            <li key={author.id} className="author-chip">
              <span>
                {author.name}
                {author.born ? ` (${author.born})` : ''}
              </span>
              <button
                type="button"
                className="btn-danger btn-small"
                disabled={busyAuthorId === author.id}
                onClick={() => onDeleteAuthor(author)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
