const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error(
      'MONGO_URI is not defined. Please configure MONGO_URI in backend/.env (see backend/.env.example).'
    );
  }

  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(uri, {
    dbName: 'wedvibe',
    serverSelectionTimeoutMS: 10000,
  });
  console.log(`MongoDB connected: ${conn.connection.host} (database: ${conn.connection.name})`);
  return conn;
};

module.exports = connectDB;
