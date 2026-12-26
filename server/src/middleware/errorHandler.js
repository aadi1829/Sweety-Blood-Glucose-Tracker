export function errorHandler(error, req, res, next) {
  const status = error.status || 500;

  if (status === 500) {
    console.error(error);
  }

  const message = status === 500 ? 'Something went wrong. Please try again.' : error.message;

  res.status(status).json({ message });
}
