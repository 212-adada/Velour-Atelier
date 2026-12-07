/*
 * COMP229 Project - Part 1
 * File: app.js
 * Purpose: configure Express, EJS, JSON/forms, cookies, CORS, static assets,
 * pass the signed-in user to every view and mount the HTML/API routers.
 */
require('dotenv').config();

const path = require('path');
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const methodOverride = require('method-override');

const pageRoutes = require('./routes/page.routes');
const authRoutes = require('./routes/auth.routes');
const adminRoutes = require('./routes/admin.routes');
const apiAuthRoutes = require('./routes/api/auth.routes');
const apiProductRoutes = require('./routes/api/product.routes');
const { setCurrentUser } = require('./middleware/auth');
const { attachNotice } = require('./middleware/notice');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();

app.disable('x-powered-by');
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.set('trust proxy', 1);

app.use(cors());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());
app.use(methodOverride((req) => (req.body && req.body._method) || req.query._method));
app.use(express.static(path.join(__dirname, 'public'), {
  maxAge: process.env.NODE_ENV === 'production' ? '7d' : 0
}));

app.use((req, res, next) => {
  res.locals.appName = 'Velour';
  res.locals.year = new Date().getFullYear();
  res.locals.currentUser = null;
  res.locals.currentPath = req.path;
  res.locals.money = (value) => {
    const number = Number(value) || 0;
    return Number.isInteger(number) ? `$${number}` : `$${number.toFixed(2)}`;
  };
  res.locals.dateLabel = (value) => new Date(value).toLocaleDateString('en-CA', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
  next();
});

app.use(attachNotice);
app.use(setCurrentUser);

app.use('/', pageRoutes);
app.use('/', authRoutes);
app.use('/admin', adminRoutes);
app.use('/api/auth', apiAuthRoutes);
app.use('/api/products', apiProductRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
