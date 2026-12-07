/*
 * File: models/category.model.js
 * Purpose: the three departments shown on the storefront. Categories are
 * seeded and referenced by products; the brief only requires the name.
 */
const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'A category name is required'],
      trim: true,
      unique: true,
      maxlength: [40, 'Category name is too long']
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    description: {
      type: String,
      trim: true,
      maxlength: [160, 'Category description is too long']
    },
    image: {
      type: String,
      default: '/images/hero.jpg'
    },
    order: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Category', categorySchema);
