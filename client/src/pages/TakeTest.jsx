import React, { useState, useEffect, useContext, useRef, useMemo } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import CheckoutModal from '../components/CheckoutModal';
import { API_BASE_URL } from '../apiConfig';
import { 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight, 
  HelpCircle, 
  GraduationCap, 
  BookOpen, 
  Sparkles,
  Award,
  ChevronRight,
  UserCheck,
  FileText,
  Loader2,
  Mic,
  MicOff,
  Headphones,
  PenTool,
  MessageSquare,
  Volume2,
  Square
} from 'lucide-react';

const defaultIeltsQuestions = [
  // 10 LISTENING QUESTIONS (Jack's Advice & Irish Surfing Locations)
  { id: 1, section: "listening", questionType: "fill_in_the_blank", question: "Jack's advice: Recommends surfing for 1 _____ holidays in the summer", correctAnswerText: "family", explanation: "Correct Answer: family", maxMarks: 1 },
  { id: 2, section: "listening", questionType: "fill_in_the_blank", question: "Jack's advice: Need to be quite 2 _____", correctAnswerText: "fit", explanation: "Correct Answer: fit", maxMarks: 1 },
  { id: 3, section: "listening", questionType: "fill_in_the_blank", question: "Irish surfing locations (County Clare): Lahinch has some good quality 3 _____ and surf schools", correctAnswerText: "hotels", explanation: "Correct Answer: hotels", maxMarks: 1 },
  { id: 4, section: "listening", questionType: "fill_in_the_blank", question: "Irish surfing locations (County Mayo): Good surf school at 4 _____ beach", correctAnswerText: "Carrowniskey", explanation: "Correct Answer: Carrowniskey", maxMarks: 1 },
  { id: 5, section: "listening", questionType: "fill_in_the_blank", question: "County Mayo: Surf camp lasts for one 5 _____", correctAnswerText: "week", explanation: "Correct Answer: week", maxMarks: 1 },
  { id: 6, section: "listening", questionType: "fill_in_the_blank", question: "County Mayo: Can also explore the local 6 _____ by kayak", correctAnswerText: "bay", explanation: "Correct Answer: bay", maxMarks: 1 },
  { id: 7, section: "listening", questionType: "fill_in_the_blank", question: "Weather: Best month to go: 7 _____", correctAnswerText: "September", explanation: "Correct Answer: September", maxMarks: 1 },
  { id: 8, section: "listening", questionType: "fill_in_the_blank", question: "Weather: Average temperature in summer: approx. 8 _____ degrees", correctAnswerText: "19 | nineteen", explanation: "Correct Answer: 19 | nineteen", maxMarks: 1 },
  { id: 9, section: "listening", questionType: "fill_in_the_blank", question: "Costs: Equipment: Wetsuit and surfboard: 9 _____ euros per day", correctAnswerText: "30 | thirty", explanation: "Correct Answer: 30 | thirty", maxMarks: 1 },
  { id: 10, section: "listening", questionType: "fill_in_the_blank", question: "Equipment: Also advisable to hire 10 _____ for warmth", correctAnswerText: "boots", explanation: "Correct Answer: boots", maxMarks: 1 },

  // 13 READING QUESTIONS (Why we need to protect polar bears)
  { id: 11, section: "reading", questionType: "true_false", question: "1. Polar bears suffer from various health problems due to the build-up of fat under their skin.", options: ["True", "False", "Not Given"], correctIndex: 1, correctAnswerText: "", explanation: "Answer: FALSE. Humans with comparative levels of adipose tissue would suffer from heart disease, yet polar bears experience no such consequences.", maxMarks: 1 },
  { id: 12, section: "reading", questionType: "true_false", question: "2. The study done by Liu and his colleagues compared different groups of polar bears.", options: ["True", "False", "Not Given"], correctIndex: 1, correctAnswerText: "", explanation: "Answer: FALSE. They compared polar bears with brown bears, not different groups of polar bears.", maxMarks: 1 },
  { id: 13, section: "reading", questionType: "true_false", question: "3. Liu and colleagues were the first researchers to compare polar bears and brown bears genetically.", options: ["True", "False", "Not Given"], correctIndex: 2, correctAnswerText: "", explanation: "Answer: NOT GIVEN. The text does not state if they were the first researchers.", maxMarks: 1 },
  { id: 14, section: "reading", questionType: "true_false", question: "4. Polar bears are able to control their levels of 'bad' cholesterol by genetic means.", options: ["True", "False", "Not Given"], correctIndex: 0, correctAnswerText: "", explanation: "Answer: TRUE. Polar bears possess the APoB gene which reduces LDL bad cholesterol levels.", maxMarks: 1 },
  { id: 15, section: "reading", questionType: "true_false", question: "5. Female polar bears are able to survive for about six months without food.", options: ["True", "False", "Not Given"], correctIndex: 0, correctAnswerText: "", explanation: "Answer: TRUE. Results in about six months of fasting during winter denning.", maxMarks: 1 },
  { id: 16, section: "reading", questionType: "true_false", question: "6. It was found that the bones of female polar bears were very weak when they came out of their dens in spring.", options: ["True", "False", "Not Given"], correctIndex: 1, correctAnswerText: "", explanation: "Answer: FALSE. There was no evidence of significant loss of bone density when they emerged.", maxMarks: 1 },
  { id: 17, section: "reading", questionType: "true_false", question: "7. The polar bear's mechanism for increasing bone density could also be used by people one day.", options: ["True", "False", "Not Given"], correctIndex: 0, correctAnswerText: "", explanation: "Answer: TRUE. Bedridden humans and astronauts could potentially benefit.", maxMarks: 1 },
  { id: 18, section: "reading", questionType: "fill_in_the_blank", question: "8. Reasons why polar bears should be protected: People think of bears as unintelligent and _____.", options: [], correctIndex: 0, correctAnswerText: "violent", explanation: "Answer: violent", maxMarks: 1 },
  { id: 19, section: "reading", questionType: "fill_in_the_blank", question: "9. In Tennoji Zoo, a bear has been seen using a branch as a _____.", options: [], correctIndex: 0, correctAnswerText: "tool", explanation: "Answer: tool", maxMarks: 1 },
  { id: 20, section: "reading", questionType: "fill_in_the_blank", question: "10. This allowed him to knock down some _____.", options: [], correctIndex: 0, correctAnswerText: "meat", explanation: "Answer: meat", maxMarks: 1 },
  { id: 21, section: "reading", questionType: "fill_in_the_blank", question: "11. A wild polar bear worked out a method of reaching a platform where a _____ was located.", options: [], correctIndex: 0, correctAnswerText: "photographer", explanation: "Answer: photographer", maxMarks: 1 },
  { id: 22, section: "reading", questionType: "fill_in_the_blank", question: "12. Polar bears have displayed behaviour such as conscious manipulation of objects and activity similar to a _____.", options: [], correctIndex: 0, correctAnswerText: "game", explanation: "Answer: game", maxMarks: 1 },
  { id: 23, section: "reading", questionType: "fill_in_the_blank", question: "13. Bears may also display emotions. For example: They may make movements suggesting _____ if disappointed when hunting.", options: [], correctIndex: 0, correctAnswerText: "frustration", explanation: "Answer: frustration", maxMarks: 1 },

  // 1 WRITING TASK (Task 2)
  { id: 24, section: "writing", questionType: "writing", question: "IELTS Writing Task 2 Essay Prompt:\n\nIn some countries, more and more people are becoming interested in finding out about the history of the house or building they live in.\n\n• What are the reasons for this?\n• How can people research this?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience. (Write at least 250 words)", correctAnswerText: "Model Outline: Reasons (curiosity about heritage, architectural interest, previous occupants) and Research Methods (local archives, census records, land registry, talking to elderly neighbors).", explanation: "Evaluated by AI on Task Achievement, Coherence & Cohesion, Lexical Resource, and Grammatical Accuracy.", maxMarks: 10 },

  // 1 SPEAKING TASK (Part 2 Cue Card)
  { id: 25, section: "speaking", questionType: "speaking", question: "IELTS Speaking Part 2 Cue Card Task:\n\nDescribe a tourist attraction you enjoyed visiting.\n\nYou should say:\n• what this tourist attraction is\n• when and why you visited it\n• what you did there\n• and explain why you enjoyed visiting this tourist attraction.\n\n(Instructions: Click 'Start 1-Min Speaking Test' and speak into your microphone for 60 seconds).", correctAnswerText: "", explanation: "Evaluated by AI on Fluency, Coherence, Vocabulary Range, Pronunciation, and Grammatical Accuracy.", maxMarks: 10 }
];

const defaultUniversityQuestions = [
  {
    id: 1,
    section: "general",
    questionType: "mcq",
    question: "If 4x - 5 = 19, what is the value of 2x + 3?",
    options: ["A) 15", "B) 12", "C) 17", "D) 19"],
    correctIndex: 0,
    explanation: "4x = 24 => x = 6. Substituting x = 6 into 2(6) + 3 gives 15.",
    maxMarks: 1
  },
  {
    id: 2,
    section: "general",
    questionType: "fill_in_the_blank",
    question: "Select the antonym of 'PRAGMATIC' in academic English: _____.",
    correctAnswerText: "theoretical",
    explanation: "'Pragmatic' means practical and realistic, so its direct antonym is 'theoretical'.",
    maxMarks: 1
  },
  {
    id: 3,
    section: "general",
    questionType: "mcq",
    question: "If A is taller than B, and B is taller than C, which statement MUST be true?",
    options: [
      "A) C is taller than A",
      "B) A is taller than C",
      "C) B is the tallest",
      "D) A and C are equal height"
    ],
    correctIndex: 1,
    explanation: "Transitive relation: A > B > C implies A > C.",
    maxMarks: 1
  },
  {
    id: 4,
    section: "writing",
    questionType: "writing",
    question: "University Admission Analytical Writing Prompt: 'Explain why you wish to pursue your chosen academic degree and how your leadership skills will contribute to campus life.' (Write at least 80 words)",
    correctAnswerText: "Structure: Statement of goal, academic background, leadership example, university contribution.",
    explanation: "Evaluated on clarity of purpose, vocabulary, structure, and persuasive impact.",
    maxMarks: 10
  }
];

// Helper to convert YouTube standard links to clean embed links
const getYouTubeEmbedUrl = (url) => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = String(url).match(regExp);
  return (match && match[2].length === 11) 
    ? `https://www.youtube.com/embed/${match[2]}?rel=0&enablejsapi=1` 
    : null;
};

const TakeTest = () => {
  const { testType } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const candidateInfo = location.state?.studentInfo || {
    name: user?.name || 'Guest Candidate',
    email: user?.email || 'candidate@nova.edu',
    phone: user?.phoneNumber || 'N/A'
  };

  const isLegacyUniversity = testType === 'university-mock';
  const isIelts = testType === 'ielts' || (!isLegacyUniversity && testType !== 'admission');
  const testKind = testType === 'admission' ? 'admission' : testType === 'ielts' ? 'ielts' : 'legacy';
  const initialDefaultPool = isIelts ? defaultIeltsQuestions : defaultUniversityQuestions;

  const [activeQuestions, setActiveQuestions] = useState(initialDefaultPool);
  const [testTitle, setTestTitle] = useState(isIelts ? "Official Pre-IELTS Academic Diagnostic Exam" : "Private University Admission Mock Exam");
  const [timeLeft, setTimeLeft] = useState(isIelts ? 900 : 450);
  const [userAnswers, setUserAnswers] = useState({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  
  // IELTS Specific Section Data
  const [listeningAudioUrl, setListeningAudioUrl] = useState("https://res.cloudinary.com/cpdltdns/video/upload/v1787228950/Camb_17_1-1_ewx6vg.mp3");
  const [readingPassage, setReadingPassage] = useState(`Why we need to protect polar bears

Polar bears are being increasingly threatened by the effects of climate change, but their disappearance could have far-reaching consequences. They are uniquely adapted to the extreme conditions of the Arctic Circle, where temperatures can reach -40°C. One reason for this is that they have up to 11 centimetres of fat underneath their skin. Humans with comparative levels of adipose tissue would be considered obese and would be likely to suffer from diabetes and heart disease. Yet the polar bear experiences no such consequences.

A 2014 study by Shi Ping Liu and colleagues sheds light on this mystery. They compared the genetic structure of polar bears with that of their closest relatives from a warmer climate, the brown bears. This allowed them to determine the genes that have allowed polar bears to survive in one of the toughest environments on Earth. Liu and his colleagues found the polar bears had a gene known as APoB, which reduces levels of low-density lipoproteins (LDLs) - a form of 'bad' cholesterol. In humans, mutations of this gene are associated with increased risk of heart disease. Polar bears may therefore be an important study model to understand heart disease in humans.

The genome of the polar bear may also provide the solution for another condition, one that particularly affects our older generation: osteoporosis. This is a disease where bones show reduced density, usually caused by insufficient exercise, reduced calcium intake or food starvation. Bone tissue is constantly being remodelled, meaning that bone is added or removed, depending on nutrient availability and the stress that the bone is under. Female polar bears, however, undergo extreme conditions during every pregnancy. Once autumn comes around, these females will dig maternity dens in the snow and will remain there throughout the winter, both before and after the birth of their cubs. This process results in about six months of fasting, where the female bears have to keep themselves and their cubs alive, depleting their own calcium and calorie reserves. Despite this, their bones remain strong and dense.

Physiologists Alanda Lennox and Allen Goodship found an explanation for this paradox in 2008. They discovered that pregnant bears were able to increase the density of their bones before they started to build their dens. In addition, six months later, when they finally emerged from the den with their cubs, there was no evidence of significant loss of bone density. Hibernating brown bears do not have this capacity and must therefore resort to major bone reformation in the following spring. If the mechanism of bone remodelling in polar bears can be understood, many bedridden humans, and even astronauts, could potentially benefit.

The medical benefits of the polar bear for humanity certainly have their importance in our conservation efforts, but these should not be the only factors taken into consideration. We tend to want to protect animals we think are intelligent and possess emotions, such as elephants and primates. Bears, on the other hand, seem to be perceived as stupid and in many cases violent. And yet anecdotal evidence from the field challenges those assumptions, suggesting for example that polar bears have good problem-solving abilities. A male bear called GoGo in Tennoji Zoo, Osaka, has even been observed making use of a tool to manipulate his environment. The bear used a tree branch on multiple occasions to dislodge a piece of meat hung out of his reach. Problem-solving ability has also been witnessed in wild polar bears, although not as obviously as with GoGo. A calculated move by a male bear involved running and jumping onto barrels in an attempt to get to a photographer standing on a platform four metres high.

In other studies, such as one by Alison Ames in 2008, polar bears showed deliberate and focused manipulation. For example, Ames observed bears putting objects in piles and then knocking them over in what appeared to be a game. The study demonstrates that bears are capable of agile and thought-out behaviours. These examples suggest bears have greater creativity and problem-solving abilities than previously thought.

As for emotions, while the evidence is once again anecdotal, many bears have been seen to hit out at ice and snow-seemingly out of frustration - when they have just missed out on a kill. Moreover, polar bears can form unusual relationships with other species, including playing with the dogs used to pull sleds in the Arctic. Remarkably, one hand-raised polar bear called Agee has formed a close relationship with her owner Mark Dumas to the point where they even swim together. This is even more astonishing since polar bears are known to actively hunt humans in the wild.

If climate change were to lead to their extinction, this would mean not only the loss of potential breakthroughs in human medicine, but more importantly, the disappearance of an intelligent, majestic animal.`);
  
  const [speakingPrompt, setSpeakingPrompt] = useState(`IELTS Speaking Part 2 Cue Card Task:

Describe a tourist attraction you enjoyed visiting.

You should say:
• what this tourist attraction is
• when and why you visited it
• what you did there
• and explain why you enjoyed visiting this tourist attraction.

(Instructions: Click 'Start 1-Min Speaking Test' and speak into your microphone for 60 seconds).`);
  const [highlightedPassageText, setHighlightedPassageText] = useState('');

  const [activeTabSection, setActiveTabSection] = useState(isIelts ? 'listening' : 'general');
  const [sectionQuestionIndex, setSectionQuestionIndex] = useState(0);

  // Filter questions by currently active section
  const sectionQuestions = useMemo(() => {
    if (!isIelts) return activeQuestions;
    const filtered = activeQuestions.filter(q => (q.section || 'general').toLowerCase() === activeTabSection.toLowerCase());
    return filtered.length > 0 ? filtered : activeQuestions;
  }, [isIelts, activeQuestions, activeTabSection]);

  useEffect(() => {
    setSectionQuestionIndex(0);
  }, [activeTabSection]);
  
  // Speaking Part Microphone & Web Speech State
  const [isRecording, setIsRecording] = useState(false);
  const [speakingTimeLeft, setSpeakingTimeLeft] = useState(60);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState('');
  const [speechTranscript, setSpeechTranscript] = useState('');
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recognitionRef = useRef(null);
  const speakingTimerRef = useRef(null);

  const [isEvaluating, setIsEvaluating] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [aiReport, setAiReport] = useState(null);
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [rateLimitMessage, setRateLimitMessage] = useState('');

  const [allCourses, setAllCourses] = useState([]);
  const [selectedCourseForEnroll, setSelectedCourseForEnroll] = useState(null);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);

  // Fetch courses list and dynamic test questions from backend
  useEffect(() => {
    const selectedTestState = location.state?.selectedTest;

    Promise.all([
      fetch(`${API_BASE_URL}/courses?all=true`).then(res => res.json()),
      testKind !== 'legacy' ? fetch(`${API_BASE_URL}/free-tests/${testKind}`).then(res => res.ok ? res.json() : null) : Promise.resolve(null)
    ])
      .then(([data, configuredTest]) => {
        setAllCourses(data);

        if (configuredTest) {
          setTestTitle(configuredTest.title);
          setTimeLeft(Number(configuredTest.timeLimitMinutes || 30) * 60);
          if (configuredTest.listeningAudioUrl) setListeningAudioUrl(configuredTest.listeningAudioUrl);
          if (configuredTest.readingPassage) setReadingPassage(configuredTest.readingPassage);
          if (configuredTest.speakingPrompt) setSpeakingPrompt(configuredTest.speakingPrompt);
          if (Array.isArray(configuredTest.questions) && configuredTest.questions.length > 0) {
            setActiveQuestions(configuredTest.questions.map((q, idx) => ({
              ...q,
              id: idx + 1,
              questionType: q.questionType || (q.options && q.options.length > 0 ? 'mcq' : 'writing'),
              section: q.section || (q.questionType === 'writing' ? 'writing' : 'general'),
              maxMarks: Number(q.maxMarks || (q.questionType === 'writing' ? 10 : 1))
            })));
          }
          return;
        }

        let match = null;
        if (selectedTestState?._id) {
          match = data.find(c => String(c._id) === String(selectedTestState._id));
        }
        if (!match) {
          match = data.find(c => (c.price === 0 || c.isTestModule) && (
            isIelts ? c.title.toLowerCase().includes('ielts') : (c.title.toLowerCase().includes('university') || c.title.toLowerCase().includes('mock'))
          ));
        }

        if (match && !isIelts) {
          if (match.listeningAudioUrl) setListeningAudioUrl(match.listeningAudioUrl);
          if (match.readingPassage) setReadingPassage(match.readingPassage);
          if (match.speakingPrompt) setSpeakingPrompt(match.speakingPrompt);

          if (match.testQuestions && match.testQuestions.length > 0) {
            const formatted = match.testQuestions.map((q, idx) => ({
              id: idx + 1,
              section: q.section || "general",
              questionType: q.questionType || (q.options && q.options.length > 0 ? 'mcq' : 'writing'),
              question: q.question,
              options: q.options || (q.questionType === 'true_false' ? ['True', 'False', 'Not Given'] : []),
              correctIndex: q.correctIndex !== undefined ? Number(q.correctIndex) : 0,
              correctAnswerText: q.correctAnswerText || '',
              explanation: q.explanation || "Diagnostic feedback evaluation.",
              maxMarks: Number(q.maxMarks || (q.questionType === 'writing' || q.questionType === 'speaking' ? 10 : 1))
            }));
            setActiveQuestions(formatted);
          }
          if (match.timeLimitMinutes) {
            setTimeLeft(match.timeLimitMinutes * 60);
          }
          if (match.title) {
            setTestTitle(match.title);
          }
        }
      })
      .catch(err => console.error('Error loading courses:', err));
  }, [isIelts]);

  // Overall Timer Countdown
  useEffect(() => {
    if (isSubmitted || isEvaluating) return;

    if (timeLeft <= 0) {
      handleSubmitTest();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isSubmitted, isEvaluating]);

  const formatTime = (secs) => {
    const minutes = Math.floor(secs / 60);
    const seconds = secs % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleAnswerChange = (qId, val) => {
    if (isSubmitted) return;
    setUserAnswers(prev => ({
      ...prev,
      [qId]: val
    }));
  };

  // Microphone Recording & Speech Recognition Logic
  const handleStartSpeakingRecording = () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert('Your browser does not support audio recording. Please use Chrome or Edge.');
      return;
    }

    // Reset previous audio
    setRecordedAudioUrl('');
    setSpeechTranscript('');
    audioChunksRef.current = [];

    // Initialize Web Speech API for real-time speech to text if available
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event) => {
          let text = '';
          for (let i = 0; i < event.results.length; i++) {
            text += event.results[i][0].transcript + ' ';
          }
          const cleaned = text.trim();
          setSpeechTranscript(cleaned);

          // Find speaking question ID and save answer
          const speakingQ = activeQuestions.find(q => q.questionType === 'speaking' || q.section === 'speaking');
          if (speakingQ) {
            setUserAnswers(prev => ({ ...prev, [speakingQ.id]: cleaned }));
          }
        };

        recognition.start();
        recognitionRef.current = recognition;
      } catch (e) {
        console.warn('Speech recognition init warning:', e);
      }
    }

    // Request Mic Stream & Start MediaRecorder
    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(stream => {
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;

        mediaRecorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) {
            audioChunksRef.current.push(e.data);
          }
        };

        mediaRecorder.onstop = () => {
          const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const url = URL.createObjectURL(blob);
          setRecordedAudioUrl(url);

          // Stop all stream tracks to release microphone
          stream.getTracks().forEach(track => track.stop());
        };

        mediaRecorder.start();
        setIsRecording(true);
        setSpeakingTimeLeft(60);

        // 60-Second Countdown Timer
        if (speakingTimerRef.current) clearInterval(speakingTimerRef.current);
        speakingTimerRef.current = setInterval(() => {
          setSpeakingTimeLeft(prev => {
            if (prev <= 1) {
              handleStopSpeakingRecording();
              return 0;
            }
            return prev - 1;
          });
        }, 1000);

      })
      .catch(err => {
        console.error('Microphone access error:', err);
        alert('Microphone access was denied or not available. Please allow microphone access in your browser to attempt the Speaking Test.');
      });
  };

  const handleStopSpeakingRecording = () => {
    if (speakingTimerRef.current) {
      clearInterval(speakingTimerRef.current);
      speakingTimerRef.current = null;
    }

    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch (e) {}
      recognitionRef.current = null;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }

    setIsRecording(false);
  };

  const handleSubmitTest = async () => {
    if (isSubmitted || isEvaluating) return;

    if (isRecording) {
      handleStopSpeakingRecording();
    }

    setIsEvaluating(true);

    try {
      const response = await fetch(`${API_BASE_URL}/ai/grade-test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          testTitle,
          testKind,
          candidateInfo,
          questions: activeQuestions,
          studentAnswers: userAnswers
        })
      });

      const data = await response.json();

      if (response.status === 429 || data.rateLimited) {
        setIsRateLimited(true);
        setRateLimitMessage(data.message || 'You have already completed your 1 allowed free AI diagnostic test on this device/IP address.');
        setIsSubmitted(true);
        return;
      }

      if (response.ok && data.success) {
        setAiReport(data);
        
        // Send lead info to Google Sheet ONLY upon finishing test
        fetch(`${API_BASE_URL}/leads`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: candidateInfo.name,
            email: candidateInfo.email,
            phone: candidateInfo.phone,
            testType: testKind,
            testTitle: testTitle,
            score: `${data.scoreData?.percentage || 0}%`,
            recommendation: data.scoreData?.recommendation || '',
            status: 'Test completed'
          })
        }).catch(error => console.error('Unable to send free-test lead to Google Sheets:', error));
      } else {
        throw new Error(data.message || 'AI Grading failed');
      }
    } catch (err) {
      console.warn('AI Grading API call error:', err);
    } finally {
      setIsEvaluating(false);
      setIsSubmitted(true);
    }
  };

  const currentQ = (isIelts ? sectionQuestions[sectionQuestionIndex] : activeQuestions[currentQuestionIndex]) || activeQuestions[0];
  const qType = currentQ?.questionType || 'mcq';
  const readingQuestions = activeQuestions.filter(q => String(q.section || '').toLowerCase() === 'reading');
  const readingTitle = readingPassage.split('\n').find(line => line.trim()) || 'Reading Passage';

  const highlightSelection = () => {
    const selection = window.getSelection()?.toString().trim();
    if (selection && selection.length > 1) setHighlightedPassageText(selection);
  };

  const renderReadingQuestion = q => {
    const type = String(q.questionType || 'mcq').toLowerCase();
    const options = q.options || (type === 'true_false' ? ['True', 'False', 'Not Given'] : []);
    return <div key={q.id} style={{ marginBottom: '16px', padding: '16px', borderRadius: 'var(--radius-md)', background: 'rgba(7,10,19,0.6)', border: '1px solid rgba(255,255,255,0.06)' }}>
      <div style={{ fontSize: '0.93rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '12px', lineHeight: 1.5 }}>{q.question}</div>
      {options.length > 0 && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '8px' }}>{options.map((option, index) => <button key={index} onClick={() => handleAnswerChange(q.id, index)} style={{ padding: '9px 10px', borderRadius: 'var(--radius-md)', border: Number(userAnswers[q.id]) === index ? '2px solid var(--secondary-color)' : '1px solid var(--border-color)', background: Number(userAnswers[q.id]) === index ? 'rgba(34,197,94,.18)' : 'rgba(255,255,255,.03)', color: 'var(--text-main)', fontWeight: 700, cursor: 'pointer' }}>{option}</button>)}</div>}
      {options.length === 0 && <input type="text" placeholder="Type your answer..." value={userAnswers[q.id] || ''} onChange={event => handleAnswerChange(q.id, event.target.value)} style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--secondary-color)', background: 'rgba(7,10,19,.9)', color: 'var(--text-main)' }} />}
    </div>;
  };

  // Helper to find recommended courses
  const getBasicEnglishCourse = () => {
    return allCourses.find(c => c.title.toLowerCase().includes('spoken') || c.title.toLowerCase().includes('basic')) || {
      _id: 'basic-eng',
      title: 'Spoken & Basic English Foundation Course',
      price: 3490,
      description: 'Build core grammar, vocabulary, and sentence construction before attempting IELTS.'
    };
  };

  const getIeltsRegularCourse = () => {
    return allCourses.find(c => c.title.toLowerCase().includes('regular')) || {
      _id: 'ielts-reg',
      title: 'IELTS Regular Program',
      price: 8490,
      description: 'Exhaustive 3-month preparation covering all 4 modules with 15 full mock exams.'
    };
  };

  const getRecommendedCourse = () => {
    const recommendation = aiReport?.scoreData?.recommendationDetails;
    if (recommendation?.allowNoCourse && !recommendation.courseTitleMatch) return null;
    if (recommendation?.courseTitleMatch) {
      const match = allCourses.find(course => course.title.toLowerCase().includes(recommendation.courseTitleMatch.toLowerCase()));
      if (match) return match;
    }
    if (recommendation?.title) {
      const keywords = recommendation.title.toLowerCase().split(/\s+/).filter(word => word.length > 3 && !['course', 'test'].includes(word));
      const match = allCourses.find(course => keywords.some(keyword => course.title.toLowerCase().includes(keyword)) && course.price > 0 && !course.isTestModule);
      if (match) return match;
    }
    return testKind === 'admission'
      ? allCourses.find(course => course.title.toLowerCase().includes('private university master')) || null
      : getIeltsRegularCourse();
  };

  const resultPercentage = Number(aiReport?.scoreData?.percentage || 0);
  const resultRecommendation = aiReport?.scoreData?.recommendationDetails;
  const resultMessage = aiReport?.testKind === 'admission'
    ? resultPercentage >= 70 ? 'Excellent work. You have demonstrated strong private university readiness.' : 'This is a useful starting point. A focused preparation plan can raise your admission score.'
    : resultPercentage > 80 ? 'You are showing strong IELTS readiness. Keep your momentum going.' : resultPercentage > 50 ? 'You have a solid base. Structured practice can turn this progress into a higher band.' : 'Every strong IELTS result starts with an honest baseline. Your next step is clear.';

  const openEnrollModal = (course) => {
    setSelectedCourseForEnroll(course);
    setShowCheckoutModal(true);
  };

  const youtubeEmbedUrl = getYouTubeEmbedUrl(listeningAudioUrl);

  return (
    <main style={{ minHeight: '90vh', paddingTop: '110px', paddingBottom: '80px' }}>
      <div className="container">

        {/* ==========================================
            TEST RUNNER VIEW (WHEN TAKING TEST)
           ========================================== */}
        {!isSubmitted ? (
          <div>
            {/* Top Bar with Timer & Candidate Info */}
            <div className="glass-panel test-top-bar" style={{
              padding: '16px 20px',
              borderRadius: 'var(--radius-xl)',
              marginBottom: '24px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px',
              border: '1.5px solid var(--border-color)'
            }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--secondary-color)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>
                  Real IELTS Digital Exam Simulation
                </div>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0 }}>{testTitle}</h2>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                  Candidate: <strong>{candidateInfo.name}</strong> ({candidateInfo.email})
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                {/* Timer Display */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: timeLeft < 120 ? 'rgba(239, 68, 68, 0.15)' : 'rgba(34, 197, 94, 0.1)',
                  border: `1px solid ${timeLeft < 120 ? '#EF4444' : 'var(--border-color)'}`,
                  padding: '10px 20px',
                  borderRadius: 'var(--radius-lg)',
                  color: timeLeft < 120 ? '#EF4444' : 'var(--secondary-color)',
                  fontWeight: 800,
                  fontSize: '1.2rem'
                }}>
                  <Clock size={20} />
                  <span>{formatTime(timeLeft)}</span>
                </div>

                <button 
                  onClick={handleSubmitTest} 
                  disabled={isEvaluating}
                  className="btn btn-cta"
                  style={{ padding: '10px 22px', fontSize: '0.9rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                >
                  {isEvaluating ? <Loader2 size={16} className="spin" /> : <Sparkles size={16} />}
                  {isEvaluating ? 'AI Evaluating Test...' : 'Finish & Submit Test'}
                </button>
              </div>
            </div>

            {!isIelts && (
              <div className="glass-panel" style={{ padding: '28px', borderRadius: 'var(--radius-xl)', border: '1.5px solid rgba(245,158,11,.35)', display: 'flex', flexDirection: 'column', gap: '22px' }}>
                <div>
                  <div style={{ color: '#F59E0B', fontWeight: 800, fontSize: '.78rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Private University Admission Assessment</div>
                  <h3 style={{ margin: '8px 0 0', fontSize: '1.4rem' }}>Answer all questions (MCQs & Analytical Writing)</h3>
                </div>

                {activeQuestions.map((question, index) => {
                  const qId = question.id || index;
                  const isWriting = question.questionType === 'writing' || question.section === 'writing';
                  const isFillBlank = question.questionType === 'fill_in_the_blank';
                  const options = question.options || [];

                  if (isWriting) {
                    const studentEssayText = String(userAnswers[qId] || '');
                    const wordCount = studentEssayText.trim() ? studentEssayText.trim().split(/\s+/).length : 0;

                    return (
                      <div key={qId} style={{ padding: '24px', border: '1.5px solid rgba(245,158,11,0.4)', borderRadius: 'var(--radius-lg)', background: 'linear-gradient(145deg, rgba(245,158,11,0.04) 0%, rgba(13,20,38,0.95) 100%)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                          <span style={{ fontSize: '0.82rem', background: 'rgba(245,158,11,0.2)', color: '#F59E0B', padding: '4px 12px', borderRadius: 'var(--radius-full)', fontWeight: 800, border: '1px solid rgba(245,158,11,0.4)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            <PenTool size={13} /> Question {index + 1}: Analytical Writing / Essay Task
                          </span>
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                            AI Graded • Max {question.maxMarks || 10} Marks
                          </span>
                        </div>

                        <div style={{ fontSize: '1rem', fontWeight: 800, lineHeight: 1.6, marginBottom: '14px', color: '#FFFFFF', whiteSpace: 'pre-wrap' }}>
                          {question.question}
                        </div>

                        <textarea
                          rows="7"
                          value={userAnswers[qId] || ''}
                          onChange={e => handleAnswerChange(qId, e.target.value)}
                          placeholder="Type your complete essay or analytical answer here for AI grading..."
                          style={{
                            width: '100%',
                            padding: '14px',
                            borderRadius: 'var(--radius-md)',
                            border: '1.5px solid rgba(245,158,11,0.5)',
                            background: 'rgba(7,10,19,0.9)',
                            color: '#FFFFFF',
                            fontSize: '0.92rem',
                            lineHeight: 1.6,
                            outline: 'none',
                            fontFamily: 'inherit',
                            boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.5)'
                          }}
                        />

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          <span>Live Word Count: <strong style={{ color: wordCount >= 50 ? 'var(--secondary-color)' : '#F59E0B' }}>{wordCount} words</strong></span>
                          <span>Auto-evaluated by AI on submission</span>
                        </div>
                      </div>
                    );
                  }

                  if (isFillBlank || options.length === 0) {
                    return (
                      <div key={qId} style={{ padding: '20px', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', background: 'rgba(7,10,19,0.5)' }}>
                        <div style={{ fontWeight: 800, lineHeight: 1.5, marginBottom: '12px', fontSize: '0.98rem' }}>
                          {index + 1}. {question.question}
                        </div>
                        <input
                          type="text"
                          value={userAnswers[qId] || ''}
                          onChange={e => handleAnswerChange(qId, e.target.value)}
                          placeholder="Type your answer here..."
                          style={{
                            width: '100%',
                            padding: '10px 14px',
                            borderRadius: 'var(--radius-md)',
                            border: '1.5px solid var(--secondary-color)',
                            background: 'rgba(7,10,19,0.9)',
                            color: 'var(--text-main)',
                            fontSize: '0.9rem',
                            outline: 'none'
                          }}
                        />
                      </div>
                    );
                  }

                  return (
                    <div key={qId} style={{ padding: '20px', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', background: 'rgba(7,10,19,0.5)' }}>
                      <div style={{ fontWeight: 800, lineHeight: 1.5, marginBottom: '14px', fontSize: '0.98rem' }}>
                        {index + 1}. {question.question}
                      </div>
                      <div style={{ display: 'grid', gap: '8px' }}>
                        {options.map((option, optionIndex) => (
                          <label 
                            key={optionIndex} 
                            style={{ 
                              display: 'flex', 
                              gap: '12px', 
                              alignItems: 'center', 
                              padding: '10px 14px', 
                              borderRadius: 'var(--radius-md)',
                              background: Number(userAnswers[qId]) === optionIndex ? 'rgba(245,158,11,0.15)' : 'rgba(255,255,255,0.02)',
                              border: Number(userAnswers[qId]) === optionIndex ? '1.5px solid #F59E0B' : '1px solid rgba(255,255,255,0.05)',
                              color: Number(userAnswers[qId]) === optionIndex ? '#FFFFFF' : 'var(--text-muted)', 
                              cursor: 'pointer',
                              fontWeight: Number(userAnswers[qId]) === optionIndex ? 700 : 400,
                              transition: 'all 0.2s'
                            }}
                          >
                            <input 
                              type="radio" 
                              name={`question-${qId}`} 
                              checked={Number(userAnswers[qId]) === optionIndex} 
                              onChange={() => handleAnswerChange(qId, optionIndex)} 
                            />
                            <span>{option}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* IELTS 4-MODULE SECTION TABS STEPPER */}
            {isIelts && (
              <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
                {[
                  { id: 'listening', icon: <Headphones size={16} />, label: 'Part 1: Listening' },
                  { id: 'reading', icon: <BookOpen size={16} />, label: 'Part 2: Reading' },
                  { id: 'writing', icon: <PenTool size={16} />, label: 'Part 3: Writing' },
                  { id: 'speaking', icon: <Mic size={16} />, label: 'Part 4: Speaking (1-Min)' }
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTabSection(tab.id);
                      const targetQ = activeQuestions.find(q => (q.section || '').toLowerCase() === tab.id);
                      if (targetQ) {
                        const targetIdx = activeQuestions.findIndex(q => q.id === targetQ.id);
                        if (targetIdx !== -1) setCurrentQuestionIndex(targetIdx);
                      }
                    }}
                    style={{
                      padding: '10px 20px',
                      borderRadius: 'var(--radius-lg)',
                      border: activeTabSection === tab.id ? '2px solid var(--secondary-color)' : '1px solid var(--border-color)',
                      background: activeTabSection === tab.id ? 'rgba(34,197,94,0.15)' : 'var(--bg-card)',
                      color: activeTabSection === tab.id ? 'var(--secondary-color)' : 'var(--text-main)',
                      fontWeight: 800,
                      fontSize: '0.9rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      transition: 'all var(--transition-fast)'
                    }}
                  >
                    {tab.icon} {tab.label}
                  </button>
                ))}
              </div>
            )}

            {/* PART 1: LISTENING MODULE VIEW (Authentic IELTS Paper Exam Simulation - Dark Glassmorphism) */}
            {isIelts && activeTabSection === 'listening' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {/* Audio Player Container */}
                <div className="glass-panel" style={{ padding: '20px 24px', borderRadius: 'var(--radius-xl)', border: '1.5px solid rgba(34,197,94,0.4)', background: 'linear-gradient(135deg, rgba(34,197,94,0.06) 0%, rgba(13,20,38,0.95) 100%)', boxShadow: '0 10px 30px rgba(0,0,0,0.4)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--secondary-color) 0%, #16a34a 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Headphones size={22} style={{ color: '#000' }} />
                      </div>
                      <div>
                        <h3 style={{ fontSize: '1.15rem', fontWeight: 900, margin: 0, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                          IELTS Cambridge Listening Audio Track
                          <span style={{ fontSize: '0.72rem', background: 'rgba(34,197,94,0.2)', color: 'var(--secondary-color)', padding: '2px 10px', borderRadius: 'var(--radius-full)', border: '1px solid var(--secondary-color)', fontWeight: 800 }}>Section 1</span>
                        </h3>
                        <p style={{ margin: '4px 0 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                          Questions 1–10: Complete the notes below. Write <strong>NO MORE THAN TWO WORDS AND/OR A NUMBER</strong> for each answer.
                        </p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(7,10,19,0.85)', padding: '6px 14px', borderRadius: 'var(--radius-full)', border: '1px solid rgba(255,255,255,0.1)' }}>
                      <Volume2 size={16} style={{ color: 'var(--secondary-color)' }} />
                      <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--secondary-color)' }}>Audio Player Ready</span>
                    </div>
                  </div>

                  <div style={{ background: 'rgba(7,10,19,0.9)', padding: '14px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--secondary-color)' }}>
                    <audio controls src={listeningAudioUrl} style={{ width: '100%', outline: 'none', height: '42px' }}></audio>
                  </div>
                </div>

                {/* Authentic IELTS Note Completion Paper Sheet (Dark Mode) */}
                <div className="glass-panel" style={{
                  background: 'linear-gradient(145deg, rgba(13,20,38,0.95) 0%, rgba(7,10,19,0.98) 100%)',
                  color: 'var(--text-main)',
                  borderRadius: '16px',
                  padding: '36px 44px',
                  boxShadow: '0 20px 45px rgba(0,0,0,0.5)',
                  border: '1.5px solid rgba(255,255,255,0.08)',
                  fontFamily: 'Inter, system-ui, -apple-system, sans-serif'
                }}>
                  {/* Title */}
                  <h2 style={{
                    textAlign: 'center',
                    fontSize: '1.55rem',
                    fontWeight: 900,
                    color: '#ffffff',
                    marginTop: 0,
                    marginBottom: '32px',
                    letterSpacing: '-0.02em',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px'
                  }}>
                    Advice on surfing holidays
                  </h2>

                  {/* Worksheet Content */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '22px', fontSize: '1.02rem', lineHeight: '2.4', color: '#e2e8f0' }}>
                    
                    {/* Jack's advice */}
                    <div>
                      <div style={{ fontSize: '1.12rem', fontWeight: 800, color: '#ffffff', marginBottom: '8px' }}>Jack's advice</div>
                      <div style={{ paddingLeft: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px', marginBottom: '6px' }}>
                          <span style={{ color: 'var(--secondary-color)', fontWeight: 'bold', marginRight: '6px' }}>•</span>
                          <span>Recommends surfing for</span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '24px', height: '24px', borderRadius: '50%', border: '1.5px solid rgba(34,197,94,0.6)', color: 'var(--secondary-color)', background: 'rgba(34,197,94,0.1)', fontSize: '0.8rem', fontWeight: 800, margin: '0 6px' }}>1</span>
                          <input
                            type="text"
                            autoComplete="off"
                            value={userAnswers[1] || ''}
                            onChange={e => handleAnswerChange(1, e.target.value)}
                            style={{ width: '150px', padding: '6px 12px', fontSize: '0.95rem', fontWeight: 700, color: '#ffffff', background: 'rgba(7,10,19,0.9)', border: '1.5px solid rgba(34,197,94,0.5)', borderRadius: '6px', outline: 'none', margin: '0 6px', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.5)' }}
                          />
                          <span>holidays in the summer</span>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px' }}>
                          <span style={{ color: 'var(--secondary-color)', fontWeight: 'bold', marginRight: '6px' }}>•</span>
                          <span>Need to be quite</span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '24px', height: '24px', borderRadius: '50%', border: '1.5px solid rgba(34,197,94,0.6)', color: 'var(--secondary-color)', background: 'rgba(34,197,94,0.1)', fontSize: '0.8rem', fontWeight: 800, margin: '0 6px' }}>2</span>
                          <input
                            type="text"
                            autoComplete="off"
                            value={userAnswers[2] || ''}
                            onChange={e => handleAnswerChange(2, e.target.value)}
                            style={{ width: '150px', padding: '6px 12px', fontSize: '0.95rem', fontWeight: 700, color: '#ffffff', background: 'rgba(7,10,19,0.9)', border: '1.5px solid rgba(34,197,94,0.5)', borderRadius: '6px', outline: 'none', margin: '0 6px', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.5)' }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Irish surfing locations */}
                    <div>
                      <div style={{ fontSize: '1.12rem', fontWeight: 800, color: '#ffffff', marginBottom: '8px' }}>Irish surfing locations</div>
                      <div style={{ paddingLeft: '12px' }}>
                        {/* County Clare */}
                        <div style={{ marginBottom: '14px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, color: '#f8fafc', marginBottom: '6px' }}>
                            <span style={{ color: 'var(--secondary-color)', fontWeight: 'bold' }}>•</span>
                            <span>County Clare</span>
                          </div>
                          <div style={{ paddingLeft: '22px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px', marginBottom: '6px' }}>
                              <span style={{ color: 'rgba(255,255,255,0.4)', marginRight: '6px' }}>•</span>
                              <span>Lahinch has some good quality</span>
                              <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '24px', height: '24px', borderRadius: '50%', border: '1.5px solid rgba(34,197,94,0.6)', color: 'var(--secondary-color)', background: 'rgba(34,197,94,0.1)', fontSize: '0.8rem', fontWeight: 800, margin: '0 6px' }}>3</span>
                              <input
                                type="text"
                                autoComplete="off"
                                value={userAnswers[3] || ''}
                                onChange={e => handleAnswerChange(3, e.target.value)}
                                style={{ width: '150px', padding: '6px 12px', fontSize: '0.95rem', fontWeight: 700, color: '#ffffff', background: 'rgba(7,10,19,0.9)', border: '1.5px solid rgba(34,197,94,0.5)', borderRadius: '6px', outline: 'none', margin: '0 6px', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.5)' }}
                              />
                              <span>and surf schools</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span style={{ color: 'rgba(255,255,255,0.4)', marginRight: '6px' }}>•</span>
                              <span style={{ color: 'var(--text-muted)' }}>There are famous cliffs nearby</span>
                            </div>
                          </div>
                        </div>

                        {/* County Mayo */}
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, color: '#f8fafc', marginBottom: '6px' }}>
                            <span style={{ color: 'var(--secondary-color)', fontWeight: 'bold' }}>•</span>
                            <span>County Mayo</span>
                          </div>
                          <div style={{ paddingLeft: '22px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px', marginBottom: '6px' }}>
                              <span style={{ color: 'rgba(255,255,255,0.4)', marginRight: '6px' }}>•</span>
                              <span>Good surf school at</span>
                              <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '24px', height: '24px', borderRadius: '50%', border: '1.5px solid rgba(34,197,94,0.6)', color: 'var(--secondary-color)', background: 'rgba(34,197,94,0.1)', fontSize: '0.8rem', fontWeight: 800, margin: '0 6px' }}>4</span>
                              <input
                                type="text"
                                autoComplete="off"
                                value={userAnswers[4] || ''}
                                onChange={e => handleAnswerChange(4, e.target.value)}
                                style={{ width: '150px', padding: '6px 12px', fontSize: '0.95rem', fontWeight: 700, color: '#ffffff', background: 'rgba(7,10,19,0.9)', border: '1.5px solid rgba(34,197,94,0.5)', borderRadius: '6px', outline: 'none', margin: '0 6px', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.5)' }}
                              />
                              <span>beach</span>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px', marginBottom: '6px' }}>
                              <span style={{ color: 'rgba(255,255,255,0.4)', marginRight: '6px' }}>•</span>
                              <span>Surf camp lasts for one</span>
                              <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '24px', height: '24px', borderRadius: '50%', border: '1.5px solid rgba(34,197,94,0.6)', color: 'var(--secondary-color)', background: 'rgba(34,197,94,0.1)', fontSize: '0.8rem', fontWeight: 800, margin: '0 6px' }}>5</span>
                              <input
                                type="text"
                                autoComplete="off"
                                value={userAnswers[5] || ''}
                                onChange={e => handleAnswerChange(5, e.target.value)}
                                style={{ width: '150px', padding: '6px 12px', fontSize: '0.95rem', fontWeight: 700, color: '#ffffff', background: 'rgba(7,10,19,0.9)', border: '1.5px solid rgba(34,197,94,0.5)', borderRadius: '6px', outline: 'none', margin: '0 6px', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.5)' }}
                              />
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px' }}>
                              <span style={{ color: 'rgba(255,255,255,0.4)', marginRight: '6px' }}>•</span>
                              <span>Can also explore the local</span>
                              <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '24px', height: '24px', borderRadius: '50%', border: '1.5px solid rgba(34,197,94,0.6)', color: 'var(--secondary-color)', background: 'rgba(34,197,94,0.1)', fontSize: '0.8rem', fontWeight: 800, margin: '0 6px' }}>6</span>
                              <input
                                type="text"
                                autoComplete="off"
                                value={userAnswers[6] || ''}
                                onChange={e => handleAnswerChange(6, e.target.value)}
                                style={{ width: '150px', padding: '6px 12px', fontSize: '0.95rem', fontWeight: 700, color: '#ffffff', background: 'rgba(7,10,19,0.9)', border: '1.5px solid rgba(34,197,94,0.5)', borderRadius: '6px', outline: 'none', margin: '0 6px', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.5)' }}
                              />
                              <span>by kayak</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Weather */}
                    <div>
                      <div style={{ fontSize: '1.12rem', fontWeight: 800, color: '#ffffff', marginBottom: '8px' }}>Weather</div>
                      <div style={{ paddingLeft: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px', marginBottom: '6px' }}>
                          <span style={{ color: 'var(--secondary-color)', fontWeight: 'bold', marginRight: '6px' }}>•</span>
                          <span>Best month to go:</span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '24px', height: '24px', borderRadius: '50%', border: '1.5px solid rgba(34,197,94,0.6)', color: 'var(--secondary-color)', background: 'rgba(34,197,94,0.1)', fontSize: '0.8rem', fontWeight: 800, margin: '0 6px' }}>7</span>
                          <input
                            type="text"
                            autoComplete="off"
                            value={userAnswers[7] || ''}
                            onChange={e => handleAnswerChange(7, e.target.value)}
                            style={{ width: '150px', padding: '6px 12px', fontSize: '0.95rem', fontWeight: 700, color: '#ffffff', background: 'rgba(7,10,19,0.9)', border: '1.5px solid rgba(34,197,94,0.5)', borderRadius: '6px', outline: 'none', margin: '0 6px', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.5)' }}
                          />
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px' }}>
                          <span style={{ color: 'var(--secondary-color)', fontWeight: 'bold', marginRight: '6px' }}>•</span>
                          <span>Average temperature in summer: approx.</span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '24px', height: '24px', borderRadius: '50%', border: '1.5px solid rgba(34,197,94,0.6)', color: 'var(--secondary-color)', background: 'rgba(34,197,94,0.1)', fontSize: '0.8rem', fontWeight: 800, margin: '0 6px' }}>8</span>
                          <input
                            type="text"
                            autoComplete="off"
                            value={userAnswers[8] || ''}
                            onChange={e => handleAnswerChange(8, e.target.value)}
                            style={{ width: '150px', padding: '6px 12px', fontSize: '0.95rem', fontWeight: 700, color: '#ffffff', background: 'rgba(7,10,19,0.9)', border: '1.5px solid rgba(34,197,94,0.5)', borderRadius: '6px', outline: 'none', margin: '0 6px', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.5)' }}
                          />
                          <span>degrees</span>
                        </div>
                      </div>
                    </div>

                    {/* Costs */}
                    <div>
                      <div style={{ fontSize: '1.12rem', fontWeight: 800, color: '#ffffff', marginBottom: '8px' }}>Costs</div>
                      <div style={{ paddingLeft: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, color: '#f8fafc', marginBottom: '6px' }}>
                          <span style={{ color: 'var(--secondary-color)', fontWeight: 'bold' }}>•</span>
                          <span>Equipment</span>
                        </div>
                        <div style={{ paddingLeft: '22px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px', marginBottom: '6px' }}>
                            <span style={{ color: 'rgba(255,255,255,0.4)', marginRight: '6px' }}>•</span>
                            <span>Wetsuit and surfboard:</span>
                            <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '24px', height: '24px', borderRadius: '50%', border: '1.5px solid rgba(34,197,94,0.6)', color: 'var(--secondary-color)', background: 'rgba(34,197,94,0.1)', fontSize: '0.8rem', fontWeight: 800, margin: '0 6px' }}>9</span>
                            <input
                              type="text"
                              autoComplete="off"
                              value={userAnswers[9] || ''}
                              onChange={e => handleAnswerChange(9, e.target.value)}
                              style={{ width: '150px', padding: '6px 12px', fontSize: '0.95rem', fontWeight: 700, color: '#ffffff', background: 'rgba(7,10,19,0.9)', border: '1.5px solid rgba(34,197,94,0.5)', borderRadius: '6px', outline: 'none', margin: '0 6px', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.5)' }}
                            />
                            <span>euros per day</span>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px' }}>
                            <span style={{ color: 'rgba(255,255,255,0.4)', marginRight: '6px' }}>•</span>
                            <span>Also advisable to hire</span>
                            <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '24px', height: '24px', borderRadius: '50%', border: '1.5px solid rgba(34,197,94,0.6)', color: 'var(--secondary-color)', background: 'rgba(34,197,94,0.1)', fontSize: '0.8rem', fontWeight: 800, margin: '0 6px' }}>10</span>
                            <input
                              type="text"
                              autoComplete="off"
                              value={userAnswers[10] || ''}
                              onChange={e => handleAnswerChange(10, e.target.value)}
                              style={{ width: '150px', padding: '6px 12px', fontSize: '0.95rem', fontWeight: 700, color: '#ffffff', background: 'rgba(7,10,19,0.9)', border: '1.5px solid rgba(34,197,94,0.5)', borderRadius: '6px', outline: 'none', margin: '0 6px', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.5)' }}
                            />
                            <span>for warmth</span>
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* Navigation Stepper Next */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '36px', paddingTop: '20px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                    <button
                      onClick={() => setActiveTabSection('reading')}
                      className="btn btn-primary"
                      style={{ padding: '12px 28px', fontSize: '0.95rem', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                    >
                      Go to Part 2: Reading <ArrowRight size={17} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* PART 2: READING MODULE VIEW (Split Screen: Passage on Left, All 13 Questions on Right) */}
            {isIelts && activeTabSection === 'reading' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '24px', alignItems: 'start' }}>
                {/* LEFT PANEL: READING PASSAGE */}
                <div className="glass-panel" style={{ padding: '28px', borderRadius: 'var(--radius-xl)', border: '1.5px solid rgba(59,130,246,0.35)', background: 'rgba(59,130,246,0.02)', position: 'sticky', top: '90px', maxHeight: 'calc(100vh - 120px)', overflowY: 'auto' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '16px', position: 'sticky', top: 0, background: 'var(--bg-card)', padding: '6px 0', zIndex: 5, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <BookOpen style={{ color: '#60a5fa' }} />
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 900, margin: 0, color: '#60a5fa' }}>{readingTitle}</h3>
                    </div>
                    <button type="button" onMouseDown={event => event.preventDefault()} onClick={highlightSelection} className="btn btn-secondary" style={{ padding: '7px 10px', fontSize: '.75rem', whiteSpace: 'nowrap' }} title="Select text, then click Highlight">Highlight</button>
                  </div>
                  <div onMouseUp={highlightSelection} style={{ whiteSpace: 'pre-wrap', color: 'var(--text-main)', fontSize: '0.94rem', lineHeight: 1.8, background: 'rgba(7,10,19,0.75)', padding: '24px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.06)' }}>
                    {highlightedPassageText && readingPassage.includes(highlightedPassageText) ? readingPassage.split(highlightedPassageText).map((part, index, parts) => <React.Fragment key={index}>{part}{index < parts.length - 1 && <mark style={{ background: 'rgba(250,204,21,.75)', color: '#111827', padding: '1px 3px', borderRadius: 3 }}>{highlightedPassageText}</mark>}</React.Fragment>) : readingPassage}
                  </div>
                </div>

                {/* RIGHT PANEL: ALL 13 READING QUESTIONS */}
                <div className="glass-panel" style={{ padding: '28px', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-color)', background: 'rgba(13, 20, 38, 0.85)', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 900, color: '#60a5fa', marginBottom: '8px' }}>
                      Questions 1–7 (True / False / Not Given)
                    </h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                      Do the following statements agree with the information given in Reading Passage 1?
                    </p>

                    {readingQuestions.filter(q => String(q.questionType || '').toLowerCase() === 'true_false').map((q) => (
                      <div key={q.id} style={{ marginBottom: '20px', padding: '16px', borderRadius: 'var(--radius-md)', background: 'rgba(7,10,19,0.6)', border: '1px solid rgba(255,255,255,0.06)' }}>
                        <div style={{ fontSize: '0.93rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '12px', lineHeight: 1.5 }}>
                          {q.question}
                        </div>
                        <div style={{ display: 'flex', gap: '10px' }}>
                          {['True', 'False', 'Not Given'].map((opt, optIdx) => {
                            const isSelected = Number(userAnswers[q.id]) === optIdx;
                            return (
                              <button
                                key={optIdx}
                                onClick={() => handleAnswerChange(q.id, optIdx)}
                                style={{
                                  flex: 1,
                                  padding: '8px 10px',
                                  borderRadius: 'var(--radius-md)',
                                  border: isSelected ? '2px solid var(--secondary-color)' : '1px solid var(--border-color)',
                                  background: isSelected ? 'rgba(34, 197, 94, 0.2)' : 'rgba(255, 255, 255, 0.03)',
                                  color: isSelected ? 'var(--secondary-color)' : 'var(--text-main)',
                                  fontWeight: 800,
                                  fontSize: '0.85rem',
                                  cursor: 'pointer'
                                }}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '20px' }}>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 900, color: '#60a5fa', marginBottom: '8px' }}>
                      Questions 8–13 (Complete the notes below)
                    </h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                      Choose ONE WORD ONLY from the passage for each answer.
                    </p>

                    {readingQuestions.filter(q => !['true_false'].includes(String(q.questionType || '').toLowerCase())).map(renderReadingQuestion)}
                    {readingQuestions.length === 0 && <p style={{ color: 'var(--text-muted)' }}>No reading questions are configured for this assessment yet.</p>}
                    {false && activeQuestions.filter(q => q.section === 'reading' && q.questionType === 'fill_in_the_blank').map((q) => (
                      <div key={q.id} style={{ marginBottom: '16px', padding: '14px', borderRadius: 'var(--radius-md)', background: 'rgba(7,10,19,0.6)', border: '1px solid rgba(255,255,255,0.06)' }}>
                        <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '8px', lineHeight: 1.5 }}>
                          {q.question}
                        </label>
                        <input 
                          type="text"
                          placeholder="Type single word answer..."
                          value={userAnswers[q.id] || ''}
                          onChange={e => handleAnswerChange(q.id, e.target.value)}
                          style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--secondary-color)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)', fontWeight: 700, fontSize: '0.92rem' }}
                        />
                      </div>
                    ))}
                  </div>

                  {/* Stepper Next Button */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
                    <button
                      onClick={() => setActiveTabSection('writing')}
                      className="btn btn-primary"
                      style={{ padding: '12px 28px', fontSize: '0.95rem', fontWeight: 800 }}
                    >
                      Go to Part 3: Writing →
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* PART 3: WRITING MODULE VIEW */}
            {isIelts && activeTabSection === 'writing' && (
              <div className="glass-panel" style={{ padding: '32px', borderRadius: 'var(--radius-xl)', border: '1.5px solid rgba(245,158,11,0.35)', background: 'rgba(245,158,11,0.02)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                  <PenTool style={{ color: '#F59E0B' }} size={24} />
                  <h3 style={{ fontSize: '1.35rem', fontWeight: 900, margin: 0, color: '#F59E0B' }}>
                    IELTS Writing Task 2 Essay
                  </h3>
                </div>

                <div style={{ background: 'rgba(7,10,19,0.85)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1.5px solid rgba(245,158,11,0.4)', marginBottom: '24px' }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#F59E0B', textTransform: 'uppercase', marginBottom: '8px' }}>
                    You should spend about 40 minutes on this task. Write about the following topic:
                  </div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', lineHeight: 1.65 }}>
                    In some countries, more and more people are becoming interested in finding out about the history of the house or building they live in.<br/><br/>
                    • What are the reasons for this?<br/>
                    • How can people research this?
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '14px', fontStyle: 'italic' }}>
                    Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 800, color: '#F59E0B', marginBottom: '8px' }}>
                    Type your essay response below (AI will evaluate Task Achievement, Coherence, Vocabulary &amp; Grammar):
                  </label>
                  <textarea
                    rows="12"
                    placeholder="Type your complete essay response here..."
                    value={userAnswers[24] || ''}
                    onChange={e => handleAnswerChange(24, e.target.value)}
                    style={{ width: '100%', padding: '18px', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--border-color)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)', fontSize: '0.98rem', lineHeight: 1.65 }}
                  ></textarea>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '8px', textAlign: 'right', fontWeight: 700 }}>
                    Word Count: {(userAnswers[24] || '').trim().split(/\s+/).filter(Boolean).length} words
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '20px', marginTop: '24px' }}>
                  <button
                    onClick={() => setActiveTabSection('speaking')}
                    className="btn btn-primary"
                    style={{ padding: '12px 28px', fontSize: '0.95rem', fontWeight: 800 }}
                  >
                    Go to Part 4: Speaking →
                  </button>
                </div>
              </div>
            )}

            {/* PART 4: SPEAKING MODULE VIEW */}
            {isIelts && activeTabSection === 'speaking' && (
              <div className="glass-panel" style={{ padding: '32px', borderRadius: 'var(--radius-xl)', border: '1.5px solid rgba(245,158,11,0.4)', background: 'rgba(245,158,11,0.03)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                  <Mic style={{ color: '#F59E0B' }} size={24} />
                  <h3 style={{ fontSize: '1.35rem', fontWeight: 900, margin: 0, color: '#F59E0B' }}>
                    IELTS Speaking Part 2 Cue Card Task (1-Minute Speech)
                  </h3>
                </div>

                <div style={{ background: 'rgba(7,10,19,0.85)', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(255,255,255,0.08)', marginBottom: '24px' }}>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--secondary-color)', marginBottom: '12px' }}>
                    A tourist attraction you enjoyed visiting
                  </h4>
                  <div style={{ fontSize: '0.95rem', color: 'var(--text-main)', lineHeight: 1.7 }}>
                    Describe a tourist attraction you enjoyed visiting.<br/><br/>
                    You should say:<br/>
                    • what this tourist attraction is<br/>
                    • when and why you visited it<br/>
                    • what you did there<br/>
                    • and explain why you enjoyed visiting this tourist attraction.
                  </div>
                </div>

                {/* Recorder Control Buttons & Audio Preview */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap', marginBottom: '20px' }}>
                  {!isRecording ? (
                    <button
                      onClick={handleStartSpeakingRecording}
                      className="btn btn-primary"
                      style={{ padding: '12px 24px', fontWeight: 800, fontSize: '0.95rem', background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)', border: 'none', color: '#000000', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                    >
                      <Mic size={18} /> 🎤 Start 1-Min Speaking Test
                    </button>
                  ) : (
                    <button
                      onClick={handleStopSpeakingRecording}
                      className="btn btn-secondary"
                      style={{ padding: '12px 24px', fontWeight: 800, fontSize: '0.95rem', background: 'rgba(239, 68, 68, 0.2)', border: '1.5px solid #EF4444', color: '#EF4444', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                    >
                      <Square size={16} /> ⏹️ Stop Recording ({speakingTimeLeft}s left)
                    </button>
                  )}

                  {isRecording && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#EF4444', fontWeight: 800, fontSize: '1rem' }}>
                      <span className="spin" style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', background: '#EF4444' }}></span>
                      <span>Recording Live... 00:{speakingTimeLeft < 10 ? `0${speakingTimeLeft}` : speakingTimeLeft}</span>
                    </div>
                  )}
                </div>

                {recordedAudioUrl && (
                  <div style={{ marginBottom: '20px', background: 'rgba(7,10,19,0.9)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--secondary-color)' }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--secondary-color)', marginBottom: '8px' }}>
                      Recorded Audio Speech Preview:
                    </div>
                    <audio controls src={recordedAudioUrl} style={{ width: '100%', outline: 'none' }}></audio>
                  </div>
                )}

                <div style={{ marginBottom: '24px' }}>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px', color: 'var(--text-muted)' }}>
                    Transcribed Speech Text (AI will grade this response):
                  </label>
                  <textarea
                    rows="4"
                    placeholder="Your spoken words will automatically appear here as you talk into your microphone..."
                    value={userAnswers[25] || speechTranscript}
                    onChange={e => handleAnswerChange(25, e.target.value)}
                    style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.85)', color: 'var(--text-main)', fontSize: '0.92rem', lineHeight: 1.5 }}
                  ></textarea>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
                  <button
                    onClick={handleSubmitTest}
                    disabled={isEvaluating}
                    className="btn btn-cta"
                    style={{ padding: '12px 32px', fontSize: '1rem', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: '10px' }}
                  >
                    {isEvaluating ? <Loader2 size={18} className="spin" /> : <Sparkles size={18} />}
                    {isEvaluating ? 'AI Evaluating Test...' : 'Finish & Submit Exam Now'}
                  </button>
                </div>
              </div>
            )}

          </div>
        ) : isRateLimited ? (

          /* ==========================================
              RATE LIMIT VIEW
             ========================================== */
          <div style={{ maxWidth: '780px', margin: '0 auto' }}>
            <div className="glass-panel" style={{ padding: '48px 40px', borderRadius: 'var(--radius-xl)', textAlign: 'center', border: '1.5px solid #EF4444' }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 18px',
                borderRadius: 'var(--radius-full)',
                background: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid #EF4444',
                color: '#EF4444',
                fontSize: '0.85rem',
                fontWeight: 800,
                marginBottom: '24px'
              }}>
                <AlertTriangle size={18} /> FREE AI EVALUATION LIMIT REACHED (1/1 Attempt)
              </div>

              <h1 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '16px', color: 'var(--text-main)' }}>
                1 Free Evaluation Allowed Per Device / IP
              </h1>

              <p style={{ color: 'var(--text-muted)', fontSize: '0.98rem', lineHeight: 1.6, marginBottom: '32px', maxWidth: '620px', margin: '0 auto 32px' }}>
                {rateLimitMessage || 'You have already used your 1 free AI diagnostic test attempt on this device or network IP address.'}
              </p>

              <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button 
                  onClick={() => openEnrollModal(getIeltsRegularCourse())} 
                  className="btn btn-cta" 
                  style={{ padding: '12px 28px', fontWeight: 800 }}
                >
                  View Preparation Programs &amp; Enroll →
                </button>

                <Link to="/free-modules" className="btn btn-secondary" style={{ textDecoration: 'none' }}>
                  Back to Free Modules Overview
                </Link>
              </div>
            </div>
          </div>
        ) : (

          /* ==========================================
              AI FULL 4-MODULE SCORE & REPORT VIEW
             ========================================== */
          <div style={{ maxWidth: '920px', margin: '0 auto' }}>
            <div className="glass-panel" style={{ padding: '48px 40px', borderRadius: 'var(--radius-xl)', textAlign: 'center', border: `1.5px solid ${aiReport?.testKind === 'admission' ? 'rgba(245,158,11,.55)' : 'rgba(34,197,94,.55)'}`, background: 'linear-gradient(145deg, rgba(13,20,38,.98), rgba(7,10,19,.9))', boxShadow: '0 24px 70px rgba(0,0,0,.28)' }}>

              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 18px',
                borderRadius: 'var(--radius-full)',
                background: 'rgba(34, 197, 94, 0.15)',
                border: '1px solid var(--secondary-color)',
                color: 'var(--secondary-color)',
                fontSize: '0.85rem',
                fontWeight: 800,
                marginBottom: '24px'
              }}>
                <Sparkles size={18} /> {aiReport?.testKind === 'admission' ? 'PRIVATE UNIVERSITY EVALUATION COMPLETE' : 'IELTS 4-MODULE DIAGNOSTIC EVALUATION COMPLETE'}
              </div>

              {/* Overall Estimated Band Display */}
              <h1 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: '8px' }}>
                {aiReport?.testKind === 'admission' ? 'Admission Diagnostic Score' : 'Overall IELTS Proficiency'}: <span style={{ color: 'var(--secondary-color)' }}>{aiReport?.testKind === 'admission' ? `${aiReport?.scoreData?.percentage || 0}%` : (aiReport?.scoreData?.overallIeltsBand || 'Band 6.5')}</span>
              </h1>
              
              <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', marginBottom: '12px' }}>
                Performance Readiness Level: <strong>{aiReport?.scoreData?.performanceTier || 'Intermediate'}</strong>
              </p>

              <p style={{ maxWidth: 650, margin: '0 auto 24px', color: 'var(--text-light)', lineHeight: 1.65, fontSize: '1rem' }}>{resultMessage}</p>

              <div style={{ maxWidth: 620, margin: '0 auto 30px', textAlign: 'left' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 8 }}><span>Assessment progress</span><span>{resultPercentage}%</span></div>
                <div style={{ height: 12, borderRadius: 999, background: 'rgba(255,255,255,.08)', overflow: 'hidden', border: '1px solid rgba(255,255,255,.1)' }}><div style={{ width: `${Math.min(100, resultPercentage)}%`, height: '100%', borderRadius: 999, background: aiReport?.testKind === 'admission' ? 'linear-gradient(90deg, #f59e0b, #facc15)' : 'linear-gradient(90deg, #22c55e, #86efac)', transition: 'width 900ms ease' }} /></div>
              </div>

              <div style={{ maxWidth: 720, margin: '0 auto 36px', padding: '22px 24px', textAlign: 'left', borderRadius: 'var(--radius-lg)', border: `1px solid ${resultRecommendation?.allowNoCourse ? 'rgba(34,197,94,.35)' : 'rgba(96,165,250,.35)'}`, background: resultRecommendation?.allowNoCourse ? 'rgba(34,197,94,.08)' : 'rgba(59,130,246,.08)' }}>
                <div style={{ color: resultRecommendation?.allowNoCourse ? 'var(--secondary-color)' : '#93c5fd', fontSize: '.76rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 8 }}>Your next best step</div>
                <h3 style={{ margin: '0 0 7px', fontSize: '1.25rem' }}>{resultRecommendation?.title || aiReport?.scoreData?.recommendation}</h3>
                <p style={{ margin: 0, color: 'var(--text-muted)', lineHeight: 1.55 }}>{resultRecommendation?.details || 'Use this result to choose the preparation path that matches your current level.'}</p>
              </div>

              {/* 4-MODULE BAND SCORE GRID */}
              {aiReport?.testKind !== 'admission' && aiReport?.moduleBands && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '40px' }}>
                  <div style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.3)', padding: '20px', borderRadius: 'var(--radius-lg)' }}>
                    <Headphones size={28} style={{ color: 'var(--secondary-color)', marginBottom: '8px' }} />
                    <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-light)' }}>Listening Module</div>
                    <div style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--secondary-color)', marginTop: '4px' }}>
                      {aiReport.moduleBands.listening}
                    </div>
                  </div>

                  <div style={{ background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.3)', padding: '20px', borderRadius: 'var(--radius-lg)' }}>
                    <BookOpen size={28} style={{ color: '#60a5fa', marginBottom: '8px' }} />
                    <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-light)' }}>Reading Module</div>
                    <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#60a5fa', marginTop: '4px' }}>
                      {aiReport.moduleBands.reading}
                    </div>
                  </div>

                  <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.3)', padding: '20px', borderRadius: 'var(--radius-lg)' }}>
                    <PenTool size={28} style={{ color: '#F59E0B', marginBottom: '8px' }} />
                    <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-light)' }}>Writing Module</div>
                    <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#F59E0B', marginTop: '4px' }}>
                      {aiReport.moduleBands.writing}
                    </div>
                  </div>

                  <div style={{ background: 'rgba(168,85,247,0.08)', border: '1px solid rgba(168,85,247,0.3)', padding: '20px', borderRadius: 'var(--radius-lg)' }}>
                    <Mic size={28} style={{ color: '#c084fc', marginBottom: '8px' }} />
                    <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-light)' }}>Speaking Module</div>
                    <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#c084fc', marginTop: '4px' }}>
                      {aiReport.moduleBands.speaking}
                    </div>
                  </div>
                </div>
              )}

              {/* SPEAKING EVALUATION SECTION */}
              {aiReport?.speakingEvaluations && aiReport.speakingEvaluations.length > 0 && (
                <div style={{ textAlign: 'left', marginBottom: '40px' }}>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: 900, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: '#c084fc' }}>
                    <Mic /> 🗣️ AI Speaking &amp; Fluency Examiner Report
                  </h3>

                  {aiReport.speakingEvaluations.map((se, sIdx) => (
                    <div key={sIdx} style={{ background: 'rgba(168, 85, 247, 0.05)', border: '1.5px solid rgba(168, 85, 247, 0.3)', borderRadius: 'var(--radius-lg)', padding: '24px', marginBottom: '16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '10px' }}>
                        <span style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-main)' }}>Cue Card Task #{sIdx + 1}</span>
                        <span style={{ background: 'rgba(168, 85, 247, 0.2)', color: '#c084fc', padding: '4px 12px', borderRadius: 'var(--radius-full)', fontSize: '0.85rem', fontWeight: 800 }}>
                          Speaking Score: {se.marksEarned} / {se.maxMarks} ({se.bandEstimate})
                        </span>
                      </div>

                      <div style={{ background: 'rgba(7,10,19,0.8)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.06)', marginBottom: '14px', fontSize: '0.9rem', fontStyle: 'italic', color: 'var(--text-light)', lineHeight: 1.6 }}>
                        <strong>Candidate Transcribed Speech:</strong><br />
                        "{se.studentAnswer || 'No speech recorded'}"
                      </div>

                      <div style={{ fontSize: '0.9rem', color: 'var(--text-main)', lineHeight: 1.6, marginBottom: '12px' }}>
                        <strong>🗣️ AI Speaking Examiner Feedback:</strong> {se.feedback}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '12px' }}>
                        <div style={{ background: 'rgba(34, 197, 94, 0.08)', padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(34, 197, 94, 0.2)' }}>
                          <strong style={{ color: 'var(--secondary-color)', fontSize: '0.82rem', display: 'block', marginBottom: '4px' }}>✅ Key Speaking Strengths:</strong>
                          <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                            {(se.strengths || []).map((s, idx) => <li key={idx}>{s}</li>)}
                          </ul>
                        </div>
                        <div style={{ background: 'rgba(239, 68, 68, 0.08)', padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                          <strong style={{ color: '#EF4444', fontSize: '0.82rem', display: 'block', marginBottom: '4px' }}>🎯 Fluency &amp; Vocabulary Improvements:</strong>
                          <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                            {(se.improvements || []).map((imp, idx) => <li key={idx}>{imp}</li>)}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* WRITING EVALUATION SECTION */}
              {aiReport?.writingEvaluations && aiReport.writingEvaluations.length > 0 && (
                <div style={{ textAlign: 'left', marginBottom: '40px' }}>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: 900, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: '#F59E0B' }}>
                    <FileText /> ✍️ AI Task 2 Writing &amp; Essay Assessment
                  </h3>

                  {aiReport.writingEvaluations.map((we, wIdx) => (
                    <div key={wIdx} style={{ background: 'rgba(245, 158, 11, 0.05)', border: '1.5px solid rgba(245, 158, 11, 0.3)', borderRadius: 'var(--radius-lg)', padding: '24px', marginBottom: '16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '10px' }}>
                        <span style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-main)' }}>Task Prompt #{wIdx + 1}</span>
                        <span style={{ background: 'rgba(245, 158, 11, 0.2)', color: '#F59E0B', padding: '4px 12px', borderRadius: 'var(--radius-full)', fontSize: '0.85rem', fontWeight: 800 }}>
                          Writing Score: {we.marksEarned} / {we.maxMarks} ({we.bandEstimate})
                        </span>
                      </div>

                      <div style={{ background: 'rgba(7,10,19,0.8)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.06)', marginBottom: '14px', fontSize: '0.9rem', fontStyle: 'italic', color: 'var(--text-light)', lineHeight: 1.6 }}>
                        <strong>Candidate Essay Submission:</strong><br />
                        "{we.studentAnswer}"
                      </div>

                      <div style={{ fontSize: '0.9rem', color: 'var(--text-main)', lineHeight: 1.6, marginBottom: '12px' }}>
                        <strong>💡 AI Writing Examiner Feedback:</strong> {we.feedback}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {aiReport?.questionResults?.length > 0 && (
                <div style={{ textAlign: 'left', marginBottom: '36px' }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 900, marginBottom: '14px', color: 'var(--secondary-color)' }}>Answer review</h3>
                  <div style={{ display: 'grid', gap: '10px' }}>
                    {aiReport.questionResults.map((result, index) => <div key={result.questionId || index} style={{ padding: '14px 16px', borderRadius: 'var(--radius-md)', border: `1px solid ${result.isCorrect ? 'rgba(34,197,94,.35)' : 'rgba(239,68,68,.35)'}`, background: result.isCorrect ? 'rgba(34,197,94,.06)' : 'rgba(239,68,68,.06)' }}><div style={{ fontWeight: 800, lineHeight: 1.5 }}>{index + 1}. {result.question}</div><div style={{ marginTop: '8px', display: 'grid', gap: '4px', color: 'var(--text-muted)', fontSize: '.88rem' }}><span>Your answer: <strong style={{ color: result.isCorrect ? 'var(--secondary-color)' : '#ef4444' }}>{result.studentAnswer}</strong></span><span>Correct answer: <strong style={{ color: 'var(--secondary-color)' }}>{result.correctAnswer}</strong></span><span>{result.explanation}</span></div></div>)}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
                {getRecommendedCourse() && <button 
                  onClick={() => navigate(`/courses/${getRecommendedCourse()._id}`)}
                  className="btn btn-cta" 
                  style={{ padding: '12px 28px', fontWeight: 800 }}
                >
                  Take Recommended Course <ArrowRight size={17} />
                </button>}
              </div>

            </div>
          </div>
        )}

      </div>

      {/* CHECKOUT MODAL IF USER SELECTS RECOMMENDED COURSE */}
      {showCheckoutModal && selectedCourseForEnroll && (
        <CheckoutModal 
          course={selectedCourseForEnroll} 
          onClose={() => setShowCheckoutModal(false)} 
        />
      )}
    </main>
  );
};

export default TakeTest;
