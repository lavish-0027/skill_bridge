import mongoose from 'mongoose';

const globalForMongoose = globalThis;

if (!globalForMongoose._skillbridgeMongoose) {
  globalForMongoose._skillbridgeMongoose = { conn: null, promise: null };
}

const connectDB = async () => {
  const cache = globalForMongoose._skillbridgeMongoose;

  if (cache.conn && mongoose.connection.readyState === 1) {
    return cache.conn;
  }

  if (!process.env.MONGO_URI) {
    const err = new Error('MONGO_URI environment variable is not configured.');
    console.error(`❌ MongoDB Connection Error: ${err.message}`);
    if (!process.env.VERCEL) {
      process.exit(1);
    }
    throw err;
  }

  try {
    if (!cache.promise) {
      cache.promise = mongoose.connect(process.env.MONGO_URI, {
        bufferCommands: false,
      });
    }

    cache.conn = await cache.promise;
    console.log(`✅ MongoDB Connected successfully: ${cache.conn.connection.host} (Database: ${cache.conn.connection.name})`);
    return cache.conn;
  } catch (error) {
    cache.promise = null;
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    if (!process.env.VERCEL) {
      // Terminate local process with failure code to avoid silent failures
      process.exit(1);
    }
    throw error;
  }
};

export default connectDB;
