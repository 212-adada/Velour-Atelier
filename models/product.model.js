/*
 * File: models/product.model.js
 * Purpose: the product model required by the COMP229 brief. It contains the
 * five core fields (name, description, price, quantity, category) plus the
 * merchandising fields needed by the storefront and admin studio.
 */
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'A product name is required'],
      trim: true,
      maxlength: [90, 'Product name is too long']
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
      required: [true, 'A product description is required'],
      trim: true,
      maxlength: [600, 'Description is too long']
    },
    price: {
      type: Number,
      required: [true, 'A price is required'],
      min: [0, 'Price cannot be negative']
    },
    quantity: {
      type: Number,
      required: [true, 'A quantity is required'],
      min: [0, 'Quantity cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'Quantity must be a whole number'
      }
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'A category is required']
    },
    material: {
      type: String,
      trim: true,
      maxlength: [90, 'Material note is too long']
    },
    care: {
      type: String,
      trim: true,
      maxlength: [90, 'Care note is too long']
    },
    image: {
      type: String,
      default: '/images/products/aurelia-silk-slip-dress.jpg'
    },
    published: {
      type: Boolean,
      default: true
    },
    featured: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        delete ret.__v;
        return ret;
      }
    }
  }
);

productSchema.virtual('inStock').get(function inStock() {
  return this.quantity > 0;
});

productSchema.virtual('stockLabel').get(function stockLabel() {
  if (this.quantity === 0) return 'Sold out';
  if (this.quantity <= 3) return `Only ${this.quantity} left`;
  return 'In stock';
});

productSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('Product', productSchema);
