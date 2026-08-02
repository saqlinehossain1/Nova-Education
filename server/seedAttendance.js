const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const User = require('./models/User');
const Course = require('./models/Course');
const Batch = require('./models/Batch');
const Attendance = require('./models/Attendance');

async function seedAttendanceData() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB!');

    const batches = await Batch.find({}).populate('students teacher');
    const teachers = await User.find({ role: 'teacher' });
    const students = await User.find({ role: 'student' });
    const admin = await User.findOne({ role: 'admin' });

    if (batches.length === 0) {
      console.log('No batches found to seed attendance for!');
      mongoose.disconnect();
      return;
    }

    console.log(`Found ${batches.length} batches. Clearing existing attendance records...`);
    await Attendance.deleteMany({});

    for (const batch of batches) {
      const batchTeacher = batch.teacher?._id || teachers[0]?._id || admin._id;
      const batchStudents = batch.students && batch.students.length > 0 ? batch.students : students.slice(0, 5);

      // We'll generate 8 class sessions held so far (out of total 24 classes)
      const numSessions = 8;
      console.log(`Seeding ${numSessions} sessions for batch: "${batch.name}"...`);

      for (let i = 1; i <= numSessions; i++) {
        const sessionDate = new Date();
        sessionDate.setDate(sessionDate.getDate() - (numSessions - i) * 2); // Every 2 days

        const teacherStatus = i === 3 ? 'Late' : (i === 6 ? 'Absent' : 'Present');

        const records = batchStudents.map((st, idx) => {
          let status = 'Present';
          if ((idx + i) % 7 === 0) status = 'Absent';
          else if ((idx + i) % 5 === 0) status = 'Late';

          return {
            student: st._id || st,
            status
          };
        });

        await Attendance.create({
          batch: batch._id,
          date: sessionDate,
          markedBy: batchTeacher,
          teacherStatus,
          records
        });
      }
    }

    console.log('Successfully seeded rich attendance data for all batches!');
    mongoose.disconnect();
  } catch (error) {
    console.error('Error seeding attendance:', error);
    mongoose.disconnect();
  }
}

seedAttendanceData();
