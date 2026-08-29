const Course = require('../models/Course');
const TestAttempt = require('../models/TestAttempt');
const FreeTest = require('../models/FreeTest');


const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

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


// Extract YouTube video ID from various link formats
const extractYouTubeVideoId = (url) => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = String(url).match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

// Fetch auto-generated or manual captions from YouTube video URL
const fetchYouTubeTranscript = async (youtubeUrl) => {
  try {
    const videoId = extractYouTubeVideoId(youtubeUrl);
    if (!videoId) return null;

    console.log(`[YouTube Fetcher] Extracting transcript for Video ID: ${videoId}`);
    const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
    const res = await fetch(watchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9'
      }
    });

    if (!res.ok) return null;
    const html = await res.text();

    const captionTracksMatch = html.match(/"captionTracks":\s*(\[.*?\])/);
    if (!captionTracksMatch) {
      console.warn(`[YouTube Fetcher] No caption tracks found in page for video ${videoId}`);
      return null;
    }

    const captionTracks = JSON.parse(captionTracksMatch[1]);
    if (!captionTracks || captionTracks.length === 0) return null;

    const englishTrack = captionTracks.find(t => t.languageCode === 'en' || (t.vssId && t.vssId.includes('.en'))) || captionTracks[0];
    if (!englishTrack || !englishTrack.baseUrl) return null;

    const jsonRes = await fetch(englishTrack.baseUrl + '&fmt=json3');
    if (jsonRes.ok) {
      const captionData = await jsonRes.json();
      if (captionData.events) {
        const text = captionData.events
          .filter(e => e.segs)
          .map(e => e.segs.map(s => s.utf8).join(' '))
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim();
        if (text.length > 50) {
          console.log(`[YouTube Fetcher] Successfully extracted ${text.length} chars of JSON transcript for ${videoId}`);
          return text;
        }
      }
    }

    const xmlRes = await fetch(englishTrack.baseUrl);
    if (xmlRes.ok) {
      const xmlText = await xmlRes.text();
      const cleanText = xmlText
        .replace(/<text[^>]*>/g, ' ')
        .replace(/<\/text>/g, ' ')
        .replace(/<[^>]+>/g, '')
        .replace(/&amp;/g, '&')
        .replace(/&#39;/g, "'")
        .replace(/\s+/g, ' ')
        .trim();
      if (cleanText.length > 50) {
        console.log(`[YouTube Fetcher] Successfully extracted ${cleanText.length} chars of XML transcript for ${videoId}`);
        return cleanText;
      }
    }
  } catch (err) {
    console.warn('[YouTube Fetcher] Failed to extract transcript:', err.message);
  }
  return null;
};

// @desc    Generate Questions using Gemini AI
// @route   POST /api/ai/generate-questions
// @access  Private (Teacher/Admin)
const generateQuestionsWithAI = async (req, res) => {
  try {
    const { promptInput, testTitle, category, numQuestions, moduleType, listeningAudioUrl } = req.body;

    const titleContext = testTitle || 'Pre-IELTS Diagnostic Placement Evaluation Test';
    const targetModule = (moduleType || 'full_test').toLowerCase();

    let systemPrompt = '';

    if (targetModule === 'listening') {
      let youtubeTranscript = null;

      if (listeningAudioUrl) {
        youtubeTranscript = await fetchYouTubeTranscript(listeningAudioUrl);
      }

      let listeningSourceText = '';
      if (youtubeTranscript) {
        listeningSourceText = `EXACT AUDIO TRANSCRIPT EXTRACTED FROM YOUTUBE VIDEO (${listeningAudioUrl}):\n"${youtubeTranscript}"\n\nAdditional Admin Audio Notes: "${promptInput || ''}"`;
      } else if (listeningAudioUrl) {
        listeningSourceText = `YouTube Video Link: ${listeningAudioUrl}\nAdmin Notes: "${promptInput || 'Academic lecture/orientation audio track'}"\n(Captions unavailable on video; generate 10 listening questions based on this academic topic)`;
      } else {
        listeningSourceText = `ADMIN CONTEXT / TRANSCRIPT / TOPIC: "${promptInput || 'Academic seminar registration and campus orientation audio track'}"`;
      }

      systemPrompt = `You are an official IELTS Listening Examiner.
Your task is to generate EXACTLY 10 IELTS Listening Questions based strictly on the following video transcript/audio context.

${listeningSourceText}

JSON RESPONSE SCHEMA:
{
  "questions": [
    {
      "section": "listening",
      "questionType": "mcq", // or fill_in_the_blank or direct_question
      "question": "Question text...",
      "options": ["A) Option 1", "B) Option 2", "C) Option 3", "D) Option 4"], // empty array for fill_in_the_blank/direct_question
      "correctIndex": 0,
      "correctAnswerText": "", // required for fill_in_the_blank & direct_question
      "explanation": "Brief explanation referring to what was spoken in the audio transcript...",
      "maxMarks": 1
    }
  ]
}
Generate a balanced set of 10 listening questions (4 MCQs, 3 Fill in the Blank, 3 Direct Short Answer Questions) based on the spoken details in the transcript.`;
    } else if (targetModule === 'reading') {
      systemPrompt = `You are an official IELTS Reading Examiner.
Your task is to generate a full IELTS Reading Passage (3 paragraphs: Paragraph A, Paragraph B, Paragraph C) AND EXACTLY 10 IELTS Reading Questions.

TOPIC / PROMPT: "${promptInput || 'The Rise of Renewable Energy Technologies'}"

JSON RESPONSE SCHEMA:
{
  "readingPassage": "Passage Title\\n\\n[Paragraph A] ...\\n\\n[Paragraph B] ...\\n\\n[Paragraph C] ...",
  "questions": [
    {
      "section": "reading",
      "questionType": "true_false", // or fill_in_the_blank or direct_question or list_of_headings
      "question": "Question or statement text...",
      "options": ["True", "False", "Not Given"], // or heading options
      "correctIndex": 0,
      "correctAnswerText": "",
      "explanation": "Explanation referring to paragraph...",
      "maxMarks": 1
    }
  ]
}
Generate a comprehensive set of 10 reading questions (3 True/False/Not Given, 3 Fill in the Blank, 2 Direct Short Answer Questions, 2 List of Headings).`;
    } else if (targetModule === 'writing') {
      systemPrompt = `You are an official IELTS Writing Examiner.
Your task is to generate 1 high-quality IELTS Task 2 Essay Prompt with model outline and evaluation criteria.

TOPIC / PROMPT: "${promptInput || 'Online education vs traditional classroom learning'}"

JSON RESPONSE SCHEMA:
{
  "questions": [
    {
      "section": "writing",
      "questionType": "writing",
      "question": "IELTS Task 2 Essay Prompt: '...' (Write at least 150 words)",
      "options": [],
      "correctIndex": 0,
      "correctAnswerText": "Model Answer Outline...",
      "explanation": "Evaluated by AI on Task Achievement, Coherence & Cohesion, Lexical Resource, and Grammatical Accuracy.",
      "maxMarks": 10
    }
  ]
}`;
    } else if (targetModule === 'speaking') {
      systemPrompt = `You are an official IELTS Speaking Examiner.
Your task is to generate 1 IELTS Speaking Part 2 Cue Card Topic Prompt for a 1-minute candidate speech.

TOPIC / PROMPT: "${promptInput || 'Describe a decision you made that significantly impacted your life'}"

JSON RESPONSE SCHEMA:
{
  "speakingPrompt": "IELTS Speaking Part 2 Cue Card Task:\\n\\nDescribe...\\n\\nYou should talk about:\\n• Point 1\\n• Point 2\\n• Point 3\\n• And explain why...",
  "questions": [
    {
      "section": "speaking",
      "questionType": "speaking",
      "question": "1-Minute IELTS Speaking Cue Card Response: Speak on the cue card topic instructions for 60 seconds.",
      "options": [],
      "correctIndex": 0,
      "correctAnswerText": "",
      "explanation": "Evaluated by AI on Fluency, Coherence, Vocabulary Range, and Grammatical Accuracy.",
      "maxMarks": 10
    }
  ]
}`;
    } else {
      // Full test default
      systemPrompt = `You are an expert official IELTS examiner for Nova Education.
Generate a 4-module IELTS diagnostic test:
1. Listening: 10 questions (MCQ, Fill in blank, Direct Qs)
2. Reading: Passage + 10 questions (True/False/Not Given, Fill in blank, Direct Qs, List of Headings)
3. Writing: 1 Essay Prompt
4. Speaking: 1 Cue Card Topic Prompt

TEST CONTEXT: ${titleContext}
ADMIN PROMPT: "${promptInput || 'Create a full IELTS diagnostic test'}"

JSON RESPONSE SCHEMA:
{
  "listeningAudioUrl": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  "readingPassage": "Full passage text...",
  "speakingPrompt": "Cue card prompt...",
  "questions": [ ... ]
}`;
    }

    let aiData = null;

    try {
      const aiResponseText = await callAIModel(systemPrompt);
      aiData = extractJsonFromText(aiResponseText);
    } catch (apiErr) {
      console.warn(`AI model API call error for module ${targetModule}, falling back to dynamic generator:`, apiErr.message);
    }

    let generatedQuestions = aiData?.questions || (Array.isArray(aiData) ? aiData : null);
    let aiListeningAudioUrl = aiData?.listeningAudioUrl || listeningAudioUrl || '';
    let readingPassage = aiData?.readingPassage || '';
    let speakingPrompt = aiData?.speakingPrompt || '';

    // Module-specific fallbacks if AI API call failed
    if (!generatedQuestions || !Array.isArray(generatedQuestions) || generatedQuestions.length === 0) {
      if (targetModule === 'listening') {
        generatedQuestions = Array.from({ length: 10 }, (_, i) => ({
          section: 'listening',
          questionType: i % 3 === 0 ? 'mcq' : i % 3 === 1 ? 'fill_in_the_blank' : 'direct_question',
          question: i % 3 === 0 
            ? `Listening Q${i + 1}: What is the primary topic discussed by the speaker?`
            : i % 3 === 1
              ? `Listening Q${i + 1}: Fill in the missing word: The seminar starts at _____ AM.`
              : `Listening Q${i + 1}: What venue was confirmed for the workshop?`,
          options: i % 3 === 0 ? ['A) Main Auditorium', 'B) Science Lab', 'C) Library Annex', 'D) Student Lounge'] : [],
          correctIndex: 0,
          correctAnswerText: i % 3 === 1 ? '9:00' : 'Main Auditorium',
          explanation: 'Referenced from listening audio track timestamp.',
          maxMarks: 1
        }));
      } else if (targetModule === 'reading') {
        readingPassage = `The Rise of Renewable Energy Technologies\n\n[Paragraph A] Over the past two decades, global energy consumption has shifted dramatically toward renewable energy systems. Solar photovoltaic panels and offshore wind turbines have become cost-competitive with traditional fossil fuels. Modern power grids now integrate artificial intelligence algorithms to balance unpredictable weather conditions with consumer electricity demand.\n\n[Paragraph B] Despite these technological breakthroughs, energy storage remains a major hurdle. Standard lithium-ion batteries suffer from raw material scarcity and limited lifespans. Scientists are currently testing novel sodium-ion and solid-state battery chemistry to achieve long-duration storage without high environmental risks.\n\n[Paragraph C] Policy frameworks also play a vital role in accelerating the clean energy transition. Government subsidies, carbon offset credits, and strict emission caps incentivize corporate investments. However, economists warn that sudden subsidy withdrawals may trigger market volatility across emerging economies.`;
        
        generatedQuestions = [
          { section: 'reading', questionType: 'true_false', question: "1. According to Paragraph A, solar panels have become cost-competitive with fossil fuels.", options: ["True", "False", "Not Given"], correctIndex: 0, correctAnswerText: "", explanation: "Paragraph A explicitly confirms cost competitiveness.", maxMarks: 1 },
          { section: 'reading', questionType: 'true_false', question: "2. According to Paragraph A, fossil fuels will be completely banned by 2030.", options: ["True", "False", "Not Given"], correctIndex: 2, correctAnswerText: "", explanation: "Not mentioned in the text.", maxMarks: 1 },
          { section: 'reading', questionType: 'true_false', question: "3. Paragraph B states that sodium-ion batteries are already widely sold in supermarket stores.", options: ["True", "False", "Not Given"], correctIndex: 1, correctAnswerText: "", explanation: "Paragraph B states scientists are currently testing them.", maxMarks: 1 },
          { section: 'reading', questionType: 'fill_in_the_blank', question: "4. According to Paragraph B, scientists are developing _____ battery chemistry to replace lithium-ion.", options: [], correctIndex: 0, correctAnswerText: "sodium-ion", explanation: "Paragraph B explicitly mentions sodium-ion battery chemistry.", maxMarks: 1 },
          { section: 'reading', questionType: 'fill_in_the_blank', question: "5. According to Paragraph A, power grids now use _____ algorithms to balance energy demand.", options: [], correctIndex: 0, correctAnswerText: "artificial intelligence", explanation: "Paragraph A mentions artificial intelligence algorithms.", maxMarks: 1 },
          { section: 'reading', questionType: 'fill_in_the_blank', question: "6. According to Paragraph C, economists warn that sudden subsidy _____ may trigger market volatility.", options: [], correctIndex: 0, correctAnswerText: "withdrawals", explanation: "Paragraph C states subsidy withdrawals trigger volatility.", maxMarks: 1 },
          { section: 'reading', questionType: 'direct_question', question: "7. What main factor makes energy storage a technical hurdle according to Paragraph B?", options: [], correctIndex: 0, correctAnswerText: "raw material scarcity", explanation: "Paragraph B states raw material scarcity and limited lifespans.", maxMarks: 1 },
          { section: 'reading', questionType: 'direct_question', question: "8. What policy mechanism incentivizes corporate investment according to Paragraph C?", options: [], correctIndex: 0, correctAnswerText: "government subsidies", explanation: "Paragraph C lists government subsidies and carbon offset credits.", maxMarks: 1 },
          { section: 'reading', questionType: 'list_of_headings', question: "9. Select the most suitable heading for Paragraph B:", options: ["i. Weather Challenges", "ii. Energy Storage Hurdles & Battery Innovations", "iii. Taxation Policy", "iv. Fossil Fuel History"], correctIndex: 1, correctAnswerText: "", explanation: "Paragraph B focuses on battery hurdles and sodium-ion innovations.", maxMarks: 1 },
          { section: 'reading', questionType: 'list_of_headings', question: "10. Select the most suitable heading for Paragraph C:", options: ["i. Government Policy & Financial Incentives", "ii. Battery Scarcity", "iii. Solar Panel Cost Drop", "iv. AI Algorithm Grid Integration"], correctIndex: 0, correctAnswerText: "", explanation: "Paragraph C discusses policy frameworks and subsidies.", maxMarks: 1 }
        ];
      } else if (targetModule === 'writing') {
        generatedQuestions = [{
          section: 'writing',
          questionType: 'writing',
          question: "IELTS Writing Task 2 Essay Prompt: 'Some people believe that online learning is more effective than traditional classroom education, while others disagree. Discuss both views and give your opinion.' (Write at least 150 words)",
          options: [],
          correctIndex: 0,
          correctAnswerText: "Model Outline: Introduction, Body 1 on online flexibility, Body 2 on classroom interaction, Conclusion with opinion.",
          explanation: "Evaluated by AI on Task Achievement, Coherence & Cohesion, Lexical Resource, and Grammatical Accuracy.",
          maxMarks: 10
        }];
      } else if (targetModule === 'speaking') {
        speakingPrompt = `IELTS Speaking Part 2 Cue Card Task:\n\nDescribe a decision you made that significantly impacted your life.\n\nYou should talk about:\n• What the decision was\n• When and where you made it\n• Who helped you make this choice\n• And explain why this decision was so important to you.\n\n(Instructions: Click 'Start Speaking Test' and speak into your microphone for 1 minute).`;
        
        generatedQuestions = [{
          section: 'speaking',
          questionType: 'speaking',
          question: "1-Minute IELTS Speaking Cue Card Response: Speak on the cue card topic instructions for 60 seconds.",
          options: [],
          correctIndex: 0,
          correctAnswerText: "",
          explanation: "Evaluated by AI on Fluency, Coherence, Vocabulary Range, and Grammatical Accuracy.",
          maxMarks: 10
        }];
      }
    }

    res.json({
      success: true,
      message: `Successfully generated ${targetModule.toUpperCase()} content!`,
      moduleType: targetModule,
      listeningAudioUrl: aiListeningAudioUrl || listeningAudioUrl || '',
      readingPassage,
      speakingPrompt,
      questions: generatedQuestions
    });

  } catch (error) {
    console.error('Error generating questions with AI:', error);
    res.status(500).json({ message: error.message || 'Server error generating questions' });
  }
};


// @desc    Check if device/IP has already taken a free test (enforcing cooldown period)
// Helper to fetch admin-configured test cooldown days from DB
const getTestConfiguration = async (testKind, courseId, testTitle) => {
  if (testKind === 'admission' || testKind === 'ielts') {
    const freeTest = await FreeTest.findOne({ kind: testKind });
    if (freeTest) return freeTest;
  }
  try {
    let matchingCourse = null;
    if (courseId) {
      matchingCourse = await Course.findById(courseId);
    }
    if (!matchingCourse && testTitle) {
      matchingCourse = await Course.findOne({ title: new RegExp(testTitle, 'i') });
    }
    if (!matchingCourse) {
      matchingCourse = await Course.findOne({
        $or: [
          { isTestModule: true },
          { price: 0 },
          { title: /ielts/i }
        ]
      });
    }
    if (matchingCourse && matchingCourse.cooldownDays !== undefined) {
      return matchingCourse;
    }
  } catch (err) {
    console.warn('Error fetching course cooldown:', err.message);
  }
  return null;
};

const getTestCooldownDays = async (courseId, testTitle, testKind) => {
  const configuration = await getTestConfiguration(testKind, courseId, testTitle);
  return configuration ? Number(configuration.cooldownDays || 0) : 0;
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
    const testKind = ['admission', 'ielts'].includes(req.query.testKind) ? req.query.testKind : 'legacy';

    const cooldownDays = await getTestCooldownDays(courseId, testTitle, testKind);

    if (cooldownDays <= 0) {
      return res.json({
        hasTakenTest: false,
        isUnderCooldown: false,
        cooldownDays: 0,
        remainingDays: 0,
        attemptDetails: null
      });
    }

    const existingAttempt = await TestAttempt.findOne({
      $or: [
        { ipAddress: clientIP, testKind },
        ...(email ? [{ email, testKind }] : [])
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
    const isUnderCooldown = timePassed < cooldownMs;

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
    const testKind = req.body.testKind === 'ielts' ? 'ielts' : req.body.testKind === 'admission' ? 'admission' : 'legacy';

    if (!questions || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ message: 'No test questions provided for grading.' });
    }

    // Extract Client IP address & Candidate Email
    const clientIP = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket?.remoteAddress || req.ip || '127.0.0.1';
    const candidateEmail = candidateInfo?.email ? candidateInfo.email.trim().toLowerCase() : '';

    // Determine Cooldown Days configured by Admin
    const testConfiguration = await getTestConfiguration(testKind, courseId, testTitle);
    const cooldownDays = testConfiguration ? Number(testConfiguration.cooldownDays || 0) : 0;
    const gradingQuestions = testConfiguration?.questions?.length ? testConfiguration.questions : questions;

    // Check if IP address or Email has already completed a free test attempt within cooldown period
    const isAdminOrTeacher = req.user && (req.user.role === 'admin' || req.user.role === 'teacher');
    
    if (!isAdminOrTeacher && cooldownDays > 0) {
      const existingAttempt = await TestAttempt.findOne({
        $or: [
          { ipAddress: clientIP, testKind },
            ...(candidateEmail ? [{ email: candidateEmail, testKind }] : [])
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
        testTitle: testTitle || 'Diagnostic Test',
        testKind
      });
    } catch (dbErr) {
      console.warn('Attempt logging error:', dbErr.message);
    }

    const answers = studentAnswers || {};

    let totalObtainedMarks = 0;
    let totalPossibleMaxMarks = 0;

    const moduleStats = {
      listening: { obtained: 0, max: 0 },
      reading: { obtained: 0, max: 0 },
      writing: { obtained: 0, max: 0 },
      speaking: { obtained: 0, max: 0 }
    };

    const questionResults = [];
    const writingTasksToEvaluate = [];
    const speakingTasksToEvaluate = [];

    // Step 1: Grade Objective Questions & Identify Writing/Speaking Submissions
    gradingQuestions.forEach((q, idx) => {
      const qId = testConfiguration ? idx + 1 : (q.id || q._id || idx + 1);
      const qType = q.questionType || (q.options && q.options.length > 0 ? 'mcq' : 'writing');
      const section = (q.section || 'general').toLowerCase();
      const targetSection = moduleStats[section] ? section : (qType === 'writing' ? 'writing' : (qType === 'speaking' ? 'speaking' : 'reading'));

      const maxMarks = Number(q.maxMarks || (qType === 'writing' || qType === 'speaking' ? 10 : 1));
      totalPossibleMaxMarks += maxMarks;
      moduleStats[targetSection].max += maxMarks;

      const studentAns = answers[qId] !== undefined ? answers[qId] : answers[idx];

      if (qType === 'mcq' || qType === 'true_false' || qType === 'list_of_headings') {
        const studentIndex = Number(studentAns);
        const correctIndex = Number(q.correctIndex || 0);
        const isCorrect = !isNaN(studentIndex) && studentIndex === correctIndex;
        const marksEarned = isCorrect ? maxMarks : 0;
        totalObtainedMarks += marksEarned;
        moduleStats[targetSection].obtained += marksEarned;

        questionResults.push({
          questionId: qId,
          section: targetSection,
          questionType: qType,
          question: q.question,
          studentAnswer: q.options?.[studentIndex] || 'Not Answered',
          correctAnswer: q.options?.[correctIndex] || 'N/A',
          isCorrect,
          marksEarned,
          maxMarks,
          explanation: q.explanation || 'Objective question evaluation.'
        });
      } else if (qType === 'fill_in_the_blank' || qType === 'direct_question') {
        const studentText = String(studentAns || '').trim().toLowerCase();
        const expectedText = String(q.correctAnswerText || '').trim().toLowerCase();
        
        // Exact or keyword inclusion match
        const keywords = expectedText.split(/[\s,;/]+/).filter(k => k.length > 2);
        const isCorrect = studentText !== '' && (
          studentText === expectedText || 
          (keywords.length > 0 && keywords.some(kw => studentText.includes(kw))) ||
          expectedText.includes(studentText)
        );

        const marksEarned = isCorrect ? maxMarks : 0;
        totalObtainedMarks += marksEarned;
        moduleStats[targetSection].obtained += marksEarned;

        questionResults.push({
          questionId: qId,
          section: targetSection,
          questionType: qType,
          question: q.question,
          studentAnswer: studentAns || 'Not Answered',
          correctAnswer: q.correctAnswerText || expectedText,
          isCorrect,
          marksEarned,
          maxMarks,
          explanation: q.explanation || 'Direct answer / keyword match evaluation.'
        });
      } else if (qType === 'writing') {
        writingTasksToEvaluate.push({
          questionId: qId,
          section: targetSection,
          question: q.question,
          studentAnswerText: String(studentAns || '').trim(),
          maxMarks,
          rubric: q.explanation || q.correctAnswerText || 'Evaluate grammar, task achievement, coherence, and vocabulary.'
        });
      } else if (qType === 'speaking') {
        speakingTasksToEvaluate.push({
          questionId: qId,
          section: targetSection,
          question: q.question,
          studentAnswerText: String(studentAns || '').trim(),
          maxMarks,
          rubric: q.explanation || 'Evaluate fluency, coherence, lexical resource, and grammatical accuracy of 1-minute speech.'
        });
      }
    });

    // Step 2: AI Evaluation of Writing Tasks
    const writingEvaluations = [];

    for (const task of writingTasksToEvaluate) {
      const studentText = (task.studentAnswerText || '').trim();

      if (!studentText || studentText.length < 5) {
        writingEvaluations.push({
          questionId: task.questionId,
          section: task.section,
          question: task.question,
          studentAnswer: studentText || 'No essay submitted',
          marksEarned: 0,
          maxMarks: task.maxMarks,
          bandEstimate: 'Band 0.0',
          feedback: 'No essay response was submitted for this writing prompt.',
          strengths: [],
          improvements: ['Must write a complete essay addressing the assigned task.']
        });
        continue;
      }

      const promptForAI = `You are an official IELTS Writing Examiner.
Evaluate the candidate's essay response strictly against the assigned prompt.

PROMPT: "${task.question}"
CANDIDATE ESSAY:
"""
${studentText}
"""

Return ONLY a valid JSON object:
{
  "marksEarned": 0,
  "maxMarks": 10,
  "bandEstimate": "Band 6.5",
  "feedback": "Detailed critique of paragraph structure, coherence, vocabulary, and grammar...",
  "strengths": ["Clear paragraphing"],
  "improvements": ["Enhance range of complex sentence structures"]
}`;

      try {
        const aiText = await callAIModel(promptForAI);
        const evalJson = extractJsonFromText(aiText);

        if (evalJson && evalJson.marksEarned !== undefined) {
          const marks = Math.min(task.maxMarks, Math.max(0, Number(evalJson.marksEarned)));
          totalObtainedMarks += marks;
          moduleStats[task.section].obtained += marks;

          writingEvaluations.push({
            questionId: task.questionId,
            section: task.section,
            question: task.question,
            studentAnswer: studentText,
            marksEarned: marks,
            maxMarks: task.maxMarks,
            bandEstimate: evalJson.bandEstimate || `Band ${(marks / task.maxMarks * 9).toFixed(1)}`,
            feedback: evalJson.feedback || 'AI Writing Evaluation complete.',
            strengths: Array.isArray(evalJson.strengths) ? evalJson.strengths : [],
            improvements: Array.isArray(evalJson.improvements) ? evalJson.improvements : []
          });
        } else {
          throw new Error('Could not parse AI writing JSON');
        }
      } catch (err) {
        const wordCount = studentText.split(/\s+/).filter(Boolean).length;
        if (wordCount < 10) {
          writingEvaluations.push({
            questionId: task.questionId,
            section: task.section,
            question: task.question,
            studentAnswer: studentText || 'No essay submitted',
            marksEarned: 0,
            maxMarks: task.maxMarks,
            bandEstimate: 'Band 0.0',
            feedback: 'No essay response was submitted for this writing prompt.',
            strengths: [],
            improvements: ['Must write a complete essay addressing the assigned task.']
          });
        } else {
          const marks = Math.min(task.maxMarks, Math.max(1, Math.round((wordCount / 250) * task.maxMarks)));
          totalObtainedMarks += marks;
          moduleStats[task.section].obtained += marks;

          const calculatedBand = (marks / task.maxMarks * 9).toFixed(1);
          writingEvaluations.push({
            questionId: task.questionId,
            section: task.section,
            question: task.question,
            studentAnswer: studentText,
            marksEarned: marks,
            maxMarks: task.maxMarks,
            bandEstimate: `Band ${calculatedBand}`,
            feedback: `Essay contains ${wordCount} words. Continue practicing paragraph cohesion and academic vocabulary.`,
            strengths: ['Addressed essay prompt'],
            improvements: ['Develop complex sentence structures', 'Expand academic vocabulary']
          });
        }
      }
    }

    // Step 3: AI Evaluation of Speaking Tasks
    const speakingEvaluations = [];

    for (const task of speakingTasksToEvaluate) {
      const studentSpeechText = (task.studentAnswerText || '').trim();

      if (!studentSpeechText || studentSpeechText.length < 5) {
        speakingEvaluations.push({
          questionId: task.questionId,
          section: task.section,
          question: task.question,
          studentAnswer: studentSpeechText || 'No speech recorded',
          marksEarned: 0,
          maxMarks: task.maxMarks,
          bandEstimate: 'Band 0.0',
          feedback: 'No 1-minute speech recording was submitted for this cue card prompt.',
          strengths: [],
          improvements: ['Must speak into the microphone for 1 minute on the assigned cue card topic.']
        });
        continue;
      }

      const promptForAI = `You are an official IELTS Speaking Examiner AI.
Evaluate the candidate's 1-minute recorded speech transcript against the cue card prompt.

CUE CARD PROMPT: "${task.question}"
CANDIDATE TRANSCRIBED SPEECH:
"""
${studentSpeechText}
"""

Evaluate: Fluency & Coherence, Lexical Resource, Grammatical Range & Accuracy, and Task Completion.
Return ONLY a valid JSON object:
{
  "marksEarned": 0,
  "maxMarks": 10,
  "bandEstimate": "Band 6.5",
  "feedback": "Constructive evaluation of candidate's speaking fluency, sentence length, and vocabulary...",
  "strengths": ["Spoke continuously", "Addressed cue card bullet points"],
  "improvements": ["Use more cohesive transition connectors", "Reduce pauses"]
}`;

      try {
        const aiText = await callAIModel(promptForAI);
        const evalJson = extractJsonFromText(aiText);

        if (evalJson && evalJson.marksEarned !== undefined) {
          const marks = Math.min(task.maxMarks, Math.max(0, Number(evalJson.marksEarned)));
          totalObtainedMarks += marks;
          moduleStats[task.section].obtained += marks;

          speakingEvaluations.push({
            questionId: task.questionId,
            section: task.section,
            question: task.question,
            studentAnswer: studentSpeechText,
            marksEarned: marks,
            maxMarks: task.maxMarks,
            bandEstimate: evalJson.bandEstimate || `Band ${(marks / task.maxMarks * 9).toFixed(1)}`,
            feedback: evalJson.feedback || 'AI Speaking Evaluation complete.',
            strengths: Array.isArray(evalJson.strengths) ? evalJson.strengths : [],
            improvements: Array.isArray(evalJson.improvements) ? evalJson.improvements : []
          });
        } else {
          throw new Error('Could not parse AI speaking JSON');
        }
      } catch (err) {
        const wordCount = studentSpeechText.split(/\s+/).filter(Boolean).length;
        if (wordCount < 5) {
          speakingEvaluations.push({
            questionId: task.questionId,
            section: task.section,
            question: task.question,
            studentAnswer: studentSpeechText || 'No speech recorded',
            marksEarned: 0,
            maxMarks: task.maxMarks,
            bandEstimate: 'Band 0.0',
            feedback: 'No speech recording was submitted for this cue card prompt.',
            strengths: [],
            improvements: ['Must speak into the microphone for 1 minute on the assigned cue card topic.']
          });
        } else {
          const marks = Math.min(task.maxMarks, Math.max(1, Math.round((wordCount / 80) * task.maxMarks)));
          totalObtainedMarks += marks;
          moduleStats[task.section].obtained += marks;

          const calculatedBand = (marks / task.maxMarks * 9).toFixed(1);
          speakingEvaluations.push({
            questionId: task.questionId,
            section: task.section,
            question: task.question,
            studentAnswer: studentSpeechText,
            marksEarned: marks,
            maxMarks: task.maxMarks,
            bandEstimate: `Band ${calculatedBand}`,
            feedback: `Speech transcript contains ${wordCount} words. Continue practicing speaking continuously for full 60 seconds with clear pronunciation.`,
            strengths: ['Spoke on topic'],
            improvements: ['Expand speaking duration', 'Use higher band vocabulary']
          });
        }
      }
    }

    // Step 4: Calculate 4-Module IELTS Band Scores
    const calcModuleBand = (obtained, max) => {
      if (!max || max === 0) return 0.0;
      if (obtained === 0) return 0.0;
      const pct = obtained / max;
      if (pct >= 0.90) return 9.0;
      if (pct >= 0.82) return 8.5;
      if (pct >= 0.75) return 8.0;
      if (pct >= 0.68) return 7.5;
      if (pct >= 0.60) return 7.0;
      if (pct >= 0.52) return 6.5;
      if (pct >= 0.44) return 6.0;
      if (pct >= 0.36) return 5.5;
      if (pct >= 0.28) return 5.0;
      if (pct >= 0.20) return 4.0;
      if (pct >= 0.10) return 3.0;
      return 2.0;
    };

    const listeningBand = calcModuleBand(moduleStats.listening.obtained, moduleStats.listening.max);
    const readingBand = calcModuleBand(moduleStats.reading.obtained, moduleStats.reading.max);
    
    // Writing Band from evaluation or calculation
    const writingEvalBand = writingEvaluations[0]?.bandEstimate ? parseFloat(writingEvaluations[0].bandEstimate.replace(/[^0-9.]/g, '')) : 0;
    const writingBand = writingEvalBand > 0 ? writingEvalBand : calcModuleBand(moduleStats.writing.obtained, moduleStats.writing.max);

    // Speaking Band from evaluation or calculation
    const speakingEvalBand = speakingEvaluations[0]?.bandEstimate ? parseFloat(speakingEvaluations[0].bandEstimate.replace(/[^0-9.]/g, '')) : 0;
    const speakingBand = speakingEvalBand > 0 ? speakingEvalBand : calcModuleBand(moduleStats.speaking.obtained, moduleStats.speaking.max);

    // Compute Overall IELTS Band (Average rounded to nearest 0.5)
    const rawAverageBand = (listeningBand + readingBand + writingBand + speakingBand) / 4;
    const overallIeltsBand = (Math.round(rawAverageBand * 2) / 2).toFixed(1);

    const percentage = totalPossibleMaxMarks > 0 ? Math.round((totalObtainedMarks / totalPossibleMaxMarks) * 100) : 0;
    
    let performanceTier = 'Intermediate';
    let recommendation = 'IELTS Regular Course';

    if (testKind === 'admission') {
      performanceTier = percentage >= 70 ? 'Private University Ready' : 'Private University Preparation Needed';
      recommendation = percentage >= 70 ? 'Private University Evaluation Test' : 'Private University Master Course';
    } else if (parseFloat(overallIeltsBand) >= 7.5) {
      performanceTier = 'Advanced / Target Band 8.0+';
      recommendation = 'IELTS Advanced Masterclass & Band Booster Program';
    } else if (parseFloat(overallIeltsBand) >= 6.5) {
      performanceTier = 'Upper-Intermediate / Target Band 7.5+';
      recommendation = 'IELTS Regular Program';
    } else {
      performanceTier = 'Foundation Level / Needs Core Practice';
      recommendation = 'Spoken & Basic English Foundation Course';
    }

    const configuredRecommendation = testConfiguration?.recommendations?.find(item => percentage >= item.minPercent && percentage <= item.maxPercent);
    if (configuredRecommendation) recommendation = configuredRecommendation.title;

    res.json({
      success: true,
      testKind,
      candidateName: candidateInfo?.name || 'Candidate',
      testTitle: testTitle || 'IELTS Diagnostic Evaluation Assessment',
      scoreData: {
        obtainedMarks: Math.round(totalObtainedMarks * 10) / 10,
        maxMarks: totalPossibleMaxMarks,
        percentage,
        overallIeltsBand: `Band ${overallIeltsBand}`,
        performanceTier,
        recommendation,
        recommendationDetails: configuredRecommendation || null
      },
      moduleBands: {
        listening: `Band ${listeningBand.toFixed(1)}`,
        reading: `Band ${readingBand.toFixed(1)}`,
        writing: `Band ${writingBand.toFixed(1)}`,
        speaking: `Band ${speakingBand.toFixed(1)}`
      },
      questionResults,
      writingEvaluations,
      speakingEvaluations,
      overallDiagnosticReport: {
        summary: testKind === 'admission'
          ? `You completed your Private University Evaluation Test. Your diagnostic score is ${percentage}% (${performanceTier}).`
          : `You completed your IELTS 4-Module Diagnostic Evaluation! Your estimated overall proficiency is Band ${overallIeltsBand} (${performanceTier}).`,
        keyStrengths: [
          ...(testKind === 'admission'
            ? [`Admission MCQ Score: ${percentage}%`, `Correct Answers: ${Math.round(totalObtainedMarks)} of ${Math.round(totalPossibleMaxMarks)}`]
            : [`Listening Performance: Band ${listeningBand.toFixed(1)}`, `Reading Performance: Band ${readingBand.toFixed(1)}`, `Writing Performance: Band ${writingBand.toFixed(1)}`, `Speaking Performance: Band ${speakingBand.toFixed(1)}`])
        ],
        focusAreas: [
          ...(testKind === 'admission'
            ? ['Review missed admission MCQs and strengthen weak subject areas']
            : ['Refine Task 2 writing coherence and academic vocabulary', 'Practice 1-minute speaking cue cards with fluent transition connectors'])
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


