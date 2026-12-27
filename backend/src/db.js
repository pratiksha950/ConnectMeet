import mongoose from "mongoose";

const connectDB = async () => {
    const mongoUrl = process.env.MONGODB_URL;
    if (!mongoUrl) {
        throw new Error("MONGODB_URL environment variable is required");
    }

    const conn = await mongoose.connect(mongoUrl);
    console.log("connected to mongodb");
    return conn;
}

export default connectDB;