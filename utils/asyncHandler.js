/*
 * File: utils/asyncHandler.js
 * Purpose: forward rejected promises from Express 4 controllers to the
 * central error handler without repeating try/catch blocks.
 */
module.exports = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
