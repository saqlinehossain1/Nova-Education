import React, { useState, useEffect, useContext } from 'react';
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
  RefreshCw, 
  GraduationCap, 
  BookOpen, 
  Sparkles,
  Award,
  ChevronRight,
  UserCheck,
  FileText,
  Loader2
} from 'lucide-react';

const ieltsQuestions = [
  {
    id: 1,
    questionType: "mcq",
    section: "Grammar & Structure",
    question: "Select the correct form: 'Neither the instructor nor the students _____ able to access the exam portal yesterday.'",
    options: ["A) was", "B) were", "C) have been", "D) are"],
    correctIndex: 1,
    explanation: "When using 'neither... nor...', the verb agrees with the subject closest to it ('the students' -> 'were').",
    maxMarks: 1
  },
  {
    id: 2,
    questionType: "true_false",
    section: "Reading Logic",
    question: "Statement: In IELTS Reading, if a passage implies an idea without explicitly confirming it, the correct answer is 'False'.",
    options: ["True", "False", "Not Given"],
    correctIndex: 1,
    explanation: "If the information is not explicitly confirmed or contradicted, the answer is 'Not Given'.",
    maxMarks: 1
  },
  {
    id: 3,
    questionType: "fill_in_the_blank",
    section: "Academic Vocabulary",
    question: "Fill in the exact vocabulary word: 'The researcher presented empirical data to _____ her hypothesis.'",
    correctAnswerText: "substantiate",
    explanation: "'Substantiate' means to provide evidence to support or prove the truth of a claim.",
    maxMarks: 1
  },
  {
    id: 4,
    questionType: "mcq",
    section: "Tense Accuracy",
    question: "Choose the correct option: 'By the time the IELTS exam starts next month, Sarah _____ her preparation for six months.'",
    options: ["A) will complete", "B) will have completed", "C) completed", "D) completes"],
    correctIndex: 1,
    explanation: "Future Perfect tense ('will have completed') expresses an action completed before a specified future time.",
    maxMarks: 1
  },
  {
    id: 5,
    questionType: "writing",
    section: "Broad Writing Task 2",
    question: "IELTS Task 2 Essay Prompt: 'Some people believe that online learning is more effective than traditional classroom education, while others disagree. Discuss both views and give your opinion.' (Write at least 100 words)",
    correctAnswerText: "Model Outline: Paraphrase prompt, present online flexibility vs classroom interaction, state clear personal stance, and conclude.",
    explanation: "Graded by AI on Task Achievement, Coherence & Cohesion, Lexical Resource, and Grammatical Accuracy.",
    maxMarks: 10
  }
];

const universityMockQuestions = [
  {
    id: 1,
    questionType: "mcq",
    section: "Mathematics - Algebra",
    question: "If 4x - 5 = 19, what is the value of 2x + 3?",
    options: ["A) 15", "B) 12", "C) 17", "D) 19"],
    correctIndex: 0,
    explanation: "4x = 24 => x = 6. Substituting x = 6 into 2(6) + 3 gives 15.",
    maxMarks: 1
  },
  {
    id: 2,
    questionType: "fill_in_the_blank",
    section: "Vocabulary",
    question: "Select the antonym of 'PRAGMATIC' in academic English: _____.",
    correctAnswerText: "theoretical",
    explanation: "'Pragmatic' means practical and realistic, so its direct antonym is 'theoretical'.",
    maxMarks: 1
  },
  {
    id: 3,
    questionType: "mcq",
    section: "Analytical Reasoning",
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
    questionType: "writing",
    section: "Broad Analytical Essay",
    question: "University Admission Analytical Writing Prompt: 'Explain why you wish to pursue your chosen academic degree and how your leadership skills will contribute to campus life.' (Write at least 80 words)",
    correctAnswerText: "Structure: Statement of goal, academic background, leadership example, university contribution.",
    explanation: "Evaluated on clarity of purpose, vocabulary, structure, and persuasive impact.",
    maxMarks: 10
  }
];

const TakeTest = () => {
  const { testType } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const studentInfo = location.state?.studentInfo || {
    name: user?.name || 'Guest Candidate',
    email: user?.email || 'candidate@nova.edu',
    phone: user?.phoneNumber || 'N/A'
  };

  const isIelts = testType !== 'university-mock';
  const defaultQuestions = isIelts ? ieltsQuestions : universityMockQuestions;

  const [activeQuestions, setActiveQuestions] = useState(defaultQuestions);
  const [testTitle, setTestTitle] = useState(isIelts ? "Pre-IELTS Evaluation Assessment" : "Private University Admission Mock Exam");
  const [timeLeft, setTimeLeft] = useState(isIelts ? 600 : 450);
  const [userAnswers, setUserAnswers] = useState({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  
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

    fetch(`${API_BASE_URL}/courses?all=true`)
      .then(res => res.json())
      .then(data => {
        setAllCourses(data);

        let match = null;
        if (selectedTestState?._id) {
          match = data.find(c => String(c._id) === String(selectedTestState._id));
        }
        if (!match) {
          match = data.find(c => (c.price === 0 || c.isTestModule) && (
            isIelts ? c.title.toLowerCase().includes('ielts') : (c.title.toLowerCase().includes('university') || c.title.toLowerCase().includes('mock'))
          ));
        }

        if (match) {
          if (match.testQuestions && match.testQuestions.length > 0) {
            const formatted = match.testQuestions.map((q, idx) => ({
              id: idx + 1,
              questionType: q.questionType || (q.options && q.options.length > 0 ? 'mcq' : 'writing'),
              section: q.section || (isIelts ? "IELTS Diagnostic Evaluation" : "Admission Diagnostic Test"),
              question: q.question,
              options: q.options || (q.questionType === 'true_false' ? ['True', 'False', 'Not Given'] : []),
              correctIndex: q.correctIndex !== undefined ? Number(q.correctIndex) : 0,
              correctAnswerText: q.correctAnswerText || '',
              explanation: q.explanation || "Diagnostic feedback evaluation.",
              maxMarks: Number(q.maxMarks || (q.questionType === 'writing' ? 10 : 1))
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

  // Timer Countdown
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

  const handleSubmitTest = async () => {
    if (isSubmitted || isEvaluating) return;

    setIsEvaluating(true);

    try {
      const response = await fetch(`${API_BASE_URL}/ai/grade-test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          testTitle,
          candidateInfo: studentInfo,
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


  const currentQ = activeQuestions[currentQuestionIndex] || activeQuestions[0];
  const qType = currentQ?.questionType || 'mcq';

  // Helper to find recommended courses
  const getBasicEnglishCourse = () => {
    return allCourses.find(c => c.title.toLowerCase().includes('spoken') || c.title.toLowerCase().includes('basic')) || {
      _id: 'basic-eng',
      title: 'Spoken & Basic English Foundation Course',
      price: 3490,
      description: 'Build core grammar, vocabulary, and sentence construction before attempting IELTS.'
    };
  };

  const getIeltsCrashCourse = () => {
    return allCourses.find(c => c.title.toLowerCase().includes('crash')) || {
      _id: 'ielts-crash',
      title: 'IELTS Crash Course',
      price: 5990,
      description: 'Intensive 6-week strategy and test-taking drill program.'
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

  const openEnrollModal = (course) => {
    setSelectedCourseForEnroll(course);
    setShowCheckoutModal(true);
  };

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
                  Live Diagnostic Evaluation
                </div>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>{testTitle}</h2>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                  Candidate: <strong>{studentInfo.name}</strong> ({studentInfo.email})
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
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
                  {isEvaluating ? 'AI Evaluating Test...' : 'Finish & Evaluate Score'}
                </button>
              </div>
            </div>

            {/* Question Progress Tracker & Card Layout */}
            <div className="test-body-wrapper" style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '32px' }}>
              
              {/* Question Card */}
              <div className="glass-panel take-test-question-card" style={{ padding: '28px', borderRadius: 'var(--radius-xl)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{
                      fontSize: '0.78rem',
                      background: 'rgba(34, 197, 94, 0.1)',
                      color: 'var(--secondary-color)',
                      padding: '4px 12px',
                      borderRadius: 'var(--radius-full)',
                      fontWeight: 700,
                      border: '1px solid var(--border-color)'
                    }}>
                      {currentQ.section}
                    </span>
                    <span style={{
                      fontSize: '0.72rem',
                      background: qType === 'writing' ? 'rgba(245,158,11,0.15)' : qType === 'fill_in_the_blank' ? 'rgba(59,130,246,0.15)' : 'rgba(255,255,255,0.06)',
                      color: qType === 'writing' ? '#F59E0B' : qType === 'fill_in_the_blank' ? '#60a5fa' : 'var(--text-light)',
                      padding: '3px 10px',
                      borderRadius: '4px',
                      fontWeight: 800,
                      textTransform: 'uppercase'
                    }}>
                      {qType === 'writing' ? '📝 Broad Essay Task' : qType === 'fill_in_the_blank' ? '✏️ Fill in Blank' : qType === 'true_false' ? '⚖️ True/False/Not Given' : '📌 Multiple Choice'}
                    </span>
                  </div>

                  <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                    Question {currentQuestionIndex + 1} of {activeQuestions.length}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '28px', lineHeight: 1.6, color: 'var(--text-main)' }}>
                  {currentQ.question}
                </h3>

                {/* Question Input Types */}
                <div style={{ marginBottom: '36px' }}>
                  {/* MCQ & True/False Options */}
                  {(qType === 'mcq' || qType === 'true_false') && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      {(currentQ.options || (qType === 'true_false' ? ['True', 'False', 'Not Given'] : [])).map((option, optIdx) => {
                        const isSelected = Number(userAnswers[currentQ.id]) === optIdx;
                        return (
                          <button
                            key={optIdx}
                            onClick={() => handleAnswerChange(currentQ.id, optIdx)}
                            style={{
                              textAlign: 'left',
                              padding: '14px 18px',
                              borderRadius: 'var(--radius-lg)',
                              border: isSelected ? '2px solid var(--secondary-color)' : '1px solid var(--border-color)',
                              background: isSelected ? 'rgba(34, 197, 94, 0.12)' : 'rgba(13, 20, 38, 0.6)',
                              color: isSelected ? 'var(--text-main)' : 'var(--text-muted)',
                              fontWeight: isSelected ? 700 : 400,
                              fontSize: '0.92rem',
                              cursor: 'pointer',
                              transition: 'all var(--transition-fast)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '10px'
                            }}
                          >
                            <span>{option}</span>
                            {isSelected && <CheckCircle2 size={18} style={{ color: 'var(--secondary-color)' }} />}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Fill in the Blank Text Input */}
                  {qType === 'fill_in_the_blank' && (
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '8px', color: 'var(--text-muted)' }}>Type your answer keyword below:</label>
                      <input 
                        type="text"
                        placeholder="Type missing word here..."
                        value={userAnswers[currentQ.id] || ''}
                        onChange={e => handleAnswerChange(currentQ.id, e.target.value)}
                        style={{ width: '100%', padding: '14px', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--border-color)', background: 'rgba(7,10,19,0.85)', color: 'var(--text-main)', fontSize: '0.98rem' }}
                      />
                    </div>
                  )}

                  {/* Broad Essay Writing Response Textarea */}
                  {qType === 'writing' && (
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '8px', color: '#F59E0B' }}>
                        Type your full essay / writing response below (AI will grade grammar, structure &amp; vocabulary):
                      </label>
                      <textarea
                        rows="7"
                        placeholder="Type your essay or broad answer here..."
                        value={userAnswers[currentQ.id] || ''}
                        onChange={e => handleAnswerChange(currentQ.id, e.target.value)}
                        style={{ width: '100%', padding: '14px', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--border-color)', background: 'rgba(7,10,19,0.85)', color: 'var(--text-main)', fontSize: '0.95rem', lineHeight: 1.6 }}
                      ></textarea>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-light)', marginTop: '6px' }}>
                        Word count: <strong>{(userAnswers[currentQ.id] || '').split(/\s+/).filter(Boolean).length} words</strong>
                      </div>
                    </div>
                  )}
                </div>

                {/* Navigation Next / Prev */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
                  <button
                    disabled={currentQuestionIndex === 0}
                    onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
                    className="btn btn-secondary"
                    style={{ padding: '8px 20px', fontSize: '0.85rem', opacity: currentQuestionIndex === 0 ? 0.5 : 1 }}
                  >
                    ← Previous Question
                  </button>

                  {currentQuestionIndex < activeQuestions.length - 1 ? (
                    <button
                      onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
                      className="btn btn-primary"
                      style={{ padding: '8px 24px', fontSize: '0.85rem' }}
                    >
                      Next Question →
                    </button>
                  ) : (
                    <button
                      onClick={handleSubmitTest}
                      disabled={isEvaluating}
                      className="btn btn-cta"
                      style={{ padding: '10px 24px', fontSize: '0.88rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                    >
                      {isEvaluating ? <Loader2 size={16} className="spin" /> : <Sparkles size={16} />}
                      {isEvaluating ? 'AI Evaluating Test...' : 'Submit Test Now'}
                    </button>
                  )}
                </div>
              </div>

              {/* Question Navigation Palette */}
              <div className="glass-panel test-question-palette" style={{ padding: '24px', borderRadius: 'var(--radius-xl)', height: 'fit-content' }}>
                <h4 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '16px', color: 'var(--text-main)' }}>
                  Question Palette
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '10px', marginBottom: '24px' }}>
                  {activeQuestions.map((q, idx) => {
                    const answered = userAnswers[q.id] !== undefined && String(userAnswers[q.id]).trim() !== '';
                    const isCurrent = idx === currentQuestionIndex;
                    return (
                      <button
                        key={q.id}
                        onClick={() => setCurrentQuestionIndex(idx)}
                        style={{
                          aspectRatio: '1',
                          borderRadius: 'var(--radius-md)',
                          border: isCurrent ? '2px solid var(--secondary-color)' : '1px solid var(--border-color)',
                          background: isCurrent 
                            ? 'var(--secondary-color)' 
                            : answered 
                              ? 'rgba(34, 197, 94, 0.2)' 
                              : 'rgba(255, 255, 255, 0.03)',
                          color: isCurrent ? '#070A13' : answered ? 'var(--secondary-color)' : 'var(--text-light)',
                          fontWeight: 700,
                          fontSize: '0.9rem',
                          cursor: 'pointer'
                        }}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>

                <div style={{ fontSize: '0.8rem', color: 'var(--text-light)', display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: 'var(--secondary-color)' }}></div>
                    <span>Active Question</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: 'rgba(34, 197, 94, 0.2)', border: '1px solid var(--secondary-color)' }}></div>
                    <span>Answered</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-color)' }}></div>
                    <span>Unanswered</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        ) : isRateLimited ? (

          /* ==========================================
              RATE LIMIT / 1 FREE TEST PER DEVICE VIEW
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
                {rateLimitMessage || 'You have already used your 1 free AI diagnostic test attempt on this device or network IP address. To unlock unlimited practice tests, full mock exams, and personalized tutor feedback, please enroll in one of our preparation programs!'}
              </p>

              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '24px', textAlign: 'left', marginBottom: '36px' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--secondary-color)', fontWeight: 700, textTransform: 'uppercase' }}>Recommended Preparation Program</div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '4px 0 8px 0' }}>Spoken &amp; Basic English Foundation / IELTS Preparation</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>Enrolled students receive unlimited access to AI diagnostic evaluations, full mock tests, lecture slides, and live instructor sessions.</p>
              </div>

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
              AI TEST RESULT & DIAGNOSTIC EVALUATION
             ========================================== */
          <div style={{ maxWidth: '880px', margin: '0 auto' }}>
            <div className="glass-panel" style={{ padding: '48px 40px', borderRadius: 'var(--radius-xl)', textAlign: 'center', border: '1.5px solid var(--border-color)' }}>

              
              {/* Header Badge */}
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
                <Sparkles size={18} /> AI DIAGNOSTIC EVALUATION COMPLETE
              </div>

              {/* Score Display Card */}
              <h1 style={{ fontSize: '2.4rem', fontWeight: 900, marginBottom: '12px' }}>
                Diagnostic Score: <span style={{ color: 'var(--secondary-color)' }}>{aiReport?.scoreData?.percentage || 0}%</span>
              </h1>
              
              <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginBottom: '28px', flexWrap: 'wrap' }}>
                <span style={{ background: 'rgba(255,255,255,0.06)', padding: '6px 16px', borderRadius: 'var(--radius-full)', fontSize: '0.9rem', fontWeight: 700 }}>
                  Obtained: <strong>{aiReport?.scoreData?.obtainedMarks} / {aiReport?.scoreData?.maxMarks} Marks</strong>
                </span>
                {aiReport?.scoreData?.estimatedBand && (
                  <span style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa', padding: '6px 16px', borderRadius: 'var(--radius-full)', fontSize: '0.9rem', fontWeight: 800, border: '1px solid rgba(59, 130, 246, 0.3)' }}>
                    🎯 Estimated IELTS Band: {aiReport.scoreData.estimatedBand}
                  </span>
                )}
              </div>

              {/* Progress Bar Visualizer */}
              <div style={{ maxWidth: '400px', margin: '0 auto 36px' }}>
                <div style={{ height: '12px', width: '100%', background: 'rgba(255,255,255,0.05)', borderRadius: 'var(--radius-full)', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                  <div style={{
                    height: '100%',
                    width: `${aiReport?.scoreData?.percentage || 0}%`,
                    background: 'linear-gradient(90deg, #15803D, #22C55E)',
                    borderRadius: 'var(--radius-full)',
                    transition: 'width 1s ease'
                  }}></div>
                </div>
              </div>

              {/* ==========================================
                  AI BROAD WRITING EVALUATION SECTION
                 ========================================== */}
              {aiReport?.writingEvaluations && aiReport.writingEvaluations.length > 0 && (
                <div style={{ textAlign: 'left', marginBottom: '40px' }}>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: 900, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: '#F59E0B' }}>
                    <FileText /> 🤖 AI Broad Writing &amp; Essay Assessment
                  </h3>

                  {aiReport.writingEvaluations.map((we, wIdx) => (
                    <div key={wIdx} style={{ background: 'rgba(245, 158, 11, 0.05)', border: '1.5px solid rgba(245, 158, 11, 0.3)', borderRadius: 'var(--radius-lg)', padding: '24px', marginBottom: '16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '10px' }}>
                        <span style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-main)' }}>Task Prompt #{wIdx + 1}</span>
                        <span style={{ background: 'rgba(245, 158, 11, 0.2)', color: '#F59E0B', padding: '4px 12px', borderRadius: 'var(--radius-full)', fontSize: '0.85rem', fontWeight: 800 }}>
                          AI Score: {we.marksEarned} / {we.maxMarks} ({we.bandEstimate})
                        </span>
                      </div>

                      <p style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '10px' }}>
                        Prompt: "{we.question}"
                      </p>

                      <div style={{ background: 'rgba(7,10,19,0.8)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.06)', marginBottom: '14px', fontSize: '0.9rem', fontStyle: 'italic', color: 'var(--text-light)', lineHeight: 1.6 }}>
                        <strong>Candidate Writing Submission:</strong><br />
                        "{we.studentAnswer}"
                      </div>

                      <div style={{ fontSize: '0.9rem', color: 'var(--text-main)', lineHeight: 1.6, marginBottom: '12px' }}>
                        <strong>💡 AI Examiner Feedback:</strong> {we.feedback}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '12px' }}>
                        <div style={{ background: 'rgba(34, 197, 94, 0.08)', padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(34, 197, 94, 0.2)' }}>
                          <strong style={{ color: 'var(--secondary-color)', fontSize: '0.82rem', display: 'block', marginBottom: '4px' }}>✅ Key Strengths:</strong>
                          <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                            {(we.strengths || []).map((s, sIdx) => <li key={sIdx}>{s}</li>)}
                          </ul>
                        </div>
                        <div style={{ background: 'rgba(239, 68, 68, 0.08)', padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                          <strong style={{ color: '#EF4444', fontSize: '0.82rem', display: 'block', marginBottom: '4px' }}>🎯 Areas for Improvement:</strong>
                          <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                            {(we.improvements || []).map((imp, impIdx) => <li key={impIdx}>{imp}</li>)}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ==========================================
                  OBJECTIVE QUESTIONS FEEDBACK & WRONG ANSWERS REVIEW
                 ========================================== */}
              {aiReport?.questionResults && aiReport.questionResults.length > 0 && (
                <div style={{ textAlign: 'left', marginBottom: '40px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                    <h3 style={{ fontSize: '1.3rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-main)', margin: 0 }}>
                      <CheckCircle2 style={{ color: 'var(--secondary-color)' }} /> 🎯 Objective Questions Feedback &amp; Wrong Answers Review
                    </h3>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      Correct: <strong style={{ color: 'var(--secondary-color)' }}>{aiReport.questionResults.filter(q => q.isCorrect).length}</strong> / {aiReport.questionResults.length} Questions
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {aiReport.questionResults.map((qr, qIdx) => {
                      const isWrong = !qr.isCorrect;

                      return (
                        <div 
                          key={qIdx} 
                          style={{ 
                            background: isWrong ? 'rgba(239, 68, 68, 0.05)' : 'rgba(34, 197, 94, 0.04)', 
                            border: `1.5px solid ${isWrong ? 'rgba(239, 68, 68, 0.3)' : 'rgba(34, 197, 94, 0.25)'}`, 
                            borderRadius: 'var(--radius-lg)', 
                            padding: '20px' 
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px', gap: '12px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <span style={{ 
                                background: isWrong ? 'rgba(239, 68, 68, 0.2)' : 'rgba(34, 197, 94, 0.2)', 
                                color: isWrong ? '#EF4444' : '#22C55E', 
                                padding: '3px 10px', 
                                borderRadius: 'var(--radius-full)', 
                                fontSize: '0.78rem', 
                                fontWeight: 800 
                              }}>
                                {isWrong ? '❌ WRONG ANSWER' : '✅ CORRECT'}
                              </span>
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                                Question #{qIdx + 1} ({qr.questionType ? qr.questionType.toUpperCase() : 'OBJECTIVE'})
                              </span>
                            </div>

                            <span style={{ fontSize: '0.85rem', fontWeight: 800, color: isWrong ? '#EF4444' : '#22C55E' }}>
                              {qr.marksEarned} / {qr.maxMarks} Marks
                            </span>
                          </div>

                          <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '14px', lineHeight: 1.5 }}>
                            {qr.question}
                          </h4>

                          {/* Answer Comparison Box */}
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                            <div style={{ background: isWrong ? 'rgba(239, 68, 68, 0.1)' : 'rgba(34, 197, 94, 0.1)', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: `1px solid ${isWrong ? 'rgba(239, 68, 68, 0.2)' : 'rgba(34, 197, 94, 0.2)'}` }}>
                              <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', fontWeight: 700, color: isWrong ? '#EF4444' : 'var(--secondary-color)', display: 'block', marginBottom: '2px' }}>Your Selected Answer:</span>
                              <strong style={{ fontSize: '0.88rem', color: isWrong ? '#F87171' : '#4ADE80' }}>
                                {qr.studentAnswer || 'Not Answered'}
                              </strong>
                            </div>

                            <div style={{ background: 'rgba(34, 197, 94, 0.1)', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(34, 197, 94, 0.2)' }}>
                              <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', fontWeight: 700, color: 'var(--secondary-color)', display: 'block', marginBottom: '2px' }}>Correct Answer:</span>
                              <strong style={{ fontSize: '0.88rem', color: '#4ADE80' }}>
                                {qr.correctAnswer}
                              </strong>
                            </div>
                          </div>

                          {/* Explanation & Feedback */}
                          {qr.explanation && (
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5, background: 'rgba(7,10,19,0.7)', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255,255,255,0.05)' }}>
                              <strong style={{ color: 'var(--secondary-color)' }}>💡 Explanation &amp; Feedback:</strong> {qr.explanation}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Overall AI Diagnostic Summary & Recommendation Roadmap */}
              {aiReport?.overallDiagnosticReport && (() => {
                const isBelowThreshold = (aiReport?.scoreData?.percentage || 0) < 50;
                const recCourseObj = isBelowThreshold ? getBasicEnglishCourse() : getIeltsRegularCourse();

                return (
                  <div style={{
                    background: isBelowThreshold ? 'rgba(245, 158, 11, 0.05)' : 'rgba(34, 197, 94, 0.04)',
                    border: `1.5px solid ${isBelowThreshold ? 'rgba(245, 158, 11, 0.3)' : 'rgba(34, 197, 94, 0.3)'}`,
                    borderRadius: 'var(--radius-xl)',
                    padding: '32px',
                    textAlign: 'left',
                    marginBottom: '40px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                      <Award size={28} style={{ color: isBelowThreshold ? '#F59E0B' : 'var(--secondary-color)' }} />
                      <h3 style={{ fontSize: '1.3rem', fontWeight: 800 }}>
                        AI Performance Profile &amp; Preparation Roadmap
                      </h3>
                    </div>

                    <p style={{ color: 'var(--text-muted)', fontSize: '0.98rem', lineHeight: 1.6, marginBottom: '20px' }}>
                      {aiReport.overallDiagnosticReport.summary}
                    </p>

                    {isBelowThreshold && (
                      <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: 'var(--radius-md)', padding: '12px 16px', color: '#EF4444', fontSize: '0.88rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <AlertTriangle size={18} /> Score Below Pass Threshold (&lt; 50%). Core English foundation enhancement is required before starting advanced IELTS strategies.
                      </div>
                    )}

                    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                      <div>
                        <div style={{ fontSize: '0.75rem', color: isBelowThreshold ? '#F59E0B' : 'var(--secondary-color)', fontWeight: 700, textTransform: 'uppercase' }}>
                          {isBelowThreshold ? 'Mandatory Prerequisite Course' : 'Recommended Preparation Course'}
                        </div>
                        <h4 style={{ fontSize: '1.15rem', fontWeight: 800, marginTop: '2px' }}>
                          {isBelowThreshold ? 'Spoken & Basic English Foundation Course' : (aiReport.overallDiagnosticReport.recommendedCourse || 'IELTS Regular Program')}
                        </h4>
                        {isBelowThreshold && (
                          <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>
                            Master core grammar, sentence construction &amp; vocabulary building.
                          </p>
                        )}
                      </div>

                      <button 
                        onClick={() => openEnrollModal(recCourseObj)} 
                        className="btn btn-cta" 
                        style={{ padding: '12px 24px', fontWeight: 700 }}
                      >
                        Enroll in {isBelowThreshold ? 'Basic English Course' : 'Recommended Course'} →
                      </button>
                    </div>
                  </div>
                );
              })()}


              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button 
                  onClick={() => {
                    setIsSubmitted(false);
                    setUserAnswers({});
                    setTimeLeft(isIelts ? 600 : 450);
                    setCurrentQuestionIndex(0);
                  }} 
                  className="btn btn-secondary"
                >
                  <RefreshCw size={16} /> Retake Diagnostic Test
                </button>

                <Link to="/free-modules" className="btn btn-primary" style={{ textDecoration: 'none' }}>
                  Back to Free Modules Overview
                </Link>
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
