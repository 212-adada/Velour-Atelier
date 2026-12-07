/*
 * File: models/user.model.js
 * Purpose: account model for customers and the atelier administrator.
 * Passwords are hashed in a pre-save hook and never selected by default.
 */
const mongoose = require('mongoose');
const { hashPassword } = require('../utils/password');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'A name is required'],
      trim: true,
      maxlength: [60, 'Name is too long']
    },
    email: {
      type: String,
      required: [true, 'An email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address']
    },
    password: {
      type: String,
      required: [true, 'A password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false
    },
    role: {
      type: String,
      enum: ['customer', 'admin'],
      default: 'customer'
    }
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        delete ret.password;
        delete ret.__v;
        return ret;
      }
    }
  }
);

userSchema.pre('save', async function hashNewPassword(next) {
  if (!this.isModified('password')) return next();
  this.password = await hashPassword(this.password);
  return next();
});

userSchema.virtual('initials').get(function initials() {
  return this.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
});

module.exports = mongoose.model('User', userSchema);
