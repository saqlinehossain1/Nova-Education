require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const FreeTest = require('../models/FreeTest');

const admissionQuestions = [
  { section: 'general', questionType: 'mcq', question: 'If 4x - 5 = 19, what is the value of 2x + 3?', options: ['15', '12', '17', '19'], correctIndex: 0, explanation: '4x = 24, so x = 6 and 2x + 3 = 15.' },
  { section: 'general', questionType: 'mcq', question: 'Choose the closest meaning of pragmatic.', options: ['Practical', 'Emotional', 'Unclear', 'Historical'], correctIndex: 0, explanation: 'Pragmatic means practical and realistic.' },
  { section: 'general', questionType: 'mcq', question: 'If A is taller than B and B is taller than C, which statement must be true?', options: ['C is taller than A', 'A is taller than C', 'B is the tallest', 'A and C are equal'], correctIndex: 1, explanation: 'The transitive relationship means A is taller than C.' },
  { section: 'general', questionType: 'mcq', question: 'What is 15% of 200?', options: ['15', '20', '30', '35'], correctIndex: 2, explanation: '0.15 multiplied by 200 equals 30.' },
  { section: 'general', questionType: 'mcq', question: 'Which sentence is grammatically correct?', options: ['Neither answer are correct.', 'Neither answer is correct.', 'Neither answers is correct.', 'Neither answer were correct.'], correctIndex: 1, explanation: 'Neither takes a singular verb in this construction.' },
  { section: 'general', questionType: 'mcq', question: 'A train travels 60 kilometers in 1.5 hours. What is its average speed?', options: ['30 km/h', '40 km/h', '60 km/h', '90 km/h'], correctIndex: 1, explanation: 'Average speed is distance divided by time: 60 / 1.5 = 40 km/h.' }
];

const ieltsListeningQuestions = [
  ['Recommends surfing for _____ holidays in the summer', 'family'],
  ['Need to be quite _____', 'fit'],
  ['Lahinch has some good quality _____ and surf schools', 'hotels'],
  ['Good surf school at _____ beach', 'Carrowniskey'],
  ['Surf camp lasts for one _____', 'week'],
  ['Can also explore the local _____ by kayak', 'bay'],
  ['Best month to go: _____', 'September'],
  ['Average temperature in summer: approximately _____ degrees', '19 | nineteen'],
  ['Wetsuit and surfboard cost _____ euros per day', '30 | thirty'],
  ['Also advisable to hire _____ for warmth', 'boots']
].map(([question, answer]) => ({ section: 'listening', questionType: 'fill_in_the_blank', question, correctAnswerText: answer, explanation: `Correct answer: ${answer}`, maxMarks: 1 }));

const ieltsReadingPassage = `Why we need to protect polar bears

Polar bears are being increasingly threatened by the effects of climate change, but their disappearance could have far-reaching consequences. They are uniquely adapted to the extreme conditions of the Arctic Circle, where temperatures can reach -40°C. One reason for this is that they have up to 11 centimetres of fat underneath their skin. Humans with comparative levels of adipose tissue would be considered obese and would be likely to suffer from diabetes and heart disease. Yet the polar bear experiences no such consequences.

A 2014 study by Shi Ping Liu and colleagues sheds light on this mystery. They compared the genetic structure of polar bears with that of their closest relatives from a warmer climate, the brown bears. This allowed them to determine the genes that have allowed polar bears to survive in one of the toughest environments on Earth. Liu and his colleagues found the polar bears had a gene known as APoB, which reduces levels of low-density lipoproteins (LDLs) - a form of 'bad' cholesterol. In humans, mutations of this gene are associated with increased risk of heart disease. Polar bears may therefore be an important study model to understand heart disease in humans.

The genome of the polar bear may also provide the solution for another condition, one that particularly affects our older generation: osteoporosis. This is a disease where bones show reduced density, usually caused by insufficient exercise, reduced calcium intake or food starvation. Bone tissue is constantly being remodelled, meaning that bone is added or removed, depending on nutrient availability and the stress that the bone is under. Female polar bears, however, undergo extreme conditions during every pregnancy. Once autumn comes around, these females will dig maternity dens in the snow and will remain there throughout the winter, both before and after the birth of their cubs. This process results in about six months of fasting, where the female bears have to keep themselves and their cubs alive, depleting their own calcium and calorie reserves. Despite this, their bones remain strong and dense.

Physiologists Alanda Lennox and Allen Goodship found an explanation for this paradox in 2008. They discovered that pregnant bears were able to increase the density of their bones before they started to build their dens. In addition, six months later, when they finally emerged from the den with their cubs, there was no evidence of significant loss of bone density. Hibernating brown bears do not have this capacity and must therefore resort to major bone reformation in the following spring. If the mechanism of bone remodelling in polar bears can be understood, many bedridden humans, and even astronauts, could potentially benefit.

The medical benefits of the polar bear for humanity certainly have their importance in our conservation efforts, but these should not be the only factors taken into consideration. We tend to want to protect animals we think are intelligent and possess emotions, such as elephants and primates. Bears, on the other hand, seem to be perceived as unintelligent and in many cases violent. And yet anecdotal evidence from the field challenges those assumptions, suggesting for example that polar bears have good problem-solving abilities. A male bear called GoGo in Tennoji Zoo, Osaka, has even been observed making use of a tool to manipulate his environment. The bear used a tree branch on multiple occasions to dislodge a piece of meat hung out of his reach. Problem-solving ability has also been witnessed in wild polar bears, although not as obviously as with GoGo. A calculated move by a male bear involved running and jumping onto barrels in an attempt to get to a photographer standing on a platform four metres high.

In other studies, such as one by Alison Ames in 2008, polar bears showed deliberate and focused manipulation. For example, Ames observed bears putting objects in piles and then knocking them over in what appeared to be a game. The study demonstrates that bears are capable of agile and thought-out behaviours.

As for emotions, many bears have been seen to hit out at ice and snow - seemingly out of frustration - when they have just missed out on a kill.`;

const ieltsReadingQuestions = [
  ['Polar bears suffer from various health problems due to the build-up of fat under their skin.', 1, 'FALSE'],
  ['The study done by Liu and his colleagues compared different groups of polar bears.', 1, 'FALSE'],
  ['Liu and colleagues were the first researchers to compare polar bears and brown bears genetically.', 2, 'NOT GIVEN'],
  ["Polar bears are able to control their levels of 'bad' cholesterol by genetic means.", 0, 'TRUE'],
  ['Female polar bears are able to survive for about six months without food.', 0, 'TRUE'],
  ['It was found that the bones of female polar bears were very weak when they came out of their dens in spring.', 1, 'FALSE'],
  ["The polar bear's mechanism for increasing bone density could also be used by people one day.", 0, 'TRUE']
].map(([question, correctIndex, answer]) => ({ section: 'reading', questionType: 'true_false', question, options: ['TRUE', 'FALSE', 'NOT GIVEN'], correctIndex, correctAnswerText: answer, explanation: `Correct answer: ${answer}`, maxMarks: 1 }));

const ieltsNoteQuestions = [
  ['People think of bears as unintelligent and _____.', 'violent'],
  ['In Tennoji Zoo, a bear has been seen using a branch as a _____.', 'tool'],
  ['This allowed him to knock down some _____.', 'meat'],
  ['A wild polar bear worked out a method of reaching a platform where a _____ was located.', 'photographer'],
  ['Polar bears have displayed behaviour similar to a _____.', 'game'],
  ['They may make movements suggesting _____ if disappointed when hunting.', 'frustration']
].map(([question, answer]) => ({ section: 'reading', questionType: 'fill_in_the_blank', question, correctAnswerText: answer, explanation: `Correct answer: ${answer}`, maxMarks: 1 }));

const seededFreeTests = [
  {
    kind: 'admission', slug: 'admission', title: 'Private University Evaluation Test',
    description: 'A focused diagnostic covering English, mathematics, and analytical reasoning for private university admission.',
    details: 'Complete the MCQs to understand your admission readiness. Scores below 70% indicate that the Private University Master Course will help you prepare.',
    syllabus: ['English language and grammar', 'Mathematics and quantitative reasoning', 'Analytical reasoning'],
    features: ['6 carefully selected MCQs', '30-minute timer', 'AI-free instant score report'],
    cooldownDays: 10, timeLimitMinutes: 30, questions: admissionQuestions,
    recommendations: [
      { minPercent: 70, maxPercent: 100, title: 'Private University Crash Preparation Course', details: 'You do not need to purchase a course, but the Crash Preparation Course is available for extra preparation.', courseTitleMatch: 'Private University Crash', allowNoCourse: true },
      { minPercent: 0, maxPercent: 69.99, title: 'Private University Master Course', details: 'Build your admission foundation with the Private University Master Course.', courseTitleMatch: 'Private University Master' }
    ]
  },
  {
    kind: 'ielts', slug: 'ielts', title: 'IELTS Evaluation Test',
    description: 'A four-module readiness assessment covering Listening, Reading, Writing, and Speaking.',
    details: 'Work through each IELTS module and receive an estimated band, AI feedback, and a preparation recommendation.',
    syllabus: ['Listening: audio and comprehension questions', 'Reading: passage and question set', 'Writing: Task 2 response', 'Speaking: cue card response'],
    features: ['All four IELTS modules', '60-minute timer', 'AI feedback and band estimate'],
    cooldownDays: 10, timeLimitMinutes: 60,
    listeningAudioUrl: '', readingPassage: ieltsReadingPassage, speakingPrompt: 'Describe a skill you would like to learn and explain why.',
    questions: [
      ...ieltsListeningQuestions,
      ...ieltsReadingQuestions,
      ...ieltsNoteQuestions,
      { section: 'writing', questionType: 'writing', question: 'Some people believe online education is more effective than classroom education. Discuss both views and give your opinion. Write at least 150 words.', correctAnswerText: 'Evaluate task achievement, coherence, vocabulary, and grammar.', explanation: 'IELTS Task 2 writing rubric.', maxMarks: 10 },
      { section: 'speaking', questionType: 'speaking', question: 'Describe a skill you would like to learn. You should say what it is, why you want to learn it, and how you would learn it.', explanation: 'Evaluate fluency, coherence, vocabulary, pronunciation, and grammar.', maxMarks: 10 }
    ],
    recommendations: [
      { minPercent: 0, maxPercent: 50, title: 'Foundation Grammar Course', details: 'Strengthen grammar and core English before beginning full IELTS preparation.', courseTitleMatch: 'Foundation Grammar' },
      { minPercent: 50.01, maxPercent: 80, title: 'IELTS Regular Course', details: 'Build a structured preparation plan across all four IELTS modules.', courseTitleMatch: 'IELTS Regular' },
      { minPercent: 80.01, maxPercent: 100, title: 'IELTS Crash Course', details: 'You are ready for the exam. The IELTS Crash Course is optional for additional preparation.', courseTitleMatch: 'IELTS Crash', allowNoCourse: true }
    ]
  }
];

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

    for (const test of seededFreeTests) {
      const existingTest = await FreeTest.findOne({ kind: test.kind });
      if (!existingTest) {
        await FreeTest.create(test);
      } else {
        const missingFields = {};
        ['title', 'description', 'details', 'syllabus', 'features', 'questions', 'recommendations', 'cooldownDays', 'timeLimitMinutes', 'listeningAudioUrl', 'readingPassage', 'speakingPrompt'].forEach(field => {
          const value = existingTest[field];
          const isEmpty = value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0);
          if (isEmpty && test[field] !== undefined) missingFields[field] = test[field];
        });
        if (test.kind === 'ielts' && (!Array.isArray(existingTest.questions) || existingTest.questions.length < 20 || !existingTest.questions.some(question => question.correctAnswerText === 'family'))) {
          missingFields.questions = test.questions;
          missingFields.readingPassage = test.readingPassage;
        }
        if (Object.keys(missingFields).length > 0) await FreeTest.updateOne({ kind: test.kind }, { $set: missingFields });
      }
    }
    console.log('Free Admission and IELTS evaluation test slots verified.');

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
