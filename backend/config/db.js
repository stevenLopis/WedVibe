const mongoose = require('mongoose');

let mongoServer = null;

const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error(
      'MONGO_URI is not defined. Please configure MONGO_URI in backend/.env (see backend/.env.example).'
    );
  }

  mongoose.set('strictQuery', true);

  try {
    const conn = await mongoose.connect(uri, {
      dbName: 'wedvibe',
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`MongoDB connected: ${conn.connection.host} (database: ${conn.connection.name})`);
    return conn;
  } catch (err) {
    if (process.env.NODE_ENV === 'production') throw err;
    console.warn(`Atlas connection failed (${err.message}). Falling back to in-memory MongoDB for development.`);
    const { MongoMemoryServer } = require('mongodb-memory-server');
    mongoServer = await MongoMemoryServer.create();
    const memUri = mongoServer.getUri();
    const conn = await mongoose.connect(memUri, { dbName: 'wedvibe' });
    console.log(`MongoDB connected (in-memory): ${conn.connection.host} (database: ${conn.connection.name})`);
    return conn;
  }
};

module.exports = connectDB;
