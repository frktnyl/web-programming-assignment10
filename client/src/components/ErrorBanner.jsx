export default function ErrorBanner({ error, onDismiss }) {
  if (!error) return null;

  const message = typeof error === 'string' ? error : error.message;
  const details = Array.isArray(error?.details) ? error.details : [];

  return (
    <div className="error-banner" role="alert">
      <div className="error-banner-header">
        <strong>{message}</strong>
        {onDismiss && (
          <button type="button" onClick={onDismiss} className="btn-link">
            Dismiss
          </button>
        )}
      </div>
      {details.length > 0 && (
        <ul className="error-details">
          {details.map((detail, idx) => (
            <li key={`${idx}-${detail}`}>{detail}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
