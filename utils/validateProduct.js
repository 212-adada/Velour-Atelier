/*
 * File: utils/validateProduct.js
 * Purpose: shared validation for the HTML admin form and the REST API so
 * both entry points enforce the same product rules.
 */
const IMAGE_PATTERN = /^(https?:\/\/|\/images\/|\/uploads\/)/i;

const asNumber = (value) => {
  if (typeof value === 'number') return value;
  if (typeof value !== 'string' || !value.trim()) return Number.NaN;
  return Number(value.replace(/[$,\s]/g, ''));
};

const validateProduct = (body, { partial = false } = {}) => {
  const errors = {};
  const values = {
    name: typeof body.name === 'string' ? body.name.trim() : '',
    description: typeof body.description === 'string' ? body.description.trim() : '',
    price: asNumber(body.price),
    quantity: asNumber(body.quantity),
    category: typeof body.category === 'string' ? body.category.trim() : '',
    material: typeof body.material === 'string' ? body.material.trim() : '',
    care: typeof body.care === 'string' ? body.care.trim() : '',
    image: typeof body.image === 'string' ? body.image.trim() : '',
    published: body.published === true || body.published === 'on' || body.published === 'true',
    featured: body.featured === true || body.featured === 'on' || body.featured === 'true'
  };

  if (!partial || body.name !== undefined) {
    if (!values.name) errors.name = 'A product name is required.';
    else if (values.name.length > 90) errors.name = 'Keep the name under 90 characters.';
  }

  if (!partial || body.description !== undefined) {
    if (!values.description) errors.description = 'A short description is required.';
    else if (values.description.length > 600) errors.description = 'Keep the description under 600 characters.';
  }

  if (!partial || body.price !== undefined) {
    if (!Number.isFinite(values.price)) errors.price = 'Enter a price.';
    else if (values.price < 0) errors.price = 'Price cannot be negative.';
    else if (values.price > 10000) errors.price = 'Price looks too high for this boutique.';
  }

  if (!partial || body.quantity !== undefined) {
    if (!Number.isFinite(values.quantity)) errors.quantity = 'Enter the quantity in stock.';
    else if (!Number.isInteger(values.quantity) || values.quantity < 0) errors.quantity = 'Quantity must be a whole number of zero or more.';
    else if (values.quantity > 999) errors.quantity = 'Quantity cannot exceed 999.';
  }

  if (!partial || body.category !== undefined) {
    if (!values.category) errors.category = 'Choose a department.';
  }

  if (!partial || body.image !== undefined) {
    if (!values.image) errors.image = 'Add an image path.';
    else if (!IMAGE_PATTERN.test(values.image)) errors.image = 'Use a local /images/ path or a full https:// URL.';
  }

  if (!partial || body.material !== undefined) {
    if (values.material.length > 90) errors.material = 'Keep the material note under 90 characters.';
  }

  if (!partial || body.care !== undefined) {
    if (values.care.length > 90) errors.care = 'Keep the care note under 90 characters.';
  }

  return { errors, values, isValid: Object.keys(errors).length === 0 };
};

module.exports = validateProduct;
