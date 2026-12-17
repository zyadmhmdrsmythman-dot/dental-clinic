import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/ayadati';
    
    // Check if user still has placeholder URI
    if (mongoUri.includes('<username>') || mongoUri.includes('user:pass')) {
      console.warn('⚠️Notice: A default MongoDB connection string has been detected. Please update MONGODB_URI in your .env file to connect to your Atlas cloud database..');
    }

    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`✅ تم الاتصال بقاعدة بيانات MongoDB بنجاح`);
  } catch (error) {
    console.error(`❌ Error connecting to MongoDB: ${error.message}`);
    console.warn('💡 Make sure MONGODB_URI is configured correctly in server/.env.');
  }
};

export default connectDB;
