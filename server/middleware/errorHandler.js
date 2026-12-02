const errorHandler = (err, req, res, next) => {
  if (process.env.NODE_ENV !== 'test') {
    console.error(err.stack || err.message);
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: `Invalid ${err.path || 'identifier'}` });
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({ success: false, message: messages.join(', ') || 'Validation failed' });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'record';
    return res.status(409).json({ success: false, message: `A ${field} with that value already exists` });
  }

  if (err.name === 'MulterError') {
    return res.status(400).json({ success: false, message: err.message || 'File upload error' });
  }

  const status = err.statusCode || 500;
  res.status(status).json({ success: false, message: err.message || 'Server error' });
};

module.exports = errorHandler;
