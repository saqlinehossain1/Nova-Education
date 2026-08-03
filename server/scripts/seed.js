require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const Course = require('../models/Course');
const User = require('../models/User');
const Enrollment = require('../models/Enrollment');
const bcrypt = require('bcryptjs');

const initialCourses = [
  {
    title: "IELTS Diagnostic Test",
    description: "Evaluate your current English level and get an estimated band score before committing to a full program. Includes a full test simulation and diagnostic report.",
    price: 0,
    duration: "15 Mins",
    lecturesCount: 1,
    isTestModule: true,
    timeLimitMinutes: 15,
    passThresholdPercent: 50,
    testQuestions: [
      {
        question: "Select the correct form: 'Neither the instructor nor the students _____ able to access the exam portal yesterday.'",
        options: ["A) was", "B) were", "C) have been", "D) are"],
        correctIndex: 1,
        explanation: "When using 'neither... nor...', the verb agrees with the subject closest to it ('the students' -> 'were')."
      },
      {
        question: "Choose the word closest in meaning to 'SUBSTANTIATE': 'The researcher presented statistical evidence to substantiate her claim.'",
        options: ["A) Contradict", "B) Validate", "C) Simplify", "D) Ignore"],
        correctIndex: 1,
        explanation: "'Substantiate' means to provide evidence to support or prove the truth of something (validate)."
      },
      {
        question: "What is the antonym of 'AMBIGUOUS' in academic writing?",
        options: ["A) Obscure", "B) Precise", "C) Vague", "D) Hesitant"],
        correctIndex: 1,
        explanation: "'Ambiguous' means open to more than one interpretation; its antonym is 'Precise'."
      }
    ],
    syllabus: [
      "IELTS Academic Reading Diagnostic Section",
      "IELTS Academic Writing Task Diagnostic Section",
      "IELTS Academic Listening Diagnostic Section"
    ],
    features: [
      "Duration: Free & Self-paced",
      "Classes: 1 Full Diagnostic Mock Exam",
      "Feedback: Instant Band Score Estimation"
    ],
    isActive: true,
    segment: "Academics"
  },
  {
    title: "Private University Admission Mock Exam",
    description: "Test your preparation with our premium simulated mock exam tailored for NSU, BRAC University, and IUB entrance structures. Real exam timings.",
    price: 0,
    duration: "20 Mins",
    lecturesCount: 1,
    isTestModule: true,
    timeLimitMinutes: 20,
    passThresholdPercent: 50,
    testQuestions: [
      {
        question: "If 3x + 7 = 22, what is the value of 6x - 4?",
        options: ["A) 26", "B) 30", "C) 34", "D) 40"],
        correctIndex: 0,
        explanation: "3x = 15 => x = 5. So 6(5) - 4 = 26."
      },
      {
        question: "Identify the grammatically correct sentence:",
        options: [
          "A) Each of the candidates submit their application online.",
          "B) Each of the candidates submits their application online.",
          "C) Each of the candidates submitting their application online.",
          "D) Each of the candidates are submitting application."
        ],
        correctIndex: 1,
        explanation: "'Each' is singular and takes the singular verb 'submits'."
      }
    ],
    syllabus: [
      "Mathematics Section (Algebra, Geometry, Arithmetic)",
      "English & Sentence Correction Section",
      "Analytical & Logical Reasoning Section"
    ],
    features: [
      "Duration: Free & Self-paced",
      "Classes: 1 Full Admission Mock Exam",
      "Metrics: Sectional breakdown and benchmark ranking"
    ],
    isActive: true,
    segment: "Private University Admission"
  },
  {
    title: "IELTS Regular Program",
    description: "Comprehensive preparation covering all four sections of the IELTS test with 15 practice mocks, recorded video access, and constant batch instructor support.",
    price: 8490,
    discountPercent: 15,
    duration: "3 Months",
    lecturesCount: 36,
    syllabus: [
      "Listening: Skimming details & spelling accuracy tactics",
      "Reading: Speed skimming, matching headings, and True/False/Not Given logic",
      "Writing: Task 1 chart summaries & Task 2 argument structures",
      "Speaking: Part 1 introductory cues, Part 2 cue cards, and Part 3 arguments",
      "Mock Tests: 15 full-length exam simulations with complete reviews"
    ],
    features: [
      "Duration: 3 Months (3 Classes per Week)",
      "Classes: 36 Live Classes",
      "Mocks: 15 full-length mock tests included",
      "Support: Telegram/WhatsApp support by Batch Instructor",
      "Access: Recorded lecture archive",
      "Performance Guarantee: Target Band 5.5 or repeat free"
    ],
    isActive: true,
    segment: "Academics"
  },
  {
    title: "IELTS Crash Course",
    description: "Intensive 6-week preparation designed to teach crucial exam-taking strategies, high-yield grammar rules, and vocabulary hacks to maximize your band score fast.",
    price: 5990,
    discountPercent: 0,
    duration: "1.5 Months",
    lecturesCount: 18,
    syllabus: [
      "High-Frequency IELTS Grammar and Vocabulary booster",
      "Speaking Cue Card drills and conversational fillers",
      "Writing Task 1 & 2 templates for speedy essay writing",
      "Mock Tests: 8 full-length simulated mock tests"
    ],
    features: [
      "Duration: 1.5 Months (3 Classes per Week)",
      "Classes: 18 Live Classes",
      "Mocks: 8 full-length mock tests included",
      "Support: Telegram/WhatsApp support by Batch Instructor",
      "Performance Guarantee: Target Band 5.5 or repeat free"
    ],
    isActive: true,
    segment: "Academics"
  },
  {
    title: "Private University Admission Master Batch (Complete Admission Bootcamp)",
    description: "Our flagship admission bootcamp providing exhaustive preparation for leading private university entrance exams. Covers advanced concepts, shortcuts, and university modules.",
    price: 6990,
    discountPercent: 20,
    duration: "2.5 Months",
    lecturesCount: 40,
    syllabus: [
      "Mathematics: Equations, ratios, functions, and coordinate geometry shortcuts",
      "English: Intensive grammar structures, vocabulary, and reading skimming",
      "Analytical Ability: Puzzle matrices, logic deduction, and pattern recognition",
      "University Modules: Specific focus on NSU, BRAC University, and IUB formats",
      "Exams: Weekly evaluation tests and full admission mocks"
    ],
    features: [
      "Duration: 2.5 Months (4 Classes per Week)",
      "Classes: 40 Live Classes",
      "Exams: Weekly exams & detailed evaluations",
      "Modules: University-specific practice materials",
      "Support: Telegram/WhatsApp support by Batch Instructor"
    ],
    isActive: true,
    segment: "Private University Admission"
  },
  {
    title: "Admission Crash Course (Last 30 Days Crash Course)",
    description: "A fast-paced revision program focusing on high-frequency questions, mock drills, and time management strategies for private university entrance tests.",
    price: 3990,
    discountPercent: 0,
    duration: "1 Month",
    lecturesCount: 16,
    syllabus: [
      "Last 30 Days high-probability Math shortcuts and question banks",
      "Speed reading, sentence correction, and vocabulary crash modules",
      "Mock Tests: 10 full-length simulated mock exams",
      "Review: NSU, BRAC, and IUB past year question walkthroughs"
    ],
    features: [
      "Duration: 1 Month (4 Classes per Week)",
      "Classes: 16 Live Classes",
      "Mocks: 10 full-length mock exams",
      "Support: Telegram/WhatsApp support by Batch Instructor"
    ],
    isActive: true,
    segment: "Private University Admission"
  },
  {
    title: "Spoken & Basic English Foundation Course",
    description: "Master core English grammar, essential vocabulary, and basic conversational fluency. Highly recommended for students aiming for IELTS or University Entrance Exams who require a stronger foundation.",
    price: 3490,
    discountPercent: 10,
    duration: "2 Months",
    lecturesCount: 24,
    syllabus: [
      "Grammar Foundation: Tenses, Subject-Verb Agreement, Passive Voice & Sentence Construction",
      "Vocabulary Builder: 500 High-Frequency Academic Words",
      "Speaking Drills: Pronunciation, Fluency, and Conversational Speaking Exercises",
      "Introductory Reading & Writing: Basic Paragraph Structuring and Skimming Tactics"
    ],
    features: [
      "Duration: 2 Months (3 Classes per Week)",
      "Classes: 24 Live Interactive Classes",
      "Support: Telegram/WhatsApp speaking group with Batch Instructor",
      "Goal: Build readiness for IELTS Band 6.5+ & University Admissions"
    ],
    isActive: true,
    segment: "Academics"
  }
];

const seedDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/novaeducation';
    console.log('Connecting to database:', mongoUri);
    await mongoose.connect(mongoUri);
    console.log('Database connected.');

    // Clear existing data
    await Course.deleteMany({});
    await User.deleteMany({});
    await Enrollment.deleteMany({});
    console.log('Cleared existing courses, users, and enrollments.');

    // Insert courses
    const courses = await Course.insertMany(initialCourses);
    console.log(`Successfully seeded ${courses.length} courses!`);

    const ieltsRegCourseId = courses[2]._id;
    const admissionMasterId = courses[4]._id;

    // Hash passwords
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    // Create Admin
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@nova.edu',
      password: hashedPassword,
      rawPassword: 'password123',
      role: 'admin',
      phoneNumber: '01711111111',
      rollNumber: 'ADMIN',
      isApproved: true
    });
    console.log('Seeded Admin account: admin@nova.edu');

    // Create Lead Teacher 1
    const teacher = await User.create({
      name: 'Teacher User (Lead Instructor)',
      email: 'teacher@nova.edu',
      password: hashedPassword,
      rawPassword: 'password123',
      role: 'teacher',
      phoneNumber: '01722222222',
      rollNumber: 'TEACHER-1',
      isApproved: true
    });
    console.log('Seeded Lead Teacher 1 account: teacher@nova.edu');

    // Create Co-Teacher 2 (Math & Science Specialist)
    const teacher2 = await User.create({
      name: 'Dr. Tanvir Ahmed (Math & Science Mentor)',
      email: 'tanvir@nova.edu',
      password: hashedPassword,
      rawPassword: 'password123',
      role: 'teacher',
      phoneNumber: '01788888888',
      rollNumber: 'TEACHER-2',
      isApproved: true
    });
    console.log('Seeded Co-Teacher 2 account: tanvir@nova.edu');

    // Create Co-Teacher 3 (Verbal & IELTS Specialist)
    const teacher3 = await User.create({
      name: 'Nusrat Jahan (IELTS & Verbal Specialist)',
      email: 'nusrat@nova.edu',
      password: hashedPassword,
      rawPassword: 'password123',
      role: 'teacher',
      phoneNumber: '01799999999',
      rollNumber: 'TEACHER-3',
      isApproved: true
    });
    console.log('Seeded Co-Teacher 3 account: nusrat@nova.edu');

    // Create Approved Student 1 with dashboard metrics
    const approvedStudent = await User.create({
      name: 'Approved Student',
      email: 'approved@student.edu',
      password: hashedPassword,
      rawPassword: 'password123',
      role: 'student',
      phoneNumber: '01733333333',
      guardianPhone: '01711998877',
      whatsappNumber: '01733333333',
      college: 'Notre Dame College',
      district: 'Dhaka',
      preferredUniversity: 'NSU / BRAC University',
      rollNumber: 'NOVA-1000',
      academicCategory: 'SSC/HSC',
      isApproved: true,
      enrolledCourses: [ieltsRegCourseId, admissionMasterId],
      attendanceScore: 92,
      weeklyProgress: 85,
      mockRanking: 4,
      predictedIeltsBand: 6.5,
      missedClassesCount: 1,
      followUpStatus: 'Pending Follow-up',
      followUpNotes: 'Missed class on Tuesday. Needs mentor follow-up call.',
      studyPlanner: [
        { week: 1, task: 'Complete IELTS Listening Diagnostic test', completed: true },
        { week: 1, task: 'Review NSU Algebra Shortcut worksheets', completed: true },
        { week: 2, task: 'Submit IELTS Writing Task 1 essay for AI evaluation', completed: false },
        { week: 2, task: 'Take Private University mock exam 1', completed: false }
      ],
      writingSubmissions: [
        {
          taskTitle: 'IELTS Writing Task 1: Academic Chart Analysis',
          content: 'The graph shows the consumption of fish and different kinds of meat in a European country between 1979 and 2004.',
          taskType: 'Task 1',
          simulatedScore: 6.5,
          simulatedFeedback: 'Good structure and clear comparisons.',
          teacherComments: 'Nice work on the introduction.',
          submittedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
        }
      ]
    });
    console.log('Seeded Approved Student 1 account: approved@student.edu');

    // Create O-Level/A-Level Approved Student 2
    const olevelStudent = await User.create({
      name: 'A-Level Student (Zayan Rahman)',
      email: 'alevel@student.edu',
      password: hashedPassword,
      rawPassword: 'password123',
      role: 'student',
      phoneNumber: '01755555555',
      guardianPhone: '01711223344',
      whatsappNumber: '01755555555',
      college: 'Scholastica International School',
      district: 'Dhaka',
      preferredUniversity: 'IUB / North South University',
      rollNumber: 'NOVA-1002',
      academicCategory: 'O-Level/A-Level',
      isApproved: true,
      enrolledCourses: [ieltsRegCourseId],
      attendanceScore: 98,
      weeklyProgress: 90,
      mockRanking: 2,
      predictedIeltsBand: 7.5,
      missedClassesCount: 0,
      followUpStatus: 'No Action'
    });
    console.log('Seeded Student 2 account: alevel@student.edu');

    // Create Approved Student 3
    const student3 = await User.create({
      name: 'Rahim Chowdhury',
      email: 'rahim@student.edu',
      password: hashedPassword,
      rawPassword: 'password123',
      role: 'student',
      phoneNumber: '01766666666',
      guardianPhone: '01711334455',
      whatsappNumber: '01766666666',
      college: 'Dhaka College',
      district: 'Dhaka',
      preferredUniversity: 'BRAC / NSU Admission',
      rollNumber: 'NOVA-1003',
      academicCategory: 'SSC/HSC',
      isApproved: true,
      enrolledCourses: [admissionMasterId],
      attendanceScore: 88,
      weeklyProgress: 78,
      mockRanking: 5,
      predictedIeltsBand: 6.0,
      missedClassesCount: 2,
      followUpStatus: 'No Action'
    });
    console.log('Seeded Student 3 account: rahim@student.edu');

    // Create Pending Student
    const pendingStudent = await User.create({
      name: 'Pending Student',
      email: 'pending@student.edu',
      password: hashedPassword,
      rawPassword: 'password123',
      role: 'student',
      phoneNumber: '01744444444',
      guardianPhone: '01711887766',
      whatsappNumber: '01744444444',
      college: 'Viqarunnisa Noon College',
      district: 'Dhaka',
      preferredUniversity: 'IBA / East West University',
      rollNumber: 'NOVA-9999',
      academicCategory: 'O-Level/A-Level',
      isApproved: false,
      attendanceScore: 100,
      weeklyProgress: 0,
      mockRanking: 0,
      predictedIeltsBand: 0.0,
      missedClassesCount: 0,
      followUpStatus: 'No Action'
    });
    console.log('Seeded Pending Student account: pending@student.edu');

    // Seed mock enrollments matching student roll numbers
    await Enrollment.create({
      student: approvedStudent._id,
      name: approvedStudent.name,
      email: approvedStudent.email,
      phoneNumber: approvedStudent.phoneNumber,
      rollNumber: 'NOVA-1000',
      course: ieltsRegCourseId,
      paymentDetails: {
        transactionId: 'BKASH-SEED1',
        amount: 8490,
        paymentMethod: 'bKash',
        status: 'Completed',
        paymentTime: new Date()
      }
    });

    await Enrollment.create({
      name: pendingStudent.name,
      email: pendingStudent.email,
      phoneNumber: pendingStudent.phoneNumber,
      rollNumber: 'NOVA-9999',
      course: admissionMasterId,
      paymentDetails: {
        transactionId: 'BKASH-SEED2',
        amount: 6990,
        paymentMethod: 'bKash',
        status: 'Completed',
        paymentTime: new Date()
      }
    });
    console.log('Seeded corresponding database enrollments for students.');

    // Seed Multi-Teacher Batches
    const Batch = require('../models/Batch');
    const Attendance = require('../models/Attendance');
    const Announcement = require('../models/Announcement');
    const StudyMaterial = require('../models/StudyMaterial');
    const SessionLog = require('../models/SessionLog');
    const TeacherPayout = require('../models/TeacherPayout');

    await Batch.deleteMany({});
    await Attendance.deleteMany({});
    await Announcement.deleteMany({});
    await StudyMaterial.deleteMany({});
    await SessionLog.deleteMany({});
    await TeacherPayout.deleteMany({});

    // Batch 1: IELTS Regular (Teachers: Teacher User & Nusrat Jahan)
    const ieltsBatch = await Batch.create({
      name: 'IELTS Regular - Batch 01',
      course: ieltsRegCourseId,
      teachers: [teacher._id, teacher3._id],
      teacher: teacher._id,
      students: [approvedStudent._id, olevelStudent._id],
      schedule: 'Sat / Mon / Wed @ 8:00 PM',
      liveClassUrl: 'https://zoom.us/j/novaieltsbatch01',
      isActive: true,
      currentLectureNumber: 3,
      currentLectureTopic: 'IELTS Speaking Part 2 Mastery & Fluency'
    });

    // Batch 2: Private University Admission (Teachers: Teacher User & Dr. Tanvir Ahmed)
    const uniBatch = await Batch.create({
      name: 'Private University Admission - Batch 01',
      course: admissionMasterId,
      teachers: [teacher._id, teacher2._id],
      teacher: teacher._id,
      students: [approvedStudent._id, student3._id],
      schedule: 'Sun / Tue / Thu @ 7:00 PM',
      liveClassUrl: 'https://zoom.us/j/novaunibatch01',
      isActive: true,
      currentLectureNumber: 5,
      currentLectureTopic: 'NSU & BRAC Math Shortcuts - Algebra & Geometry'
    });

    console.log('Seeded Multi-Teacher Batches successfully!');

    // Seed Session Logs (Credited to different teachers conducting lectures)
    const log1 = await SessionLog.create({
      batch: uniBatch._id,
      course: admissionMasterId,
      teacher: teacher._id, // Lead Teacher User
      lectureNumber: 1,
      topic: 'Orientation & NSU/BRAC Exam Overview',
      startTime: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      endTime: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000 + 90 * 60000),
      durationMinutes: 90,
      status: 'Completed',
      dayOfWeek: 'Sunday'
    });

    const log2 = await SessionLog.create({
      batch: uniBatch._id,
      course: admissionMasterId,
      teacher: teacher2._id, // Co-Instructor Dr. Tanvir Ahmed
      lectureNumber: 2,
      topic: 'Advanced Mathematics: Quadratic Equations & Functions',
      startTime: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      endTime: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000 + 105 * 60000),
      durationMinutes: 105,
      status: 'Completed',
      dayOfWeek: 'Tuesday'
    });

    const log3 = await SessionLog.create({
      batch: ieltsBatch._id,
      course: ieltsRegCourseId,
      teacher: teacher3._id, // Co-Instructor Nusrat Jahan
      lectureNumber: 1,
      topic: 'IELTS Listening & Pronunciation Masterclass',
      startTime: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      endTime: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000 + 80 * 60000),
      durationMinutes: 80,
      status: 'Completed',
      dayOfWeek: 'Wednesday'
    });
    console.log('Seeded Multi-Teacher Session Logs.');

    // Seed Attendance Records
    await Attendance.create({
      batch: uniBatch._id,
      sessionLog: log1._id,
      lectureNumber: 1,
      topic: 'Orientation & NSU/BRAC Exam Overview',
      date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      markedBy: teacher._id,
      teacherStatus: 'Present',
      records: [
        { student: approvedStudent._id, status: 'Present' },
        { student: student3._id, status: 'Present' }
      ]
    });

    await Attendance.create({
      batch: uniBatch._id,
      sessionLog: log2._id,
      lectureNumber: 2,
      topic: 'Advanced Mathematics: Quadratic Equations & Functions',
      date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      markedBy: teacher2._id, // Marked by Dr. Tanvir
      teacherStatus: 'Present',
      records: [
        { student: approvedStudent._id, status: 'Present' },
        { student: student3._id, status: 'Late' }
      ]
    });

    await Attendance.create({
      batch: ieltsBatch._id,
      sessionLog: log3._id,
      lectureNumber: 1,
      topic: 'IELTS Listening & Pronunciation Masterclass',
      date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      markedBy: teacher3._id, // Marked by Nusrat Jahan
      teacherStatus: 'Present',
      records: [
        { student: approvedStudent._id, status: 'Present' },
        { student: olevelStudent._id, status: 'Present' }
      ]
    });
    console.log('Seeded Attendance logs.');

    // Seed Announcements by multiple instructors
    await Announcement.create({
      title: 'Welcome to IELTS Regular Batch 01!',
      content: 'Live class starting this Saturday at 8:00 PM. Please download your Task 1 essay worksheets from the Study Materials tab.',
      targetRole: 'all',
      batch: ieltsBatch._id,
      postedBy: teacher._id
    });

    await Announcement.create({
      title: 'Math Special Lecture Session by Dr. Tanvir',
      content: 'Hello Batch 01, Dr. Tanvir will take tomorrow\'s lecture on Geometry Shortcuts. Bring your graph workbooks!',
      targetRole: 'student',
      batch: uniBatch._id,
      postedBy: teacher2._id
    });
    console.log('Seeded Announcements from multiple teachers.');

    // Seed Study Materials by multiple instructors
    await StudyMaterial.create({
      title: 'IELTS Academic Writing Task 1 Master Worksheet',
      topic: 'Task 1 Graph Analysis',
      lectureNumber: 1,
      category: 'PDF Worksheet',
      url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      batch: ieltsBatch._id,
      course: ieltsRegCourseId,
      uploadedBy: teacher._id
    });

    await StudyMaterial.create({
      title: 'NSU & BRAC Math Formula Cheat Sheet',
      topic: 'Algebra & Geometry Formulas',
      lectureNumber: 2,
      category: 'PDF Worksheet',
      url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      batch: uniBatch._id,
      course: admissionMasterId,
      uploadedBy: teacher2._id
    });
    console.log('Seeded Study Materials uploaded by multi-instructors.');

    // Seed Teacher Payouts
    await TeacherPayout.create({
      teacher: teacher._id,
      batch: ieltsBatch._id,
      totalClasses: 12,
      amount: 15000,
      status: 'Paid',
      paidAt: new Date(),
      adminNotes: 'Payment processed via bKash Merchant Account.'
    });

    await TeacherPayout.create({
      teacher: teacher2._id,
      batch: uniBatch._id,
      totalClasses: 8,
      amount: 12000,
      status: 'Approved',
      adminNotes: 'Classes verified by administration. Scheduled for Friday payout.'
    });
    console.log('Seeded Teacher Class Payments.');

    if (require.main === module) {
      mongoose.connection.close();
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
