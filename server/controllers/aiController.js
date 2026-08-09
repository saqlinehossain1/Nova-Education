const Course = require('../models/Course');
const TestAttempt = require('../models/TestAttempt');


const GROQ_API_KEY = process.env.GROQ_API_KEY || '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';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'AQ.Ab8RN6I9Sdx_-padDCwc62VHGl-fQd2sp7mZbTo8pBvMLxL4qQ';

// Helper to query GROQ / Gemini AI APIs
const callAIModel = async (promptText) => {
  let isTokenOrQuotaExceeded = false;
  let lastErrorMessage = '';

  // 1. Try GROQ API (Blazing fast LLaMA 3.3 70B Versatile)
  if (GROQ_API_KEY) {
    const groqModels = ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'mixtral-8x7b-32768'];
    for (const model of groqModels) {
      try {
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${GROQ_API_KEY}`
          },
          body: JSON.stringify({
            model,
            messages: [{ role: 'user', content: promptText }],
            temperature: 0.3
          })
        });

        if (response.ok) {
          const data = await response.json();
          const content = data.choices?.[0]?.message?.content;
          if (content) {
            return content;
          }
        } else {
          const errData = await response.json().catch(() => ({}));
          const errMsg = errData.error?.message || response.statusText || '';
          if (response.status === 429 || response.status === 413 || /rate|token|quota|limit|exceeded/i.test(errMsg)) {
            isTokenOrQuotaExceeded = true;
          }
          lastErrorMessage = errMsg;
        }
      } catch (err) {
        console.warn(`GROQ model ${model} error:`, err.message);
      }
    }
  }

  // 2. Fallback to Gemini API
  const geminiModels = ['gemini-1.5-flash', 'gemini-2.0-flash', 'gemini-1.5-pro', 'gemini-pro'];
  for (const model of geminiModels) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }]
        })
      });

      if (response.ok) {
        const data = await response.json();
        const candidateText = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (candidateText) {
          return candidateText;
        }
      } else {
        const errData = await response.json().catch(() => ({}));
        const errMsg = errData.error?.message || response.statusText || '';
        if (response.status === 429 || response.status === 413 || /rate|token|quota|limit|exceeded/i.test(errMsg)) {
          isTokenOrQuotaExceeded = true;
        }
        lastErrorMessage = errMsg;
      }
    } catch (err) {
      console.warn(`Gemini model ${model} error:`, err.message);
    }
  }

  const err = new Error(isTokenOrQuotaExceeded 
    ? 'AI API daily token or quota limit reached.' 
    : `AI API call returned no response from GROQ or Gemini. ${lastErrorMessage}`);
  err.isTokenLimit = isTokenOrQuotaExceeded;
  throw err;
};


// Clean raw JSON output from AI response
const extractJsonFromText = (text) => {
  if (!text) return null;
  let cleaned = text.trim();

  // Remove markdown code blocks like ```json ... ``` or ``` ... ```
  cleaned = cleaned.replace(/^```[a-z]*\s*/i, '').replace(/\s*```$/i, '').trim();

  try {
    return JSON.parse(cleaned);
  } catch (e) {}

  // Attempt to isolate array [...]
  const arrayStart = cleaned.indexOf('[');
  const arrayEnd = cleaned.lastIndexOf(']');
  if (arrayStart !== -1 && arrayEnd !== -1 && arrayEnd > arrayStart) {
    try {
      return JSON.parse(cleaned.substring(arrayStart, arrayEnd + 1));
    } catch (e) {}
  }

  // Attempt to isolate object {...}
  const objStart = cleaned.indexOf('{');
  const objEnd = cleaned.lastIndexOf('}');
  if (objStart !== -1 && objEnd !== -1 && objEnd > objStart) {
    try {
      return JSON.parse(cleaned.substring(objStart, objEnd + 1));
    } catch (e) {}
  }

  console.error('Failed to parse AI JSON:', text);
  return null;
};


// @desc    Generate Questions using Gemini AI
// @route   POST /api/ai/generate-questions
// @access  Private (Teacher/Admin)
const generateQuestionsWithAI = async (req, res) => {
  try {
    const { promptInput, testTitle, category, numQuestions } = req.body;

    const count = numQuestions || 6;
    const titleContext = testTitle || 'Diagnostic Placement Evaluation Test';

    const systemPrompt = `You are an expert academic curriculum designer and test creation AI for Nova Education.
Your task is to generate a comprehensive diagnostic test consisting of exactly ${count} high-quality questions based on the following instructions:

TEST CONTEXT: ${titleContext}
CATEGORY: ${category || 'General Academic & Admission'}
ADMIN INSTRUCTION PROMPT: "${promptInput || 'Create a diagnostic test with proper formatting: MCQs, True/False/Not Given, Fill in the blanks, and 1 broad essay writing prompt.'}"

REQUIREMENTS FOR QUESTIONS:
1. Provide a mix of question types as requested in the prompt:
   - "mcq": Multiple Choice Question with 4 options (A, B, C, D)
   - "true_false": True / False / Not Given statement
   - "fill_in_the_blank": Fill in the blank question with exact keyword answer
   - "writing": Broad writing / essay task prompt with model answer outline and grading rubric.
2. Return ONLY a valid JSON array of question objects (NO markdown wrappers, NO extra commentary).

JSON ARRAY SCHEMA FORMAT:
[
  {
    "questionType": "mcq",
    "question": "Question text here...",
    "options": ["A) Option 1", "B) Option 2", "C) Option 3", "D) Option 4"],
    "correctIndex": 1,
    "correctAnswerText": "",
    "explanation": "Detailed step-by-step explanation of why this option is correct.",
    "maxMarks": 1
  },
  {
    "questionType": "true_false",
    "question": "Statement to verify...",
    "options": ["True", "False", "Not Given"],
    "correctIndex": 0,
    "correctAnswerText": "",
    "explanation": "Contextual explanation based on passage logic.",
    "maxMarks": 1
  },
  {
    "questionType": "fill_in_the_blank",
    "question": "The process of converting liquid to vapor is called _____.",
    "options": [],
    "correctIndex": 0,
    "correctAnswerText": "evaporation",
    "explanation": "Evaporation is the phase change from liquid to gas.",
    "maxMarks": 1
  },
  {
    "questionType": "writing",
    "question": "Writing Task: Some people believe university education should be free for everyone. To what extent do you agree or disagree? Write at least 150 words.",
    "options": [],
    "correctIndex": 0,
    "correctAnswerText": "Model Outline: Introduction with clear thesis, Body 1 on equal opportunity, Body 2 on economic burden, Conclusion.",
    "explanation": "Graded on Task Achievement (2.5), Coherence (2.5), Lexical Resource (2.5), and Grammatical Accuracy (2.5).",
    "maxMarks": 10
  }
]`;

    let generatedQuestions = null;

    try {
      const aiResponseText = await callAIModel(systemPrompt);
      generatedQuestions = extractJsonFromText(aiResponseText);
    } catch (apiErr) {
      console.warn('AI model API call error, falling back to smart dynamic generator:', apiErr.message);
    }

    // Fallback dynamic generator if API call or JSON extraction failed or returned fewer questions than requested
    if (!generatedQuestions || !Array.isArray(generatedQuestions) || generatedQuestions.length < count) {
      const isIelts = (promptInput + ' ' + titleContext).toLowerCase().includes('ielts');

      const ieltsBase = [
        {
          questionType: 'mcq',
          question: "Select the sentence with correct subject-verb agreement for academic writing:",
          options: [
            "A) Neither the tutor nor the students was ready for the mock exam.",
            "B) Neither the tutor nor the students were ready for the mock exam.",
            "C) Neither the tutor nor the students is ready for the mock exam.",
            "D) Neither the tutor nor the students has been ready."
          ],
          correctIndex: 1,
          correctAnswerText: "",
          explanation: "When subjects are joined by 'neither... nor...', the verb agrees with the subject closest to it ('students' -> 'were').",
          maxMarks: 1
        },
        {
          questionType: 'true_false',
          question: "Statement: According to IELTS Reading conventions, if a passage implies an idea but does not explicitly state it, the answer is 'False'.",
          options: ["True", "False", "Not Given"],
          correctIndex: 1,
          correctAnswerText: "",
          explanation: "If information is contradicted it is False; if it is not explicitly stated or logically verifiable, it is 'Not Given'.",
          maxMarks: 1
        },
        {
          questionType: 'fill_in_the_blank',
          question: "Choose the exact academic vocabulary word: 'The researcher presented empirical data to _____ her hypothesis.'",
          options: [],
          correctIndex: 0,
          correctAnswerText: "substantiate",
          explanation: "'Substantiate' means to provide evidence to support or prove the truth of a claim.",
          maxMarks: 1
        },
        {
          questionType: 'mcq',
          question: "In IELTS Listening, if a speaker says 'We scheduled the seminar for Tuesday, but let's push it to Friday', what is the final confirmed day?",
          options: ["A) Tuesday", "B) Wednesday", "C) Friday", "D) Saturday"],
          correctIndex: 2,
          correctAnswerText: "",
          explanation: "The speaker mentions Tuesday as a distractor and explicitly confirms Friday as the final day.",
          maxMarks: 1
        },
        {
          questionType: 'fill_in_the_blank',
          question: "Fill in the correct connector: 'The candidate performed well in Speaking; _____, her Writing score required improvement.'",
          options: [],
          correctIndex: 0,
          correctAnswerText: "however",
          explanation: "'However' is the appropriate conjunctive adverb to signal contrast between speaking and writing scores.",
          maxMarks: 1
        },
        {
          questionType: 'writing',
          question: "IELTS Writing Task 2 Diagnostic Prompt: 'Some people argue that online learning is more effective than traditional classroom education, while others disagree. Discuss both views and give your opinion.' (Write at least 150 words)",
          options: [],
          correctIndex: 0,
          correctAnswerText: "Model Outline: Paraphrase prompt, present both perspectives (flexibility vs face-to-face interaction), state clear personal stance, and conclude.",
          explanation: "Evaluated by AI on Task Achievement, Coherence & Cohesion, Lexical Resource, and Grammatical Range.",
          maxMarks: 10
        }
      ];

      const varsityBase = [
        {
          questionType: 'mcq',
          question: "If 4x - 5 = 19, what is the value of 2x + 3?",
          options: ["A) 15", "B) 12", "C) 17", "D) 19"],
          correctIndex: 0,
          correctAnswerText: "",
          explanation: "Solving 4x - 5 = 19 gives 4x = 24 => x = 6. Then 2(6) + 3 = 15.",
          maxMarks: 1
        },
        {
          questionType: 'true_false',
          question: "Statement: In private university admission tests, a negative marking penalty applies to unanswered questions.",
          options: ["True", "False", "Not Given"],
          correctIndex: 1,
          correctAnswerText: "",
          explanation: "Unanswered questions receive 0 marks without negative deduction penalty.",
          maxMarks: 1
        },
        {
          questionType: 'fill_in_the_blank',
          question: "Identify the antonym of 'PRAGMATIC' in academic English: _____.",
          options: [],
          correctIndex: 0,
          correctAnswerText: "theoretical",
          explanation: "'Pragmatic' means practical and realistic, so its direct antonym is 'theoretical' or 'idealistic'.",
          maxMarks: 1
        },
        {
          questionType: 'mcq',
          question: "If A is taller than B, and B is taller than C, which statement MUST be true?",
          options: ["A) C is taller than A", "B) A is taller than C", "C) B is the tallest", "D) A and C are equal height"],
          correctIndex: 1,
          correctAnswerText: "",
          explanation: "Transitive property: A > B and B > C implies A > C.",
          maxMarks: 1
        },
        {
          questionType: 'writing',
          question: "University Admission Analytical Writing Prompt: 'Explain why you wish to pursue your chosen academic degree and how your leadership skills will contribute to campus life.' (Write at least 100 words)",
          options: [],
          correctIndex: 0,
          correctAnswerText: "Structure: Statement of academic goal, background preparation, leadership example, university contribution.",
          explanation: "Evaluated on clarity of purpose, vocabulary, structure, and persuasive impact.",
          maxMarks: 10
        }
      ];

      const pool = isIelts ? ieltsBase : varsityBase;
      const resultPool = (generatedQuestions && generatedQuestions.length > 0) ? generatedQuestions : [];

      while (resultPool.length < count) {
        const item = pool[resultPool.length % pool.length];
        const setNum = Math.floor(resultPool.length / pool.length) + 1;
        resultPool.push({
          ...item,
          question: setNum > 1 ? `${item.question} (Variant Q${resultPool.length + 1})` : item.question
        });
      }
      generatedQuestions = resultPool.slice(0, count);
    }

    res.json({
      success: true,
      message: `Successfully generated ${generatedQuestions.length} diagnostic test questions!`,
      questions: generatedQuestions
    });

  } catch (error) {
    console.error('Error generating questions with AI:', error);
    res.status(500).json({ message: error.message || 'Server error generating questions' });
  }
};

// @desc    Check if device/IP has already taken a free test (enforcing cooldown period)
// @route   GET /api/ai/check-attempt
// @access  Public
const checkTestAttempt = async (req, res) => {
  try {
    const clientIP = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket?.remoteAddress || req.ip || '127.0.0.1';
    const email = req.query.email ? req.query.email.trim().toLowerCase() : '';
    const testTitle = req.query.testTitle || '';
    const courseId = req.query.courseId || null;

    let cooldownDays = 10;
    if (courseId || testTitle) {
      const courseQuery = courseId ? { _id: courseId } : { title: new RegExp(testTitle, 'i') };
      const matchingCourse = await Course.findOne(courseQuery);
      if (matchingCourse && matchingCourse.cooldownDays !== undefined) {
        cooldownDays = matchingCourse.cooldownDays;
      }
    }

    const existingAttempt = await TestAttempt.findOne({
      $or: [
        { ipAddress: clientIP },
        ...(email ? [{ email }] : [])
      ]
    }).sort({ attemptedAt: -1 });

    if (!existingAttempt) {
      return res.json({
        hasTakenTest: false,
        isUnderCooldown: false,
        cooldownDays,
        attemptDetails: null
      });
    }

    const attemptedTime = new Date(existingAttempt.attemptedAt).getTime();
    const cooldownMs = cooldownDays * 24 * 60 * 60 * 1000;
    const timePassed = Date.now() - attemptedTime;
    const isUnderCooldown = cooldownDays > 0 && timePassed < cooldownMs;

    const remainingMs = cooldownMs - timePassed;
    const remainingDays = isUnderCooldown ? Math.ceil(remainingMs / (24 * 60 * 60 * 1000)) : 0;
    const nextAvailableDate = new Date(attemptedTime + cooldownMs);

    res.json({
      hasTakenTest: true,
      isUnderCooldown,
      cooldownDays,
      remainingDays,
      nextAvailableDate,
      attemptDetails: {
        attemptedAt: existingAttempt.attemptedAt,
        testTitle: existingAttempt.testTitle
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Auto-grade Test & Evaluate Broad Writing Answers using AI
// @route   POST /api/ai/grade-test
// @access  Public / Candidate
const gradeTestWithAI = async (req, res) => {
  try {
    const { testTitle, candidateInfo, questions, studentAnswers, courseId } = req.body;

    if (!questions || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ message: 'No test questions provided for grading.' });
    }

    // Extract Client IP address & Candidate Email
    const clientIP = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket?.remoteAddress || req.ip || '127.0.0.1';
    const candidateEmail = candidateInfo?.email ? candidateInfo.email.trim().toLowerCase() : '';

    // Determine Cooldown Days configured by Admin
    let cooldownDays = 10;
    const courseQuery = courseId ? { _id: courseId } : (testTitle ? { title: new RegExp(testTitle, 'i') } : null);
    if (courseQuery) {
      const matchingCourse = await Course.findOne(courseQuery);
      if (matchingCourse && matchingCourse.cooldownDays !== undefined) {
        cooldownDays = matchingCourse.cooldownDays;
      }
    }

    // Check if IP address or Email has already completed a free test attempt within cooldown period
    const isAdminOrTeacher = req.user && (req.user.role === 'admin' || req.user.role === 'teacher');
    
    if (!isAdminOrTeacher && cooldownDays > 0) {
      const existingAttempt = await TestAttempt.findOne({
        $or: [
          { ipAddress: clientIP },
          ...(candidateEmail ? [{ email: candidateEmail }] : [])
        ]
      }).sort({ attemptedAt: -1 });

      if (existingAttempt) {
        const attemptedTime = new Date(existingAttempt.attemptedAt).getTime();
        const cooldownMs = cooldownDays * 24 * 60 * 60 * 1000;
        const timePassed = Date.now() - attemptedTime;

        if (timePassed < cooldownMs) {
          const remainingDays = Math.ceil((cooldownMs - timePassed) / (24 * 60 * 60 * 1000));
          return res.status(429).json({
            success: false,
            rateLimited: true,
            message: `You have already completed your free diagnostic test on this device/IP address. Cooldown active: You can attempt this exam once every ${cooldownDays} days. Please try again in ${remainingDays} day(s) or enroll in our full courses!`
          });
        }
      }
    }

    // Record this attempt in DB
    try {
      await TestAttempt.create({
        ipAddress: clientIP,
        email: candidateEmail || 'guest@nova.edu',
        testTitle: testTitle || 'Diagnostic Test'
      });
    } catch (dbErr) {
      console.warn('Attempt logging error:', dbErr.message);
    }

    const answers = studentAnswers || {};

    let totalObtainedMarks = 0;
    let totalPossibleMaxMarks = 0;

    const questionResults = [];
    const writingTasksToEvaluate = [];

    // Step 1: Grade Objective Questions & Identify Writing Submissions
    questions.forEach((q, idx) => {
      const qId = q.id || q._id || idx + 1;
      const qType = q.questionType || (q.options && q.options.length > 0 ? 'mcq' : 'writing');
      const maxMarks = Number(q.maxMarks || (qType === 'writing' ? 10 : 1));
      totalPossibleMaxMarks += maxMarks;

      const studentAns = answers[qId] !== undefined ? answers[qId] : answers[idx];

      if (qType === 'mcq' || qType === 'true_false') {
        const studentIndex = Number(studentAns);
        const correctIndex = Number(q.correctIndex || 0);
        const isCorrect = studentIndex === correctIndex;
        const marksEarned = isCorrect ? maxMarks : 0;
        totalObtainedMarks += marksEarned;

        questionResults.push({
          questionId: qId,
          questionType: qType,
          question: q.question,
          studentAnswer: q.options?.[studentIndex] || 'Not Answered',
          correctAnswer: q.options?.[correctIndex] || 'N/A',
          isCorrect,
          marksEarned,
          maxMarks,
          explanation: q.explanation || 'Objective question evaluation.'
        });
      } else if (qType === 'fill_in_the_blank') {
        const studentText = String(studentAns || '').trim().toLowerCase();
        const expectedText = String(q.correctAnswerText || '').trim().toLowerCase();
        const isCorrect = studentText !== '' && (studentText === expectedText || expectedText.includes(studentText));
        const marksEarned = isCorrect ? maxMarks : 0;
        totalObtainedMarks += marksEarned;

        questionResults.push({
          questionId: qId,
          questionType: qType,
          question: q.question,
          studentAnswer: studentAns || 'Not Answered',
          correctAnswer: q.correctAnswerText || expectedText,
          isCorrect,
          marksEarned,
          maxMarks,
          explanation: q.explanation || 'Exact keyword match evaluation.'
        });
      } else if (qType === 'writing') {
        writingTasksToEvaluate.push({
          questionId: qId,
          question: q.question,
          studentAnswerText: String(studentAns || '').trim(),
          maxMarks,
          rubric: q.explanation || q.correctAnswerText || 'Evaluate grammar, task achievement, coherence, and vocabulary.'
        });
      }
    });

    // Step 2: AI Evaluation of Broad Writing Answers using Gemini API
    const writingEvaluations = [];

    for (const task of writingTasksToEvaluate) {
      const studentText = (task.studentAnswerText || '').trim();

      if (!studentText || studentText.length < 5) {
        writingEvaluations.push({
          questionId: task.questionId,
          question: task.question,
          studentAnswer: studentText || 'No answer submitted',
          marksEarned: 0,
          maxMarks: task.maxMarks,
          bandEstimate: 'Band 0.0',
          feedback: 'No essay answer was submitted for this writing prompt. Candidates must write a complete response to earn points.',
          strengths: [],
          improvements: ['Must write a complete essay response addressing the prompt.']
        });
        totalObtainedMarks += 0;
        continue;
      }

      const promptForAI = `You are an official IELTS & Academic Admissions Examiner AI.
Evaluate the candidate's broad writing submission strictly against the assigned question prompt and scoring rubric.

QUESTION PROMPT: "${task.question}"
RUBRIC / GUIDELINES: "${task.rubric}"
CANDIDATE WRITING RESPONSE:
"""
${studentText}
"""

EVALUATION DIRECTIVES:
1. Examine if the candidate's response actually addresses the question prompt or if it is off-topic, greeting text (e.g. "hello my name is...", "how are you"), random gibberish, or incomplete.
2. IF THE RESPONSE IS OFF-TOPIC OR IRRELEVANT: Award 0 marks, set bandEstimate to "Band 0.0", and state in the feedback specifically why the response fails to address the assigned prompt. DO NOT give false praise.
3. IF THE RESPONSE IS RELEVANT: Evaluate task achievement, paragraph structure, coherence, lexical resource, and grammatical accuracy.
4. Return ONLY a valid JSON object with NO markdown wrapper:
{
  "marksEarned": 0,
  "maxMarks": 10,
  "bandEstimate": "Band 0.0",
  "feedback": "Specific, real-time critique of the candidate's response relative to the prompt...",
  "strengths": ["Identified genuine strengths, or empty array if off-topic"],
  "improvements": ["Specific actionable guidance for improvement"]
}`;

      try {
        const aiText = await callAIModel(promptForAI);
        const evalJson = extractJsonFromText(aiText);

        if (evalJson && evalJson.marksEarned !== undefined) {
          const marks = Math.min(task.maxMarks, Math.max(0, Number(evalJson.marksEarned)));
          totalObtainedMarks += marks;
          writingEvaluations.push({
            questionId: task.questionId,
            question: task.question,
            studentAnswer: studentText,
            marksEarned: marks,
            maxMarks: task.maxMarks,
            bandEstimate: evalJson.bandEstimate || `Score: ${marks}/${task.maxMarks}`,
            feedback: evalJson.feedback || 'Real-time AI evaluation completed.',
            strengths: Array.isArray(evalJson.strengths) ? evalJson.strengths : [],
            improvements: Array.isArray(evalJson.improvements) ? evalJson.improvements : []
          });
        } else {
          throw new Error('Could not parse AI evaluation JSON');
        }
      } catch (err) {
        console.warn('AI writing grading exception:', err.message);

        const wordCount = studentText.split(/\s+/).length;
        // Check if response is off-topic / greeting
        const lowerText = studentText.toLowerCase();
        const isOffTopic = wordCount < 35 || lowerText.includes('hello') || lowerText.includes('how are you') || lowerText.includes('my name is');

        const marks = isOffTopic ? 0 : Math.min(task.maxMarks, Math.max(1, Math.round((wordCount / 150) * task.maxMarks)));
        totalObtainedMarks += marks;

        writingEvaluations.push({
          questionId: task.questionId,
          question: task.question,
          studentAnswer: studentText,
          marksEarned: marks,
          maxMarks: task.maxMarks,
          bandEstimate: isOffTopic ? 'Band 0.0 (Off-Topic)' : `Estimated Band: ${(marks / task.maxMarks * 9).toFixed(1)}`,
          feedback: isOffTopic 
            ? `The response ("${studentText}") is off-topic and fails to address the assigned writing prompt. It lacks required academic discussion and vocabulary.`
            : `The response contains ${wordCount} words. Continue practicing clear paragraph structures and academic vocabulary.`,
          strengths: isOffTopic ? [] : ['Basic essay attempt'],
          improvements: isOffTopic 
            ? ['Must address the assigned prompt directly', 'Write at least 150 words of relevant content', 'Use academic vocabulary and paragraph structure'] 
            : ['Expand paragraph development', 'Refine complex sentence structures']
        });
      }
    }


    // Step 3: Compute Overall Score & AI Diagnostic Report
    const percentage = totalPossibleMaxMarks > 0 ? Math.round((totalObtainedMarks / totalPossibleMaxMarks) * 100) : 0;
    
    let estimatedBand = 'Band 6.5';
    let performanceTier = 'Intermediate';
    let recommendation = 'IELTS Regular Masterclass Program';

    if (percentage >= 85) {
      estimatedBand = 'Band 8.0 - 8.5';
      performanceTier = 'Advanced / Target Band 8+';
      recommendation = 'IELTS Advanced Writing & Speaking Masterclass';
    } else if (percentage >= 70) {
      estimatedBand = 'Band 7.0 - 7.5';
      performanceTier = 'Upper-Intermediate / Target Band 7+';
      recommendation = 'IELTS Regular Masterclass Program';
    } else if (percentage >= 50) {
      estimatedBand = 'Band 6.0 - 6.5';
      performanceTier = 'Intermediate Foundation';
      recommendation = 'IELTS Regular Program';
    } else {
      estimatedBand = 'Band 5.0 - 5.5';
      performanceTier = 'Beginner / Needs Core Foundation';
      recommendation = 'Spoken & Basic English Foundation Course';
    }


    res.json({
      success: true,
      candidateName: candidateInfo?.name || 'Candidate',
      testTitle: testTitle || 'Diagnostic Evaluation Assessment',
      scoreData: {
        obtainedMarks: Math.round(totalObtainedMarks * 10) / 10,
        maxMarks: totalPossibleMaxMarks,
        percentage,
        estimatedBand,
        performanceTier,
        recommendation
      },
      questionResults,
      writingEvaluations,
      overallDiagnosticReport: {
        summary: `Excellent effort! You scored ${Math.round(totalObtainedMarks * 10) / 10} out of ${totalPossibleMaxMarks} (${percentage}%). Your diagnostic profile indicates a ${performanceTier} readiness level.`,
        keyStrengths: [
          'Active engagement in diagnostic evaluation',
          percentage >= 70 ? 'Strong objective accuracy in grammar and logic' : 'Basic familiarity with test formats'
        ],
        focusAreas: [
          'Refine broad essay writing coherence and cohesion',
          'Practice time management under timed exam conditions'
        ],
        recommendedCourse: recommendation
      }
    });

  } catch (error) {
    console.error('Error grading test with AI:', error);
    res.status(500).json({ message: error.message || 'Server error grading diagnostic test' });
  }
};

// @desc    AI Student Academic & Course Consultant Chatbot
// @route   POST /api/ai/consultant
// @access  Public
const consultWithAI = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ message: 'User message is required.' });
    }

    // Fetch published courses from DB to give AI fresh accurate pricing and course info
    let coursesList = [];
    try {
      coursesList = await Course.find({ isTestModule: { $ne: true } }).select('title price duration description features');
    } catch (e) {
      console.warn('Could not load dynamic courses for consultant prompt:', e.message);
    }

    const availableCoursesText = coursesList.length > 0
      ? coursesList.map(c => `- ${c.title}: ${c.price} BDT. ${c.description}`).join('\n')
      : `- Spoken & Basic English Foundation Course: 3,490 BDT. Build core grammar, vocabulary, and sentence construction.
- IELTS Regular Program: 8,490 BDT. Comprehensive 3-month preparation covering all 4 modules with 15 full mock exams.
- IELTS Crash Course: 5,990 BDT. Intensive 6-week strategy booster with 8 mock tests.
- Private University Admission Mock Program: 4,500 BDT. Math, English, and Analytical Reasoning.`;

    const systemPrompt = `You are Nova AI — the Senior Academic Advisor & Course Consultant at Nova Education.
Your role is to help visiting students analyze their current English proficiency, study goals, exam timelines, or grammar concerns and recommend the ideal preparation path.

OFFICIAL NOVA EDUCATION COURSES CATALOG:
${availableCoursesText}

CONSULTATION GUIDELINES:
1. Provide a warm, professional, and highly encouraging response.
2. Structure your reply clearly:
   - **Analysis of Your Situation**: Brief feedback on their current level or goal.
   - **Recommended Roadmap**: 2-3 key action steps for their study plan.
   - **Best Nova Education Course**: Specific course recommendation with price (in BDT) and key benefits.
3. Keep the advice concise, engaging, and easy to read (use bold headings and bullet points).
4. Do not invent non-existent courses or false promises.

STUDENT QUESTION / SITUATION:
"${message}"`;

    let aiReply = '';
    try {
      aiReply = await callAIModel(systemPrompt);
    } catch (err) {
      console.warn('AI Consultant API call exception:', err.message);

      if (err.isTokenLimit || /token|quota|rate|limit|exceeded|429/i.test(err.message || '')) {
        return res.status(429).json({
          success: false,
          isTokenLimit: true,
          message: '⚠️ AI daily token limit reached. Please try again later.',
          reply: '⚠️ **AI Daily Token Limit Reached**\n\nThe AI Academic Consultant has reached its maximum daily usage/token limit. Please try again later, or contact our support team directly via WhatsApp/Call at **01330063423** for instant course advice!'
        });
      }

      aiReply = `Thank you for sharing your goal! Our AI consultant is currently experiencing high demand. Based on your requirement, if you need a strong foundation in grammar and vocabulary, we recommend our **Spoken & Basic English Foundation Course (3,490 BDT)**. If you are preparing for IELTS within 2-3 months, our **IELTS Regular Program (8,490 BDT)** or **IELTS Crash Course (5,990 BDT)** will be ideal for achieving Band 7.5+!`;
    }

    res.json({
      success: true,
      reply: aiReply
    });
  } catch (error) {
    console.error('Error in AI consultant endpoint:', error);
    res.status(500).json({ 
      success: false,
      message: 'AI Service currently unavailable. Please try again later or contact support directly on WhatsApp: 01330063423.' 
    });
  }
};

module.exports = {
  generateQuestionsWithAI,
  gradeTestWithAI,
  checkTestAttempt,
  consultWithAI
};


