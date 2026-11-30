export default function StatsPanel({ stats }) {
  if (!stats) return null;

  const genres = Object.entries(stats.byGenre || {});

  return (
    <section className="card stats-panel" aria-label="Reading statistics">
      <h2>Statistics</h2>
      <div className="stats-grid">
        <div>
          <span className="stat-label">Total</span>
          <strong className="stat-value">{stats.total}</strong>
        </div>
        <div>
          <span className="stat-label">Read</span>
          <strong className="stat-value">{stats.read}</strong>
        </div>
        <div>
          <span className="stat-label">Unread</span>
          <strong className="stat-value">{stats.unread}</strong>
        </div>
        <div>
          <span className="stat-label">Avg Rating</span>
          <strong className="stat-value">
            {stats.averageRating !== null ? stats.averageRating : '—'}
          </strong>
        </div>
      </div>
      {genres.length > 0 && (
        <div className="stats-genres">
          {genres.map(([genre, count]) => (
            <span key={genre} className="badge">
              {genre}: {count}
            </span>
          ))}
        </div>
      )}
    </section>
  );
}
