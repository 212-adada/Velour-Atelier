/*
 * File: utils/slugify.js
 * Purpose: turn a product name into a stable, URL-safe slug and resolve
 * collisions with a numeric suffix.
 */
const slugify = (value = '') => value
  .toString()
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .trim()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .slice(0, 70) || 'piece';

const uniqueSlug = async (Model, base, excludeId = null) => {
  let candidate = slugify(base);
  let suffix = 2;

  while (await Model.exists({ slug: candidate, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) {
    candidate = `${slugify(base)}-${suffix}`;
    suffix += 1;
  }

  return candidate;
};

module.exports = { slugify, uniqueSlug };
