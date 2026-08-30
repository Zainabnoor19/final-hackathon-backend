import mongoose from "mongoose";

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error(
        "MONGO_URI is not defined"
      );
    }

    if (
      mongoose.connection.readyState ===
      1
    ) {
      console.log(
        "MongoDB already connected"
      );

      return;
    }

    await mongoose.connect(
      process.env.MONGO_URI
    );

    console.log(
      "MongoDB Connected"
    );
  } catch (error) {
    console.error(
      "MongoDB Connection Error:",
      error.message
    );

    throw error;
  }
};

export default connectDB;
