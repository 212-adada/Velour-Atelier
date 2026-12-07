/*
 * File: middleware/auth.js
 * Purpose: resolve the signed-in user from a JWT in the HTTP-only cookie or
 * an Authorization Bearer header, then provide page/API guards.
 */
const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { COOKIE_NAME, clearAuthCookie } = require('../utils/token');

const tokenFromRequest = (req) => {
  if (req.cookies && req.cookies[COOKIE_NAME]) return req.cookies[COOKIE_NAME];
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    return req.headers.authorization.slice(7).trim();
  }
  return null;
};

const isApiRequest = (req) => req.originalUrl.startsWith('/api');

const setCurrentUser = asyncHandler(async (req, res, next) => {
  const token = tokenFromRequest(req);

  if (!token) return next();

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) throw new Error('Account no longer exists');
    req.user = user;
    res.locals.currentUser = user;
    return next();
  } catch (error) {
    if (req.cookies && req.cookies[COOKIE_NAME]) clearAuthCookie(res);
    return next();
  }
});

const protect = (req, res, next) => {
  if (req.user) return next();

  if (isApiRequest(req)) {
    return next(new AppError('Please sign in to access this resource.', 401));
  }

  const nextPath = encodeURIComponent(req.originalUrl);
  return res.redirect(`/login?next=${nextPath}`);
};

const restrictTo = (...roles) => (req, res, next) => {
  if (!req.user) {
    if (isApiRequest(req)) return next(new AppError('Please sign in to access this resource.', 401));
    return res.redirect(`/login?next=${encodeURIComponent(req.originalUrl)}`);
  }

  if (!roles.includes(req.user.role)) {
    return next(new AppError('You do not have permission to perform this action.', 403));
  }

  return next();
};

module.exports = { setCurrentUser, protect, restrictTo, tokenFromRequest };
