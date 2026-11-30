import { useEffect, useState } from 'react';

const GENRES = [
  'fiction',
  'non-fiction',
  'science',
  'history',
  'fantasy',
  'other',
];

const EMPTY_FORM = {
  title: '',
  author: '',
  year: '',
  genre: 'other',
  read: false,
  rating: '',
  tags: '',
};

export default function BookForm({
  authors,
  editingBook,
  submitting,
  onSubmit,
  onCancel,
}) {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (editingBook) {
      setForm({
        title: editingBook.title ?? '',
        author: editingBook.author?.id ?? '',
        year: editingBook.year !== undefined ? String(editingBook.year) : '',
        genre: editingBook.genre ?? 'other',
        read: Boolean(editingBook.read),
        rating:
          editingBook.rating !== null && editingBook.rating !== undefined
            ? String(editingBook.rating)
            : '',
        tags: Array.isArray(editingBook.tags)
          ? editingBook.tags.join(', ')
          : '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [editingBook]);

  function handleChange(field, value) {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'read' && !value) {
        next.rating = '';
      }
      return next;
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const parsedTags = form.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      title: form.title,
      author: form.author,
      year: form.year === '' ? undefined : Number(form.year),
      genre: form.genre,
      read: form.read,
      rating: form.read && form.rating !== '' ? Number(form.rating) : null,
      tags: parsedTags,
    };

    const ok = await onSubmit(payload);
    if (ok && !editingBook) {
      setForm(EMPTY_FORM);
    }
  }

  return (
    <form className="card form-card" onSubmit={handleSubmit}>
      <h2>{editingBook ? 'Edit Book' : 'Add Book'}</h2>

      <div className="form-grid">
        <label>
          Title
          <input
            type="text"
            value={form.title}
            onChange={(e) => handleChange('title', e.target.value)}
            placeholder="e.g. Dune"
          />
        </label>

        <label>
          Author
          <select
            value={form.author}
            onChange={(e) => handleChange('author', e.target.value)}
          >
            <option value="">Select an author</option>
            {authors.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Year
          <input
            type="number"
            value={form.year}
            onChange={(e) => handleChange('year', e.target.value)}
            placeholder="e.g. 1965"
          />
        </label>

        <label>
          Genre
          <select
            value={form.genre}
            onChange={(e) => handleChange('genre', e.target.value)}
          >
            {GENRES.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </label>

        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={form.read}
            onChange={(e) => handleChange('read', e.target.checked)}
          />
          Read
        </label>

        <label>
          Rating
          <select
            value={form.rating}
            disabled={!form.read}
            onChange={(e) => handleChange('rating', e.target.value)}
          >
            <option value="">None</option>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n} ★
              </option>
            ))}
          </select>
        </label>

        <label className="full-width">
          Tags (comma-separated, max 5)
          <input
            type="text"
            value={form.tags}
            onChange={(e) => handleChange('tags', e.target.value)}
            placeholder="e.g. sci-fi, classic"
          />
        </label>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting
            ? 'Saving...'
            : editingBook
              ? 'Save Changes'
              : 'Add Book'}
        </button>
        {editingBook && (
          <button type="button" disabled={submitting} onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
