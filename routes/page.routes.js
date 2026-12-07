/*
 * File: routes/page.routes.js
 * Purpose: public HTML routes and the signed-in account page.
 */
const express = require('express');
const pageController = require('../controllers/page.controller');
const authController = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', pageController.home);
router.get('/products', pageController.products);
router.get('/products/:slug', pageController.productDetail);
router.get('/about', pageController.about);
router.get('/api-docs', pageController.apiDocs);
router.get('/account', protect, authController.account);

module.exports = router;
