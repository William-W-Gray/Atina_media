const mongoose = require('mongoose');

/**
 * Connect to MongoDB Atlas
 * Used for: Music, Video, Blog content metadata
 */
async function connectMongoDB() {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    global.mongoConnected = true;
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);

    mongoose.connection.on('disconnected', () => {
      global.mongoConnected = false;
      console.warn('⚠️  MongoDB disconnected');
    });

    mongoose.connection.on('reconnected', () => {
      global.mongoConnected = true;
      console.log('✅ MongoDB reconnected');
    });

  } catch (error) {
    global.mongoConnected = false;
    console.error('❌ MongoDB connection failed:', error.message);
    console.log('⚠️  Running without MongoDB - some features may be unavailable');
  }
}

module.exports = { connectMongoDB };
