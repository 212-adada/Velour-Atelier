/*
 * File: middleware/error.js
 * Purpose: one not-found handler and one error handler that knows whether
 * the caller expects a page or JSON.
 */
const AppError = require('../utils/AppError');

const notFound = (req, res, next) => {
  next(new AppError(`We could not find ${req.originalUrl}.`, 404));
};

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Something went wrong.';

  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'That identifier is not valid.';
  }

  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue || {})[0] || 'value';
    message = `That ${field} is already in use.`;
  }

  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map((item) => item.message).join(' ');
  }

  if (statusCode >= 500) {
    console.error(err);
    message = 'Something went wrong on our side. Please try again.';
  }

  if (req.originalUrl.startsWith('/api')) {
    return res.status(statusCode).json({
      status: statusCode >= 500 ? 'error' : 'fail',
      message
    });
  }

  if (statusCode === 401 && req.accepts('html')) {
    return res.redirect(`/login?next=${encodeURIComponent(req.originalUrl)}`);
  }

  return res.status(statusCode).render('error', {
    title: `${statusCode} — Velour`,
    activeNav: '',
    statusCode,
    message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : null
  });
};

module.exports = { notFound, errorHandler };
