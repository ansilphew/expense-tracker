export function notFound(req, res) {
  res.status(404).json({ message: 'Route not found' });
}
export function errorHandler(error, req, res, next) {
  const status = error.status || (error.name === 'ValidationError' ? 400 : 500);
  if (status >= 500) console.error(error);
  res
    .status(status)
    .json({ message: status >= 500 ? 'Something went wrong. Please try again.' : error.message });
}
