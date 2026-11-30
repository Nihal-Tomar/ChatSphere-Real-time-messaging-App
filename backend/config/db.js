import mongoose from 'mongoose';

let isConnected = false;

const connectDB = async () => {
  if (isConnected) return;
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.warn('\n⚠️  [ChatSphere DB Warning] MONGO_URI is not set in backend/.env.');
    console.warn('   The server will start, but database operations will require a valid MongoDB connection.\n');
    return;
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      family: 4, // Force IPv4 to prevent querySrv ECONNREFUSED errors on Windows
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = true;
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    isConnected = false;
    console.error(`\n⚠️  [ChatSphere DB Notice] MongoDB connection could not be established: ${error.message}`);
    console.warn('   Common causes:');
    console.warn('   1. IP address not whitelisted on MongoDB Atlas (visit Atlas -> Network Access -> Add IP -> Allow 0.0.0.0/0).');
    console.warn('   2. Atlas cluster has been paused or deleted.');
    console.warn('   3. Local MongoDB server is not running at the specified URI.');
    console.warn('   👉 Note: Server will remain running. You can update MONGO_URI in backend/.env anytime.\n');
  }
};

mongoose.connection.on('disconnected', () => {
  isConnected = false;
  console.warn('⚠️  MongoDB disconnected.');
});

mongoose.connection.on('connected', () => {
  isConnected = true;
  console.log('✅ MongoDB connected.');
});

mongoose.connection.on('reconnected', () => {
  isConnected = true;
  console.log('✅ MongoDB reconnected.');
});

export const getDBStatus = () => ({
  isConnected,
  readyState: mongoose.connection.readyState,
});

export default connectDB;

