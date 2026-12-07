/*
 * File: utils/password.js
 * Purpose: keep password hashing and comparison in one place.
 */
const bcrypt = require('bcryptjs');

const hashPassword = (password) => bcrypt.hash(password, 12);

const comparePassword = (candidate, stored) => bcrypt.compare(candidate, stored);

module.exports = { hashPassword, comparePassword };
