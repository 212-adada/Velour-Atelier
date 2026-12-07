/*
 * File: utils/escapeRegex.js
 * Purpose: keep user search terms literal when building a MongoDB regex.
 */
const escapeRegex = (value = '') => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

module.exports = escapeRegex;
