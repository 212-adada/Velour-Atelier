/*
 * File: controllers/auth.controller.js
 * Purpose: browser authentication. Registration signs the new customer in,
 * login chooses the right landing page, and logout clears the HTTP-only
 * JWT cookie. JSON counterparts live in api/auth.controller.js.
 */
const User = require('../models/user.model');
const asyncHandler = require('../utils/asyncHandler');
const { comparePassword } = require('../utils/password');
const { signToken, setAuthCookie, clearAuthCookie } = require('../utils/token');

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

const safeNext = (value) => {
  if (typeof value !== 'string') return null;
  if (!value.startsWith('/') || value.startsWith('//')) return null;
  return value;
};

const landingFor = (user, next) => {
  if (next) return next;
  return user.role === 'admin' ? '/admin' : '/account';
};

exports.showLogin = asyncHandler(async (req, res) => {
  if (req.user) return res.redirect(landingFor(req.user));

  return res.render('auth/login', {
    title: 'Sign in — Velour',
    description: 'Sign in to your Velour account or the atelier workspace.',
    activeNav: 'account',
    error: null,
    values: { email: '' },
    next: safeNext(req.query.next) || ''
  });
});

exports.login = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const next = safeNext(req.body.next);
  const values = { email };

  if (!email || !password) {
    return res.status(400).render('auth/login', {
      title: 'Sign in — Velour',
      description: 'Sign in to your Velour account or the atelier workspace.',
      activeNav: 'account',
      error: 'Enter both your email address and password.',
      values,
      next: next || ''
    });
  }

  const user = await User.findOne({ email }).select('+password');
  const valid = user ? await comparePassword(password, user.password) : false;

  if (!user || !valid) {
    return res.status(401).render('auth/login', {
      title: 'Sign in — Velour',
      description: 'Sign in to your Velour account or the atelier workspace.',
      activeNav: 'account',
      error: 'Email or password is incorrect. Please try again.',
      values,
      next: next || ''
    });
  }

  const token = signToken(user);
  setAuthCookie(res, token);
  return res.redirect(landingFor(user, next));
});

exports.showRegister = asyncHandler(async (req, res) => {
  if (req.user) return res.redirect('/account');

  return res.render('auth/register', {
    title: 'Create an account — Velour',
    description: 'Create a Velour account to keep your details with the atelier.',
    activeNav: 'account',
    errors: {},
    values: { name: '', email: '' }
  });
});

exports.register = asyncHandler(async (req, res) => {
  const values = {
    name: String(req.body.name || '').trim(),
    email: String(req.body.email || '').trim().toLowerCase()
  };
  const password = String(req.body.password || '');
  const confirmPassword = String(req.body.confirmPassword || '');
  const errors = {};

  if (!values.name) errors.name = 'Please tell us your name.';
  else if (values.name.length > 60) errors.name = 'Keep your name under 60 characters.';

  if (!values.email) errors.email = 'An email address is required.';
  else if (!EMAIL_PATTERN.test(values.email)) errors.email = 'Enter a valid email address.';

  if (!password) errors.password = 'Choose a password.';
  else if (password.length < 8) errors.password = 'Use at least 8 characters.';

  if (password !== confirmPassword) errors.confirmPassword = 'The passwords do not match.';

  if (Object.keys(errors).length) {
    return res.status(400).render('auth/register', {
      title: 'Create an account — Velour',
      description: 'Create a Velour account to keep your details with the atelier.',
      activeNav: 'account',
      errors,
      values
    });
  }

  const existing = await User.findOne({ email: values.email });
  if (existing) {
    return res.status(400).render('auth/register', {
      title: 'Create an account — Velour',
      description: 'Create a Velour account to keep your details with the atelier.',
      activeNav: 'account',
      errors: { email: 'An account already exists with this email address.' },
      values
    });
  }

  try {
    const user = await User.create({ ...values, password });
    const token = signToken(user);
    setAuthCookie(res, token);
    return res.redirect('/account?notice=welcome');
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).render('auth/register', {
        title: 'Create an account — Velour',
        description: 'Create a Velour account to keep your details with the atelier.',
        activeNav: 'account',
        errors: { email: 'An account already exists with this email address.' },
        values
      });
    }
    throw error;
  }
});

exports.logout = (req, res) => {
  clearAuthCookie(res);
  res.redirect('/?notice=signedout');
};

exports.account = asyncHandler(async (req, res) => {
  res.render('auth/account', {
    title: 'Your account — Velour',
    description: 'Your Velour account details.',
    activeNav: 'account',
    account: req.user
  });
});
