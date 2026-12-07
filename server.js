/*
 * COMP229 Project - Part 1
 * File: server.js
 * Purpose: connect to MongoDB first, then start the HTTP server and print
 * the four-line banner used in the running-app screenshot.
 */
require('dotenv').config();

const mongoose = require('mongoose');
const app = require('./app');
const connectDatabase = require('./config/database');

const port = Number(process.env.PORT) || 3100;

const start = async () => {
  await connectDatabase();

  const server = app.listen(port, () => {
    console.log('');
    console.log(`Velour Atelier running at http://localhost:${port}`);
    console.log(`REST API:   http://localhost:${port}/api/products`);
    console.log(`MongoDB:    ${mongoose.connection.name} on ${mongoose.connection.host}`);
    console.log('Press Ctrl+C to stop.');
    console.log('');
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected. The server is still running.');
  });

  const shutdown = (signal) => {
    console.log(`\n${signal} received. Closing the atelier.`);
    server.close(() => {
      mongoose.connection.close(false).then(() => process.exit(0));
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
};

start().catch((error) => {
  console.error(`Unable to start Velour: ${error.message}`);
  process.exit(1);
});
