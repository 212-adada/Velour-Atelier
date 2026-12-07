/*
 * File: middleware/notice.js
 * Purpose: small, stateless flash messages carried in the query string.
 * Keeping the JWT flow stateless means no server session store is needed.
 */
const NOTICES = {
  welcome: { type: 'success', text: 'Your Velour account is ready. Welcome in.' },
  signedout: { type: 'neutral', text: 'You have signed out. The collection remains open.' },
  created: { type: 'success', text: 'The new piece is now in the catalogue.' },
  updated: { type: 'success', text: 'The product details have been updated.' },
  deleted: { type: 'neutral', text: 'The piece has been removed from the catalogue.' },
  'signed-in': { type: 'success', text: 'Welcome back to the atelier.' }
};

const attachNotice = (req, res, next) => {
  res.locals.notice = NOTICES[req.query.notice] || null;
  next();
};

module.exports = { attachNotice, NOTICES };
