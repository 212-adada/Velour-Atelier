/*
 * File: routes/admin.routes.js
 * Purpose: the atelier workspace. Every route requires a signed-in admin.
 */
const express = require('express');
const adminController = require('../controllers/admin.controller');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

router.use(protect, restrictTo('admin'));

router.get('/', adminController.dashboard);
router.get('/products/new', adminController.newProduct);
router.post('/products', adminController.createProduct);
router.get('/products/:id/edit', adminController.editProduct);
router.put('/products/:id', adminController.updateProduct);
router.delete('/products/:id', adminController.deleteProduct);

module.exports = router;
