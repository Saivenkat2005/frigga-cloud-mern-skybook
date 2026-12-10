export function notFound(req, res) {
  res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} not found.` });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  const status = error.status || (error.name === "ValidationError" ? 400 : 500);
  const message =
    status >= 500 && process.env.NODE_ENV === "production"
      ? "An unexpected server error occurred."
      : error.message;

  if (status >= 500) console.error(error);
  res.status(status).json({ message });
}
