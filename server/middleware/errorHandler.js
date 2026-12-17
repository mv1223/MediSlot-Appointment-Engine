/**
 * Centralized Express error handler.
 * Maps MongoDB duplicate key errors (code 11000) to HTTP 409 Conflict so
 * simultaneous double-booking attempts receive a clear conflict response.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  if (err && err.code === 11000) {
    return res.status(409).json({
      message: 'This slot was just booked by another patient.',
    });
  }

  if (err && err.name === 'CastError') {
    return res.status(400).json({
      message: `Invalid ${err.path}: ${err.value}`,
    });
  }

  if (err && err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      message: messages.join(', '),
    });
  }

  console.error('Unhandled server error:', err);
  return res.status(err.statusCode || 500).json({
    message: err.message || 'Internal server error',
  });
};

module.exports = errorHandler;
