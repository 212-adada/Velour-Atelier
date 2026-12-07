/*
 * File: controllers/page.controller.js
 * Purpose: public storefront pages. The collection supports department
 * filtering, search, sorting and pagination without exposing drafts.
 */
const Product = require('../models/product.model');
const Category = require('../models/category.model');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const escapeRegex = require('../utils/escapeRegex');

const SORT_OPTIONS = {
  newest: { createdAt: -1, _id: 1 },
  'price-asc': { price: 1, _id: 1 },
  'price-desc': { price: -1, _id: 1 },
  name: { name: 1, _id: 1 }
};

const getPublishedProducts = (filter = {}, limit = 0, sort = { createdAt: -1, _id: 1 }) => {
  let query = Product.find({ published: true, ...filter }).populate('category').sort(sort);
  if (limit) query = query.limit(limit);
  return query;
};

exports.home = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ order: 1 }).lean();
  const counts = await Promise.all(categories.map((category) => Product.countDocuments({
    published: true,
    category: category._id
  })));

  const categoryCards = categories.map((category, index) => ({
    ...category,
    count: counts[index]
  }));

  let featured = await getPublishedProducts({ featured: true }, 3, { _id: 1 });
  if (featured.length < 3) {
    const fallback = await getPublishedProducts({}, 3 - featured.length, { createdAt: -1, _id: 1 });
    const ids = new Set(featured.map((item) => item._id.toString()));
    featured = featured.concat(fallback.filter((item) => !ids.has(item._id.toString())));
  }

  const heroProduct = featured[0] || null;
  const productCount = await Product.countDocuments({ published: true });

  res.render('home', {
    title: 'Velour — A quieter kind of dressing',
    description: 'Velour is a small-batch dress atelier for women, men and teens. An Express, MongoDB and JWT project by Jack Shu.',
    activeNav: 'home',
    categories: categoryCards,
    featured,
    heroProduct,
    productCount
  });
});

exports.products = asyncHandler(async (req, res) => {
  const { category: categorySlug, q = '', sort = 'newest' } = req.query;
  const searchTerm = String(q).trim().slice(0, 80);
  const sortKey = SORT_OPTIONS[sort] ? sort : 'newest';
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const perPage = 9;

  const categories = await Category.find().sort({ order: 1 }).lean();
  const counts = await Promise.all(categories.map((category) => Product.countDocuments({
    published: true,
    category: category._id
  })));

  const filter = { published: true };

  if (categorySlug) {
    const activeCategory = categories.find((category) => category.slug === categorySlug);
    if (!activeCategory) {
      return res.status(404).render('error', {
        title: 'Department not found — Velour',
        activeNav: 'products',
        statusCode: 404,
        message: 'This department does not exist in the atelier.',
        stack: null
      });
    }
    filter.category = activeCategory._id;
  }

  if (searchTerm) {
    const term = new RegExp(escapeRegex(searchTerm), 'i');
    filter.$or = [{ name: term }, { description: term }, { material: term }];
  }

  const total = await Product.countDocuments(filter);
  const allCount = await Product.countDocuments({ published: true });
  const pages = Math.max(1, Math.ceil(total / perPage));
  const products = await Product.find(filter)
    .populate('category')
    .sort(SORT_OPTIONS[sortKey])
    .skip((page - 1) * perPage)
    .limit(perPage);

  const activeCategory = categories.find((category) => category.slug === categorySlug) || null;
  const queryParts = [];
  if (categorySlug) queryParts.push(`category=${encodeURIComponent(categorySlug)}`);
  if (searchTerm) queryParts.push(`q=${encodeURIComponent(searchTerm)}`);
  if (sortKey !== 'newest') queryParts.push(`sort=${encodeURIComponent(sortKey)}`);
  const queryBase = queryParts.join('&');

  res.render('products', {
    title: activeCategory ? `${activeCategory.name} — Velour` : 'The Collection — Velour',
    description: 'Browse every piece in the Velour atelier: womenswear, menswear and young tailoring.',
    activeNav: 'products',
    categories,
    categoryCounts: counts,
    products,
    total,
    allCount,
    page,
    pages,
    activeCategory,
    searchTerm,
    sort: sortKey,
    queryBase
  });
});

exports.productDetail = asyncHandler(async (req, res, next) => {
  const filter = { slug: req.params.slug };
  if (!req.user || req.user.role !== 'admin') filter.published = true;

  const product = await Product.findOne(filter).populate('category');
  if (!product) return next(new AppError('That piece is no longer in the collection.', 404));

  const related = await Product.find({
    published: true,
    category: product.category._id,
    _id: { $ne: product._id }
  })
    .populate('category')
    .sort({ createdAt: -1 })
    .limit(3);

  return res.render('product-detail', {
    title: `${product.name} — Velour`,
    description: product.description.slice(0, 150),
    activeNav: 'products',
    product,
    related
  });
});

exports.about = asyncHandler(async (req, res) => {
  const productCount = await Product.countDocuments({ published: true });
  const categoryCount = await Category.countDocuments();

  res.render('about', {
    title: 'The Atelier — Velour',
    description: 'The story behind Velour: small batches, considered fabrics and a wardrobe designed to outlast the season.',
    activeNav: 'about',
    productCount,
    categoryCount
  });
});

exports.apiDocs = asyncHandler(async (req, res) => {
  const baseUrl = `http://localhost:${process.env.PORT || 3100}`;
  const productCount = await Product.countDocuments();

  res.render('api-docs', {
    title: 'Developer Reference — Velour',
    description: 'JWT authentication and the product REST API behind the Velour storefront.',
    activeNav: 'api-docs',
    baseUrl,
    productCount
  });
});
