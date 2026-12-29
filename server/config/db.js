import mongoose from 'mongoose';

let cachedPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (cachedPromise) {
    return cachedPromise;
  }

  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/ayadati';

    if (mongoUri.includes('<username>') || mongoUri.includes('user:pass')) {
      console.warn('⚠️ Notice: A default MongoDB connection string has been detected. Please update MONGODB_URI in your environment variables.');
    }

    cachedPromise = mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });

    const conn = await cachedPromise;
    console.log('✅ تم الاتصال بقاعدة بيانات MongoDB بنجاح');
    return conn;
  } catch (error) {
    cachedPromise = null;
    console.error(`❌ Error connecting to MongoDB: ${error.message}`);
    console.warn('💡 Make sure your MongoDB Atlas connection string is correctly configured in MONGODB_URI.');
    throw error;
  }
};

export default connectDB;
