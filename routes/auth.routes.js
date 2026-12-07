/*
 * File: routes/auth.routes.js
 * Purpose: browser sign-in, registration and sign-out.
 */
const express = require('express');
const authController = require('../controllers/auth.controller');
const { loginLimiter } = require('../middleware/rateLimit');

const router = express.Router();

router.get('/login', authController.showLogin);
router.post('/login', loginLimiter, authController.login);
router.get('/register', authController.showRegister);
router.post('/register', authController.register);
router.post('/logout', authController.logout);

module.exports = router;
