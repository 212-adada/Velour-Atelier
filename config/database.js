/*
 * COMP229 Project - Part 1
 * File: config/database.js
 * Purpose: create and expose the single Mongoose connection used by the app.
 */
const mongoose = require('mongoose');

const connectDatabase = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/velour_atelier';

  mongoose.set('strictQuery', true);

  try {
    const connection = await mongoose.connect(uri);
    const host = connection.connection.host;
    const name = connection.connection.name;
    console.log(`MongoDB connected: ${host}/${name}`);
    return connection;
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    throw error;
  }
};

module.exports = connectDatabase;
