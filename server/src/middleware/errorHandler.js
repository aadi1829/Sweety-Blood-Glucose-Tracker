export function errorHandler(error, req, res, next) {
  const status = error.status || 500;

  if (status === 500) {
    console.error(error);
  }

  let message = error.message;

  if (status === 500) {
    message = 'Something went wrong. Please try again.';
  } else if (error.type === 'entity.parse.failed') {
    message = 'The request body is not valid JSON.';
  }

  res.status(status).json({ message });
}
