/*
 * File: routes/api/product.routes.js
 * Purpose: REST routes for the product resource. GET is public; POST, PUT
 * and DELETE require a JWT belonging to an admin account.
 */
const express = require('express');
const productController = require('../../controllers/api/product.controller');
const { protect, restrictTo } = require('../../middleware/auth');

const router = express.Router();

router
  .route('/')
  .get(productController.getAll)
  .post(protect, restrictTo('admin'), productController.create);

router
  .route('/:id')
  .get(productController.getOne)
  .put(protect, restrictTo('admin'), productController.update)
  .delete(protect, restrictTo('admin'), productController.remove);

module.exports = router;
