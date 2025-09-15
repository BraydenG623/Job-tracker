export function errorHandler(err, _req, res, _next) {
  // Basic centralized error handler
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';
  if (process.env.NODE_ENV !== 'test') {
    // eslint-disable-next-line no-console
    console.error('[error]', status, message);
    if (err.stack) console.error(err.stack);
  }
  res.status(status).json({ message });
}

