/*
 * File: controllers/api/product.controller.js
 * Purpose: REST product endpoints. Reads are public; writes are protected
 * by JWT and restricted to the admin role.
 */
const mongoose = require('mongoose');
const Product = require('../../models/product.model');
const Category = require('../../models/category.model');
const AppError = require('../../utils/AppError');
const asyncHandler = require('../../utils/asyncHandler');
const validateProduct = require('../../utils/validateProduct');
const { uniqueSlug } = require('../../utils/slugify');
const escapeRegex = require('../../utils/escapeRegex');

const isAdmin = (req) => req.user && req.user.role === 'admin';

const visibleFilter = (req) => (isAdmin(req) ? {} : { published: true });

exports.getAll = asyncHandler(async (req, res) => {
  const filter = { ...visibleFilter(req) };
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));

  if (req.query.name) {
    const term = new RegExp(escapeRegex(String(req.query.name).slice(0, 80)), 'i');
    filter.name = term;
  }

  if (req.query.category) {
    const category = await Category.findOne({ slug: String(req.query.category).toLowerCase() });
    if (!category) {
      return res.status(200).json({ status: 'success', count: 0, results: 0, page, pages: 0, data: [] });
    }
    filter.category = category._id;
  }

  if (req.query.published !== undefined && isAdmin(req)) {
    filter.published = String(req.query.published) === 'true';
  }

  const sortMap = {
    newest: { createdAt: -1, _id: 1 },
    oldest: { createdAt: 1, _id: 1 },
    'price-asc': { price: 1, _id: 1 },
    'price-desc': { price: -1, _id: 1 },
    name: { name: 1, _id: 1 }
  };
  const sort = sortMap[req.query.sort] || sortMap.newest;

  const total = await Product.countDocuments(filter);
  const pages = Math.ceil(total / limit) || 0;
  const products = await Product.find(filter)
    .populate('category')
    .sort(sort)
    .skip((page - 1) * limit)
    .limit(limit);

  return res.status(200).json({
    status: 'success',
    count: total,
    results: products.length,
    page,
    pages,
    data: products
  });
});

exports.getOne = asyncHandler(async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return next(new AppError('That product id is not valid.', 400));
  }

  const product = await Product.findById(req.params.id).populate('category');
  if (!product || (!product.published && !isAdmin(req))) {
    return next(new AppError('No product found with that id.', 404));
  }

  return res.status(200).json({ status: 'success', data: product });
});

exports.create = asyncHandler(async (req, res) => {
  const { errors, values, isValid } = validateProduct(req.body);

  if (isValid) {
    const category = await Category.findById(values.category);
    if (!category) errors.category = 'That department does not exist.';
  }

  if (!isValid || Object.keys(errors).length) {
    return res.status(400).json({
      status: 'fail',
      message: Object.values(errors)[0],
      errors
    });
  }

  const slug = await uniqueSlug(Product, values.name);
  const product = await Product.create({ ...values, slug });
  await product.populate('category');

  return res.status(201).json({ status: 'success', data: product });
});

exports.update = asyncHandler(async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return next(new AppError('That product id is not valid.', 400));
  }

  const product = await Product.findById(req.params.id);
  if (!product) return next(new AppError('No product found with that id.', 404));

  const allowed = ['name', 'description', 'price', 'quantity', 'category', 'material', 'care', 'image', 'published', 'featured'];
  const incoming = {};
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) incoming[field] = req.body[field];
  });

  const merged = {
    ...product.toObject(),
    category: product.category.toString(),
    ...incoming
  };
  const { errors, values, isValid } = validateProduct(merged);

  if (isValid) {
    const category = await Category.findById(values.category);
    if (!category) errors.category = 'That department does not exist.';
  }

  if (!isValid || Object.keys(errors).length) {
    return res.status(400).json({
      status: 'fail',
      message: Object.values(errors)[0],
      errors
    });
  }

  product.set({
    name: values.name,
    description: values.description,
    price: values.price,
    quantity: values.quantity,
    category: values.category,
    material: values.material,
    care: values.care,
    image: values.image,
    published: values.published,
    featured: values.featured
  });

  await product.save();
  await product.populate('category');

  return res.status(200).json({ status: 'success', data: product });
});

exports.remove = asyncHandler(async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return next(new AppError('That product id is not valid.', 400));
  }

  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return next(new AppError('No product found with that id.', 404));

  return res.status(200).json({ status: 'success', data: null });
});
