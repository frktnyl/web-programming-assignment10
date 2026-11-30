/**
 * Translate Mongoose/MongoDB errors into HTTP responses.
 * Returns true if the error was handled, or calls next(err) for unexpected errors.
 */
export function translateDbError(err, res, next) {
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: 'Validation failed', details });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ error: `Invalid ${err.path || 'id'}` });
  }

  if (err.code === 11000) {
    const message = err.keyPattern?.name
      ? 'An author with this name already exists'
      : 'A book with this title and author already exists';
    return res.status(409).json({ error: message });
  }

  return next(err);
}
