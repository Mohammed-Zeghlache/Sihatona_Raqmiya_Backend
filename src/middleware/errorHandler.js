// Wraps async controllers so rejected promises reach the error handler
const asyncHandler = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const notFound = (req, res) => res.status(404).json({ error: 'Route not found' });

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  console.error('❌ DB ERROR:', err.message);
  res.status(err.status || 500).json({ error: err.message });
};

module.exports = { asyncHandler, notFound, errorHandler };
