const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: './server/.env' });
const User = require('../models/User');
const Batch = require('../models/Batch');

async function run() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('--- DB CONNECTED ---');
    
    const allUsers = await User.find({}, 'name email role enrolledCourses guardianPhone phoneNumber');
    console.log('TOTAL USERS COUNT IN DB:', allUsers.length);
    
    const byRole = {};
    allUsers.forEach(u => {
      byRole[u.role] = (byRole[u.role] || 0) + 1;
      console.log(`User: ${u.name} | Email: ${u.email} | Role: ${u.role} | Enrolled Courses: ${u.enrolledCourses ? u.enrolledCourses.length : 0}`);
    });
    
    console.log('\n--- ROLE BREAKDOWN ---');
    console.log(JSON.stringify(byRole, null, 2));

    const batches = await Batch.find({});
    console.log(`\nTOTAL BATCHES COUNT: ${batches.length}`);
    batches.forEach(b => {
      console.log(`Batch: ${b.name} | Course: ${b.course} | Teachers: ${b.teachers?.length || 0} | Students: ${b.students?.length || 0}`);
    });

    process.exit(0);
  } catch (err) {
    console.error('Error querying DB:', err);
    process.exit(1);
  }
}

run();
