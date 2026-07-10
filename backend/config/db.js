const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Placeholder connection string. In real world, use process.env.MONGO_URI
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/expense_system');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
