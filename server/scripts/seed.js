require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const bcrypt = require('bcryptjs');

// Default Admin profile details
const defaultAdminProfile = {
  name: 'Saqline Hossain',
  email: 'saqline@nova.edu',
  password: 'password123',
  phoneNumber: '01711111111',
  rollNumber: 'ADMIN',
  role: 'admin',
  isApproved: true
};

const seedDB = async (customAdminData = null) => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/novaeducation';
    console.log('Connecting to database:', mongoUri);
    await mongoose.connect(mongoUri);
    console.log('Database connected.');

    const targetAdmin = customAdminData || defaultAdminProfile;

    // Remove legacy default admin account if it exists
    await User.deleteOne({ email: 'admin@nova.edu' });

    // Check if admin user already exists to prevent duplicate seeding
    const existingAdmin = await User.findOne({ email: targetAdmin.email });

    if (existingAdmin) {
      console.log(`Admin account (${targetAdmin.email}) already exists in the database. Existing data preserved.`);
    } else {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(targetAdmin.password, salt);

      await User.create({
        name: targetAdmin.name,
        email: targetAdmin.email,
        password: hashedPassword,
        rawPassword: targetAdmin.password,
        role: 'admin',
        phoneNumber: targetAdmin.phoneNumber || '01711111111',
        rollNumber: targetAdmin.rollNumber || 'ADMIN',
        isApproved: true
      });
      console.log(`Successfully seeded Admin account: ${targetAdmin.email}`);
    }

    if (require.main === module) {
      await mongoose.connection.close();
      console.log('Database connection closed.');
    }
  } catch (error) {
    console.error('Error seeding database:', error);
    if (require.main === module) process.exit(1);
  }
};

if (require.main === module) {
  seedDB();
}

module.exports = seedDB;
