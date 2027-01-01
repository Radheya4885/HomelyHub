import mongoose from "mongoose";

let usingMongo = false;

export const isUsingMongo = () => usingMongo;

export const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.log(
      "MONGO_URI not set — running with local JSON fallback store (backend/data)."
    );
    return false;
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
    usingMongo = true;
    console.log(`MongoDB connected: ${mongoose.connection.host}`);
    return true;
  } catch (error) {
    usingMongo = false;
    console.warn(
      `Could not connect to MongoDB (${error.message}). Falling back to local JSON store (backend/data).`
    );
    return false;
  }
};
