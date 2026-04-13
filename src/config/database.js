const mongoose = require("mongoose");
const logger = require("../utils/logger.js");

const connectDB = async () => {
  try {
    const uri =
      process.env.NODE_ENV === "test"
        ? process.env.MONGO_URI_TEST
        : process.env.MONGO_URI;

    const conn = await mongoose.connect(uri, {
      maxPoolSize: 10, // to Serve 10 user at a time load balance
      serverSelectionTimeoutMS: 5000, // fast failure if db connection time so failed on 5ms
      socketTimeoutMS: 45000, // request slow then only take time to fulfill not then error
    });

    logger.info(`Mongo DB Connected: ${conn.connection.host}`);
  } catch (error) {
    logger.error(`Mongo DB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

mongoose.connection.on("disconnected", () => {
  logger.warn("Mongo DB DisConnected");
});

mongoose.connection.on("error", (err) => {
  logger.error(`Mongo DB error: ${err.message}`);
});

module.exports = connectDB;
