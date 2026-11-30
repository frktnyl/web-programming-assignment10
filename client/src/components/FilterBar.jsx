const GENRES = [
  'fiction',
  'non-fiction',
  'science',
  'history',
  'fantasy',
  'other',
];

export default function FilterBar({ filters, authors, onChange, onReset }) {
  return (
    <section className="card filter-bar" aria-label="Filter and sort books">
      <div className="filter-grid">
        <label>
          Search title
          <input
            type="search"
            value={filters.q}
            onChange={(e) => onChange('q', e.target.value)}
            placeholder="Search..."
          />
        </label>

        <label>
          Genre
          <select
            value={filters.genre}
            onChange={(e) => onChange('genre', e.target.value)}
          >
            <option value="">All genres</option>
            {GENRES.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </label>

        <label>
          Author
          <select
            value={filters.author}
            onChange={(e) => onChange('author', e.target.value)}
          >
            <option value="">All authors</option>
            {authors.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Tag
          <input
            type="text"
            value={filters.tag}
            onChange={(e) => onChange('tag', e.target.value)}
            placeholder="e.g. classic"
          />
        </label>

        <label>
          Status
          <select
            value={filters.read}
            onChange={(e) => onChange('read', e.target.value)}
          >
            <option value="">All</option>
            <option value="true">Read</option>
            <option value="false">Unread</option>
          </select>
        </label>

        <label>
          Sort by
          <select
            value={filters.sort}
            onChange={(e) => onChange('sort', e.target.value)}
          >
            <option value="createdAt">Created</option>
            <option value="title">Title</option>
            <option value="year">Year</option>
            <option value="rating">Rating</option>
          </select>
        </label>

        <label>
          Order
          <select
            value={filters.order}
            onChange={(e) => onChange('order', e.target.value)}
          >
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </label>

        <div className="filter-reset">
          <button type="button" onClick={onReset}>
            Reset Filters
          </button>
        </div>
      </div>
    </section>
  );
}
