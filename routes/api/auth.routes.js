/*
 * File: routes/api/auth.routes.js
 * Purpose: JSON authentication endpoints.
 */
const express = require('express');
const apiAuth = require('../../controllers/api/auth.controller');
const { protect } = require('../../middleware/auth');
const { loginLimiter } = require('../../middleware/rateLimit');

const router = express.Router();

router.post('/register', apiAuth.register);
router.post('/login', loginLimiter, apiAuth.login);
router.get('/me', protect, apiAuth.me);

module.exports = router;
