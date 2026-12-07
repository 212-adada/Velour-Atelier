/*
 * File: controllers/api/auth.controller.js
 * Purpose: JSON register, login and profile endpoints. Tokens are returned
 * in the body for API clients and also placed in the HTTP-only cookie used
 * by the EJS site.
 */
const User = require('../../models/user.model');
const asyncHandler = require('../../utils/asyncHandler');
const { comparePassword } = require('../../utils/password');
const { signToken, setAuthCookie } = require('../../utils/token');

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

exports.register = asyncHandler(async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!name || !email || !password) {
    return res.status(400).json({ status: 'fail', message: 'Name, email and password are required.' });
  }
  if (!EMAIL_PATTERN.test(email)) {
    return res.status(400).json({ status: 'fail', message: 'Please provide a valid email address.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ status: 'fail', message: 'Password must be at least 8 characters.' });
  }

  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(409).json({ status: 'fail', message: 'An account already exists with this email address.' });
  }

  const user = await User.create({ name, email, password });
  const token = signToken(user);
  setAuthCookie(res, token);

  return res.status(201).json({ status: 'success', token, data: { user } });
});

exports.login = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!email || !password) {
    return res.status(400).json({ status: 'fail', message: 'Email and password are required.' });
  }

  const user = await User.findOne({ email }).select('+password');
  const valid = user ? await comparePassword(password, user.password) : false;

  if (!user || !valid) {
    return res.status(401).json({ status: 'fail', message: 'Email or password is incorrect.' });
  }

  const token = signToken(user);
  setAuthCookie(res, token);

  return res.status(200).json({ status: 'success', token, data: { user } });
});

exports.me = asyncHandler(async (req, res) => {
  res.status(200).json({ status: 'success', data: { user: req.user } });
});
