const mongoose = require('mongoose');
require('dotenv').config();

// Support multiple env var names and optionally append DB_NAME
let MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || process.env.MONGODB || '';
if (!MONGO_URI) {
  MONGO_URI = 'mongodb://127.0.0.1:27017/authdb';
} else if (process.env.DB_NAME) {
  // If the URI doesn't already include a database name, append DB_NAME
  const hasDbName = /\/[A-Za-z0-9_\-]+(?:\?|$)/.test(MONGO_URI);
  if (!hasDbName) {
    const dbName = process.env.DB_NAME.replace(/^"|"$/g, '');
    MONGO_URI = MONGO_URI.replace(/\/+$/, '') + '/' + dbName;
  }
}

const initializeDatabase = async () => {
  try {
    await mongoose.connect(MONGO_URI, {
      autoIndex: true
    });
    console.log('Connected to MongoDB');
  } catch (err) {
    console.error('Error connecting to MongoDB:', err);
    throw err;
  }
};

module.exports = {
  initializeDatabase,
  mongoose
};
