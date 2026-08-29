const ExamTip = require('../models/ExamTip');
const User = require('../models/User');

const defaultExamTips = [
  // --- IELTS Master Box Tips ---
  {
    category: 'ielts',
    university: '',
    title: 'IELTS Listening Masterclass Strategy',
    moduleType: 'listening',
    tags: ['High Yield', 'Listening', 'Band 8+ Strategy'],
    order: 1,
    points: [
      'Preview questions during the 30-40 second preparation window; underline key nouns, dates, and question interrogatives before the audio begins.',
      'Beware of typical distractor traps where the speaker corrects themselves (e.g. "We will meet at 4 PM... oh wait, let us make it 5 PM").',
      'Always observe the exact word count constraint (e.g. "NO MORE THAN TWO WORDS AND/OR A NUMBER"). Writing three words results in an automatic zero.',
      'Pay close attention to plural "s" endings and British vs American spelling formats—spelling mistakes lose marks directly.',
      'In computer-delivered IELTS, use the TAB key to quickly jump between input blanks without losing focus.'
    ]
  },
  {
    category: 'ielts',
    university: '',
    title: 'IELTS Reading Speed & Precision Rules',
    moduleType: 'reading',
    tags: ['Must Read', 'Reading', 'Time Management'],
    order: 2,
    points: [
      'Never read the entire passage word-for-word first. Skim headings and first sentences of paragraphs to map the structure within 2 minutes.',
      'Master the strict difference in True / False / Not Given: TRUE means the exact idea is stated, FALSE means the passage directly contradicts it, NOT GIVEN means the text does not confirm or deny it.',
      'Spend strictly 17-18 minutes per passage to reserve at least 5 minutes at the end for transferring and verifying answers.',
      'Headings matching questions should be solved first as they help you comprehend the entire article framework before dealing with detailed factual questions.',
      'Watch out for extreme absolute words in question statements (e.g. "always", "never", "only", "all")—these are frequently False or Not Given.'
    ]
  },
  {
    category: 'ielts',
    university: '',
    title: 'IELTS Writing Task 1 & Task 2 Execution',
    moduleType: 'writing',
    tags: ['Scoring Rubric', 'Writing', 'Task Achievement'],
    order: 3,
    points: [
      'Allocate time strictly: 20 minutes on Task 1 (at least 150 words) and 40 minutes on Task 2 (at least 250 words) since Task 2 carries double the weight.',
      'In Task 1, never write your personal opinion or reasons for trends—only summarize main features, highlight comparisons, and provide a clear overview paragraph.',
      'In Task 2, structure each body paragraph with the PEEL formula: Point (topic sentence) -> Explanation (why/how) -> Example (concrete scenario) -> Link (relevance back to the thesis).',
      'Vary your sentence grammar structures: combine simple, compound, and complex sentences with accurate subordinate clauses (e.g. "Although...", "Whereas...", "Not only... but also").',
      'Avoid overusing robotic memorized transition templates like "In a nutshell" or "First and foremost"; prefer natural academic cohesion.'
    ]
  },
  {
    category: 'ielts',
    university: '',
    title: 'IELTS Speaking Confidence & Fluency Guide',
    moduleType: 'speaking',
    tags: ['Fluency', 'Speaking', 'Confidence'],
    order: 4,
    points: [
      'Never give short one-word or robotic single-sentence answers in Part 1. Expand naturally with reasons, examples, or personal anecdotes.',
      'In Part 2 (Cue Card), use the 1-minute prep time to jot down a 4-point bullet timeline (Who, Where, What happened, Why it mattered) rather than full sentences.',
      'Speak at a steady, rhythmic pace. Do not rush—rushing creates artificial filler sounds ("uhh", "um") and harms your pronunciation band.',
      'If you make a grammar mistake, correct yourself smoothly ("...what I meant to say was...") without losing your train of thought.',
      'In Part 3, think abstractly about society, technology, and global trends instead of restricting answers to your personal life.'
    ]
  },

  // --- University Admission Exam Tips ---
  {
    category: 'admission',
    university: 'BRAC University',
    title: 'BRAC University Admission Test Blueprint',
    moduleType: 'all',
    tags: ['Top Ranked', 'BRACU', 'Math & English'],
    order: 1,
    points: [
      'BRAC Admission Math is heavily based on SSC & HSC General Math concepts: focus intensely on Algebra (factorization, quadratics), Set Theory, Coordinate Geometry, and Basic Trigonometry.',
      'In the English Section, Reading Comprehension is paramount. Practice locating specific factual evidence quickly under time limits.',
      'Time Management: 80 questions in 90 minutes means allocating strictly under 1 minute per question. Skip lengthy calculations and return to them later.',
      'For CSE & EEE applicants, standard Physics and Higher Math questions require deep clarity on vectors, mechanics, and calculus basics.',
      'Keep your rough sheet organized with question numbers to avoid recalculating if you review flagged items.'
    ]
  },
  {
    category: 'admission',
    university: 'North South University (NSU)',
    title: 'North South University (NSU) Entrance Strategy',
    moduleType: 'all',
    tags: ['NSU', 'English Mastery', 'Quantitative'],
    order: 2,
    points: [
      'The NSU English section tests core American SAT-style grammar: master Subject-Verb Agreement, Dangling & Misplaced Modifiers, Parallelism, and Idiom Prepositions.',
      'Vocabulary is contextual—practice SAT sentence completions and high-frequency Word Smart wordlists rather than memorizing dry dictionary definitions.',
      'NSU Quantitative section is purely non-calculator: practice mental arithmetic, percentage shortcuts, ratio-proportion, and speed calculations.',
      'The Essay / Writing segment requires crisp structure: clear introduction with thesis statement, two supporting body arguments, and a decisive conclusion in under 15 minutes.',
      'Aim for balanced performance across both English and Math sections to qualify for top majors (CSE, BBA, Pharmacy) and admission merit waivers.'
    ]
  },
  {
    category: 'admission',
    university: 'IBA - University of Dhaka',
    title: 'IBA (DU) BBA / MBA Admission Master Strategy',
    moduleType: 'analytical',
    tags: ['Elite Competitive', 'IBA DU', 'Negative Marking'],
    order: 3,
    points: [
      'Strict Sectional Cutoffs: You must clear individual minimum thresholds in English, Mathematics, and Analytical Ability simultaneously to qualify for the viva.',
      'Beware of Negative Marking (0.25 deducted per wrong MCQ)—never blind guess. Eliminate at least two incorrect choices before making an educated guess.',
      'Analytical Puzzles: Draw compact logic grids and constraint tables for seating arrangements, grouping, and sequencing puzzles.',
      'Critical Reasoning: Focus on identifying assumptions, strengthening/weakening arguments, and detecting logical flaws in author claims.',
      'Math Section: Master word problems including Time-Speed-Distance, Work-Rate, Probability, Permutations, and Number Properties.'
    ]
  },
  {
    category: 'admission',
    university: 'Independent University Bangladesh (IUB)',
    title: 'IUB Admission Test High-Score Guidelines',
    moduleType: 'all',
    tags: ['IUB', 'Merit Waiver', 'Admission Prep'],
    order: 4,
    points: [
      'Focus on English grammar accuracy: practice identifying sentence fragments, run-on sentences, and correct punctuation usage.',
      'Math section covers basic high school algebra, percentages, profit-loss, linear equations, and basic Euclidean geometry.',
      'Review previous years sample question papers provided on the official portal to familiarize yourself with the question distribution.',
      'Students scoring in the top percentile qualify for up to 100% merit scholarships on tuition fees from the very first semester.'
    ]
  }
];

const seedExamTips = async () => {
  try {
    const count = await ExamTip.countDocuments();
    if (count === 0) {
      console.log('No exam tips found. Seeding default IELTS & Admission tips...');
      const admin = await User.findOne({ role: 'admin' });
      const adminId = admin ? admin._id : null;

      const tipsWithAdmin = defaultExamTips.map(tip => ({
        ...tip,
        createdBy: adminId,
        updatedBy: adminId
      }));

      await ExamTip.insertMany(tipsWithAdmin);
      console.log(`Successfully seeded ${defaultExamTips.length} default exam tips.`);
    }
  } catch (error) {
    console.error('Error seeding exam tips:', error);
  }
};

module.exports = seedExamTips;
