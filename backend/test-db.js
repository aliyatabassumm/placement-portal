require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const models = require("./models");

(async () => {
  try {
    await connectDB();
    console.log(`Loaded ${Object.keys(models).length} models`);
    await mongoose.disconnect();
    console.log("Test passed. Database connection works.");
  } catch (err) {
    console.error("Test failed:", err.message);
    process.exit(1);
  }
})();