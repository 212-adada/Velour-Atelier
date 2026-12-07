/*
 * File: middleware/rateLimit.js
 * Purpose: slow down repeated credential attempts on the two login forms.
 * The renderer differs for the HTML and JSON entry points.
 */
const rateLimit = require('express-rate-limit');

const loginLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  handler: (req, res) => {
    if (req.originalUrl.startsWith('/api')) {
      return res.status(429).json({
        status: 'fail',
        message: 'Too many attempts. Please wait ten minutes and try again.'
      });
    }
    return res.status(429).render('error', {
      title: 'Too many attempts — Velour',
      activeNav: '',
      statusCode: 429,
      message: 'Too many sign-in attempts. Please wait ten minutes and try again.',
      stack: null
    });
  }
});

module.exports = { loginLimiter };
