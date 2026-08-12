const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);

    // Drop legacy unique index on enrollments.rollNumber if exists
    try {
      await conn.connection.collection('enrollments').dropIndex('rollNumber_1');
      console.log('Successfully dropped legacy rollNumber_1 index from enrollments collection.');
    } catch (idxErr) {
      // Index already dropped or doesn't exist
    }
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
