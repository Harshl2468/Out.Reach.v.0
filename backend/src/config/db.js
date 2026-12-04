import mongoose from 'mongoose';

const connectDB = async () => {
  const { MONGO_URI } = process.env;

  if (!MONGO_URI) {
    throw new Error('MONGO_URI is required. Set it in backend/.env.');
  }

  await mongoose.connect(MONGO_URI);
  console.log(`MongoDB connected: ${mongoose.connection.name}`);
};

export default connectDB;
