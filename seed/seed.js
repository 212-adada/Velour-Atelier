/*
 * File: seed/seed.js
 * Purpose: rebuild the Velour database from a known catalogue. This clears
 * only the velour_atelier database, not any other course database.
 */
require('dotenv').config();

const mongoose = require('mongoose');
const connectDatabase = require('../config/database');
const User = require('../models/user.model');
const Category = require('../models/category.model');
const Product = require('../models/product.model');
const data = require('./marketplace-data');

const seed = async () => {
  await connectDatabase();

  await Promise.all([
    Product.deleteMany({}),
    Category.deleteMany({}),
    User.deleteMany({})
  ]);

  const categories = await Category.create(data.categories);
  const bySlug = new Map(categories.map((category) => [category.slug, category._id]));

  const products = data.products.map((product) => ({
    ...product,
    category: bySlug.get(product.category)
  }));

  await Product.create(products);
  await User.create(data.users);

  const published = products.filter((product) => product.published).length;

  console.log('');
  console.log(`Seed complete: ${categories.length} departments, ${products.length} products, ${published} published.`);
  console.log('Admin:    admin@velour.store / VelourAdmin2026');
  console.log('Customer: customer@velour.store / VelourGuest2026');
  console.log('');

  await mongoose.connection.close();
};

seed().catch(async (error) => {
  console.error(`Seed failed: ${error.message}`);
  await mongoose.connection.close();
  process.exit(1);
});
