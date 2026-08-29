const FreeTest = require('../models/FreeTest');

const defaultRecommendations = {
  admission: [
    { minPercent: 70, maxPercent: 100, title: 'Private University Evaluation Test', details: 'You do not need to purchase a course. You may choose the Private University Crash Preparation Course for additional preparation.', courseTitleMatch: 'Private University Crash', allowNoCourse: true },
    { minPercent: 0, maxPercent: 69.99, title: 'Private University Master Course', details: 'Build the foundation needed for private university admission with the Master Course.', courseTitleMatch: 'Private University Master' }
  ],
  ielts: [
    { minPercent: 0, maxPercent: 50, title: 'Foundation Grammar Course', details: 'Strengthen grammar and core English before starting IELTS preparation.', courseTitleMatch: 'Foundation Grammar' },
    { minPercent: 50.01, maxPercent: 80, title: 'IELTS Regular Course', details: 'Continue with structured preparation across all four IELTS modules.', courseTitleMatch: 'IELTS Regular' },
    { minPercent: 80.01, maxPercent: 100, title: 'IELTS Crash Course or no course', details: 'You are ready for the exam. Choose the IELTS Crash Course only if you want additional preparation.', courseTitleMatch: 'IELTS Crash', allowNoCourse: true }
  ]
};

const publicFields = '-questions.correctIndex -questions.correctAnswerText -questions.explanation';

const getFreeTests = async (req, res) => {
  try {
    const filter = req.query.all === 'true' ? {} : { isActive: true };
    let tests = await FreeTest.find(filter).select(req.query.all === 'true' ? '' : publicFields).sort({ kind: 1 });
    if (req.query.all === 'true' && tests.length === 0) {
      await FreeTest.create([
        { kind: 'admission', slug: 'admission', title: 'Private University Evaluation Test', description: 'Admission readiness MCQ assessment', recommendations: defaultRecommendations.admission },
        { kind: 'ielts', slug: 'ielts', title: 'IELTS Evaluation Test', description: 'Four-module IELTS readiness assessment', recommendations: defaultRecommendations.ielts }
      ]);
      tests = await FreeTest.find({}).sort({ kind: 1 });
    }
    res.json(tests);
  } catch (error) {
    res.status(500).json({ message: 'Server error loading free tests' });
  }
};

const getFreeTestBySlug = async (req, res) => {
  try {
    const filter = { slug: req.params.slug };
    if (req.query.all !== 'true') filter.isActive = true;
    const test = await FreeTest.findOne(filter);
    if (!test) return res.status(404).json({ message: 'Free test not found or inactive' });
    res.json(test);
  } catch (error) {
    res.status(500).json({ message: 'Server error loading free test' });
  }
};

const saveFreeTest = async (req, res) => {
  try {
    const kind = req.body.kind === 'ielts' ? 'ielts' : 'admission';
    const submittedQuestions = Array.isArray(req.body.questions) ? req.body.questions : [];
    const questions = submittedQuestions.map(question => {
      const qType = question.questionType || (question.options && question.options.length > 0 ? 'mcq' : 'writing');
      const isWriting = qType === 'writing' || question.section === 'writing';
      return {
        ...question,
        section: question.section || (isWriting ? 'writing' : 'general'),
        questionType: qType,
        maxMarks: Number(question.maxMarks || (isWriting ? 10 : 1))
      };
    });
    const payload = {
      ...req.body,
      kind,
      slug: kind,
      questions,
      recommendations: req.body.recommendations || defaultRecommendations[kind],
      cooldownDays: Math.max(0, Number(req.body.cooldownDays ?? 10)),
      timeLimitMinutes: Math.max(1, Number(req.body.timeLimitMinutes ?? 30))
    };
    const test = await FreeTest.findOneAndUpdate({ kind }, payload, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true });
    res.json(test);
  } catch (error) {
    res.status(400).json({ message: error.message || 'Unable to save free test' });
  }
};

const deleteFreeTest = async (req, res) => {
  try {
    const test = await FreeTest.findOneAndDelete({ slug: req.params.slug });
    if (!test) return res.status(404).json({ message: 'Free test not found' });
    res.json({ message: 'Free test deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Unable to delete free test' });
  }
};

module.exports = { getFreeTests, getFreeTestBySlug, saveFreeTest, deleteFreeTest, defaultRecommendations };
