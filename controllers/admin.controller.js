/*
 * File: controllers/admin.controller.js
 * Purpose: the authenticated atelier workspace. Every product action in the
 * brief's "full CRUD" requirement is available here through EJS forms.
 */
const Product = require('../models/product.model');
const Category = require('../models/category.model');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const validateProduct = require('../utils/validateProduct');
const { uniqueSlug } = require('../utils/slugify');

const IMAGE_LIBRARY = [
  'aurelia-silk-slip-dress.jpg',
  'marlowe-wrap-midi-dress.jpg',
  'nocturne-velvet-gown.jpg',
  'hawthorne-linen-shirt.jpg',
  'kingsley-wool-blazer.jpg',
  'bastion-trench-coat.jpg',
  'juniper-denim-pinafore.jpg',
  'pixel-pop-hoodie.jpg',
  'bloom-tulle-party-dress.jpg'
].map((file) => `/images/products/${file}`);

const productValues = (product) => ({
  name: product.name || '',
  description: product.description || '',
  price: product.price ?? '',
  quantity: product.quantity ?? 0,
  category: product.category ? product.category.toString() : '',
  material: product.material || '',
  care: product.care || '',
  image: product.image || IMAGE_LIBRARY[0],
  published: product.published !== false,
  featured: product.featured === true
});

const renderForm = async (req, res, options) => {
  const categories = await Category.find().sort({ order: 1 }).lean();
  return res.status(options.status || 200).render('admin/product-form', {
    title: options.isEdit ? `Edit ${options.product.name || 'piece'} — Velour Studio` : 'New piece — Velour Studio',
    description: 'Create or edit a piece in the Velour product catalogue.',
    activeNav: 'admin',
    isEdit: options.isEdit,
    product: options.product,
    categories,
    values: options.values,
    errors: options.errors || {},
    imageLibrary: IMAGE_LIBRARY
  });
};

exports.dashboard = asyncHandler(async (req, res) => {
  const [total, published, drafts, lowStock, inventory, categories, products] = await Promise.all([
    Product.countDocuments(),
    Product.countDocuments({ published: true }),
    Product.countDocuments({ published: false }),
    Product.countDocuments({ quantity: { $lte: 5 } }),
    Product.aggregate([{ $group: { _id: null, units: { $sum: '$quantity' } } }]),
    Category.countDocuments(),
    Product.find().populate('category').sort({ updatedAt: -1, _id: 1 })
  ]);

  return res.render('admin/dashboard', {
    title: 'Product studio — Velour',
    description: 'The atelier workspace for managing the Velour catalogue.',
    activeNav: 'admin',
    stats: {
      total,
      published,
      drafts,
      lowStock,
      inventory: inventory[0] ? inventory[0].units : 0,
      categories
    },
    products
  });
});

exports.newProduct = asyncHandler(async (req, res) => renderForm(req, res, {
  isEdit: false,
  product: { _id: null, name: 'New piece' },
  values: {
    name: '',
    description: '',
    price: '',
    quantity: 1,
    category: '',
    material: '',
    care: '',
    image: IMAGE_LIBRARY[0],
    published: true,
    featured: false
  }
}));

exports.createProduct = asyncHandler(async (req, res, next) => {
  const { errors, values, isValid } = validateProduct(req.body);

  if (isValid) {
    const category = await Category.findById(values.category);
    if (!category) errors.category = 'That department does not exist.';
  }

  if (!isValid || Object.keys(errors).length) {
    return renderForm(req, res, {
      status: 400,
      isEdit: false,
      product: { _id: null, name: values.name || 'New piece' },
      values,
      errors
    });
  }

  const slug = await uniqueSlug(Product, values.name);
  await Product.create({ ...values, slug });

  return res.redirect('/admin?notice=created');
});

exports.editProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) return next(new AppError('That product could not be found.', 404));

  return renderForm(req, res, {
    isEdit: true,
    product,
    values: productValues(product)
  });
});

exports.updateProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) return next(new AppError('That product could not be found.', 404));

  const { errors, values, isValid } = validateProduct(req.body);

  if (isValid) {
    const category = await Category.findById(values.category);
    if (!category) errors.category = 'That department does not exist.';
  }

  if (!isValid || Object.keys(errors).length) {
    return renderForm(req, res, {
      status: 400,
      isEdit: true,
      product,
      values,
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
  return res.redirect('/admin?notice=updated');
});

exports.deleteProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return next(new AppError('That product could not be found.', 404));

  return res.redirect('/admin?notice=deleted');
});
