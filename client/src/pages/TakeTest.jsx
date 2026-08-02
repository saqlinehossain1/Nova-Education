import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import CheckoutModal from '../components/CheckoutModal';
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
  UserCheck
} from 'lucide-react';

const ieltsQuestions = [
  {
    id: 1,
    section: "Grammar & Structure",
    question: "Select the correct form: 'Neither the instructor nor the students _____ able to access the exam portal yesterday.'",
    options: ["A) was", "B) were", "C) have been", "D) are"],
    correctIndex: 1,
    explanation: "When using 'neither... nor...', the verb agrees with the subject closest to it ('the students' -> 'were')."
  },
  {
    id: 2,
    section: "Academic Vocabulary",
    question: "Choose the word closest in meaning to 'SUBSTANTIATE': 'The researcher presented statistical evidence to substantiate her claim.'",
    options: ["A) Contradict", "B) Validate", "C) Simplify", "D) Ignore"],
    correctIndex: 1,
    explanation: "'Substantiate' means to provide evidence to support or prove the truth of something (validate)."
  },
  {
    id: 3,
    section: "Reading Logic",
    question: "Read the passage: 'Global urbanization has accelerated, leading to increased pressure on urban infrastructure. However, smart transit solutions have mitigated traffic congestion in tier-one cities.' What is the main idea?",
    options: [
      "A) Urbanization has stopped completely.",
      "B) Traffic congestion cannot be solved.",
      "C) Smart transit helps manage urban congestion caused by growth.",
      "D) Tier-one cities refuse to invest in infrastructure."
    ],
    correctIndex: 2,
    explanation: "The passage connects urban growth challenges with smart transit mitigation solutions."
  },
  {
    id: 4,
    section: "Tense Accuracy",
    question: "Choose the correct option: 'By the time the IELTS exam starts next month, Sarah _____ her preparation for six months.'",
    options: ["A) will complete", "B) will have completed", "C) completed", "D) completes"],
    correctIndex: 1,
    explanation: "Future Perfect tense ('will have completed') expresses an action completed before a specified future time."
  },
  {
    id: 5,
    section: "Sentence Correction",
    question: "Identify the error in sentence: 'If I was you, I would focus more on Writing Task 2 essay structure.'",
    options: [
      "A) Change 'was' to 'were'",
      "B) Change 'would focus' to 'focus'",
      "C) Change 'more' to 'most'",
      "D) No error"
    ],
    correctIndex: 0,
    explanation: "Subjunctive mood requires 'were' in hypothetical statements ('If I were you')."
  },
  {
    id: 6,
    section: "Vocabulary in Context",
    question: "What is the antonym of 'AMBIGUOUS' in academic writing?",
    options: ["A) Obscure", "B) Precise", "C) Vague", "D) Hesitant"],
    correctIndex: 1,
    explanation: "'Ambiguous' means open to more than one interpretation; its antonym is 'Precise' or clear."
  },
  {
    id: 7,
    section: "Punctuation & Cohesion",
    question: "Which connector best fits: 'The candidate excelled in the Speaking module; _____, her Writing score required revision.'",
    options: ["A) furthermore", "B) however", "C) therefore", "D) in addition"],
    correctIndex: 1,
    explanation: "'However' expresses contrast between strong speaking performance and lower writing score."
  },
  {
    id: 8,
    section: "Academic Writing Style",
    question: "Which sentence demonstrates formal academic tone?",
    options: [
      "A) The study got a lot of cool results about kids.",
      "B) The findings indicate significant correlations among adolescent subjects.",
      "C) Kids were super happy with the test stuff.",
      "D) You can totally see that results were okay."
    ],
    correctIndex: 1,
    explanation: "Option B uses formal academic terminology ('findings indicate', 'significant correlations', 'adolescent subjects')."
  },
  {
    id: 9,
    section: "Listening & Pronunciation Logic",
    question: "In IELTS Listening, if a speaker says 'I was going to book the Tuesday slot, but let's make it Thursday instead', what is the final booking day?",
    options: ["A) Tuesday", "B) Wednesday", "C) Thursday", "D) Neither"],
    correctIndex: 2,
    explanation: "The distractor 'Tuesday' was mentioned first, but corrected to 'Thursday'."
  },
  {
    id: 10,
    section: "Logical Deduction",
    question: "All band 7.0 candidates master skimming skills. Rayan does not master skimming skills. Therefore:",
    options: [
      "A) Rayan will definitely achieve Band 8.0",
      "B) Rayan is not yet a band 7.0 candidate",
      "C) Rayan will skip the Reading module",
      "D) Skimming is unnecessary for IELTS"
    ],
    correctIndex: 1,
    explanation: "By modus tollens, if Rayan lacks skimming skills, he cannot be categorized as a Band 7.0 candidate."
  }
];

const universityMockQuestions = [
  {
    id: 1,
    section: "Mathematics - Algebra",
    question: "If 4x - 5 = 19, what is the value of 2x + 3?",
    options: ["A) 15", "B) 12", "C) 17", "D) 19"],
    correctIndex: 0,
    explanation: "4x = 24 => x = 6. Substituting x = 6 into 2(6) + 3 gives 15."
  },
  {
    id: 2,
    section: "English - Error Detection",
    question: "Identify the incorrect part: 'Each of the university applicants (A) have submitted (B) their documents (C) on time (D).'",
    options: ["A) Part A", "B) Part B", "C) Part C", "D) Part D"],
    correctIndex: 1,
    explanation: "'Each' is singular and requires singular verb 'has submitted'."
  },
  {
    id: 3,
    section: "Analytical Reasoning",
    question: "If A is taller than B, and B is taller than C, which statement MUST be true?",
    options: [
      "A) C is taller than A",
      "B) A is taller than C",
      "C) B is the tallest",
      "D) A and C are equal height"
    ],
    correctIndex: 1,
    explanation: "Transitive relation: A > B > C implies A > C."
  },
  {
    id: 4,
    section: "Mathematics - Geometry",
    question: "The area of a circle is 36π. What is its circumference?",
    options: ["A) 6π", "B) 12π", "C) 18π", "D) 24π"],
    correctIndex: 1,
    explanation: "Area = πr² = 36π => r = 6. Circumference = 2πr = 12π."
  },
  {
    id: 5,
    section: "Vocabulary",
    question: "Select the synonym of 'PRAGMATIC':",
    options: ["A) Theoretical", "B) Practical", "C) Emotional", "D) Idealistic"],
    correctIndex: 1,
    explanation: "'Pragmatic' means dealing with things sensibly and realistically (practical)."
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
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [scoreData, setScoreData] = useState(null);
  const [allCourses, setAllCourses] = useState([]);
  const [selectedCourseForEnroll, setSelectedCourseForEnroll] = useState(null);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);

  // Fetch courses list and dynamic test questions from backend
  useEffect(() => {
    const selectedTestState = location.state?.selectedTest;

    fetch('http://localhost:5000/api/courses?all=true')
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
              section: q.section || (isIelts ? "IELTS Evaluation" : "Admission Test"),
              question: q.question,
              options: q.options && q.options.length > 0 ? q.options : ["A) Option 1", "B) Option 2", "C) Option 3", "D) Option 4"],
              correctIndex: q.correctIndex !== undefined ? Number(q.correctIndex) : 0,
              explanation: q.explanation || "Diagnostic feedback evaluation."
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
    if (isSubmitted) return;

    if (timeLeft <= 0) {
      handleSubmitTest();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isSubmitted]);

  const formatTime = (secs) => {
    const minutes = Math.floor(secs / 60);
    const seconds = secs % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleSelectOption = (questionId, optionIndex) => {
    if (isSubmitted) return;
    setUserAnswers(prev => ({
      ...prev,
      [questionId]: optionIndex
    }));
  };

  const handleSubmitTest = () => {
    if (isSubmitted) return;

    let correctCount = 0;
    activeQuestions.forEach((q) => {
      const studentAns = userAnswers[q.id];
      if (studentAns !== undefined && Number(studentAns) === Number(q.correctIndex)) {
        correctCount++;
      }
    });

    const totalQ = activeQuestions.length || 1;
    const percentage = Math.round((correctCount / totalQ) * 100);
    const passed = percentage >= 50;

    const results = {
      scoreCount: correctCount,
      totalQuestions: totalQ,
      percentage: percentage,
      passed: passed,
      evaluatedAt: new Date().toLocaleDateString()
    };

    setScoreData(results);
    setIsSubmitted(true);

    // Save evaluation result to localStorage for candidate persistence
    try {
      const pastResults = JSON.parse(localStorage.getItem('nova_test_results') || '[]');
      pastResults.unshift({
        testTitle,
        studentName: studentInfo.name,
        score: `${correctCount}/${totalQ}`,
        percentage: `${percentage}%`,
        recommendation: passed ? 'IELTS Crash Course / Regular' : 'Spoken & Basic English Foundation',
        date: new Date().toLocaleDateString()
      });
      localStorage.setItem('nova_test_results', JSON.stringify(pastResults));
    } catch (e) {
      console.error('Failed to save test result', e);
    }

    // Submit evaluation score to server for candidate logging and profile metric update
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/courses/submit-test`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        testTitle,
        candidateInfo: studentInfo,
        scoreCount: correctCount,
        totalQuestions: totalQ,
        percentage,
        passed
      })
    }).catch(err => console.error('Error logging test score to server:', err));
  };

  const currentQ = activeQuestions[currentQuestionIndex] || activeQuestions[0];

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
                  className="btn btn-cta"
                  style={{ padding: '10px 22px', fontSize: '0.9rem', fontWeight: 700 }}
                >
                  Finish & Evaluate Score
                </button>
              </div>
            </div>

            {/* Question Progress Tracker & Card Layout */}
            <div className="test-body-wrapper" style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '32px' }}>
              
              {/* Question Card */}
              <div className="glass-panel take-test-question-card" style={{ padding: '24px', borderRadius: 'var(--radius-xl)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
                  <span style={{
                    fontSize: '0.8rem',
                    background: 'rgba(34, 197, 94, 0.1)',
                    color: 'var(--secondary-color)',
                    padding: '4px 12px',
                    borderRadius: 'var(--radius-full)',
                    fontWeight: 700,
                    border: '1px solid var(--border-color)',
                    maxWidth: '100%',
                    wordBreak: 'break-word'
                  }}>
                    {currentQ.section}
                  </span>

                  <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                    Question {currentQuestionIndex + 1} of {activeQuestions.length}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '28px', lineHeight: 1.5, color: 'var(--text-main)' }}>
                  {currentQ.question}
                </h3>

                {/* Answer Choices */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '36px' }}>
                  {currentQ.options.map((option, optIdx) => {
                    const isSelected = userAnswers[currentQ.id] === optIdx;
                    return (
                      <button
                        key={optIdx}
                        onClick={() => handleSelectOption(currentQ.id, optIdx)}
                        style={{
                          textAlign: 'left',
                          padding: '14px 16px',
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
                          gap: '10px',
                          wordBreak: 'break-word'
                        }}
                      >
                        <span>{option}</span>
                        {isSelected && <CheckCircle2 size={18} style={{ color: 'var(--secondary-color)' }} />}
                      </button>
                    );
                  })}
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
                      className="btn btn-cta"
                      style={{ padding: '10px 24px', fontSize: '0.88rem', fontWeight: 700 }}
                    >
                      Submit Test Now
                    </button>
                  )}
                </div>
              </div>

              {/* Question Navigation Drawer Palette */}
              <div className="glass-panel test-question-palette" style={{ padding: '24px', borderRadius: 'var(--radius-xl)', height: 'fit-content' }}>
                <h4 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '16px', color: 'var(--text-main)' }}>
                  Question Palette
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '10px', marginBottom: '24px' }}>
                  {activeQuestions.map((q, idx) => {
                    const answered = userAnswers[q.id] !== undefined;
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
        ) : (

          /* ==========================================
              TEST RESULT & EVALUATION RECOMMENDATION
             ========================================== */
          <div style={{ maxWidth: '840px', margin: '0 auto' }}>
            <div className="glass-panel" style={{ padding: '48px 40px', borderRadius: 'var(--radius-xl)', textAlign: 'center', border: '1.5px solid var(--border-color)' }}>
              
              {/* Header Badge */}
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 18px',
                borderRadius: 'var(--radius-full)',
                background: scoreData.passed ? 'rgba(34, 197, 94, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                border: `1px solid ${scoreData.passed ? 'var(--secondary-color)' : 'var(--cta-color)'}`,
                color: scoreData.passed ? 'var(--secondary-color)' : 'var(--cta-color)',
                fontSize: '0.85rem',
                fontWeight: 800,
                marginBottom: '24px'
              }}>
                {scoreData.passed ? <Sparkles size={18} /> : <AlertTriangle size={18} />}
                {scoreData.passed ? 'EVALUATION PASSED (≥ 50%)' : 'FOUNDATION ENHANCEMENT RECOMMENDED (< 50%)'}
              </div>

              {/* Score Display Card */}
              <h1 style={{ fontSize: '2.4rem', fontWeight: 900, marginBottom: '12px' }}>
                Diagnostic Score: <span style={{ color: scoreData.passed ? 'var(--secondary-color)' : 'var(--cta-color)' }}>{scoreData.percentage}%</span>
              </h1>
              
              <p style={{ color: 'var(--text-muted)', fontSize: '1rem', marginBottom: '32px' }}>
                Candidate <strong>{studentInfo.name}</strong> correctly answered <strong>{scoreData.scoreCount} out of {scoreData.totalQuestions}</strong> questions in the evaluation.
              </p>

              {/* Progress Bar Visualizer */}
              <div style={{ maxWidth: '400px', margin: '0 auto 40px' }}>
                <div style={{ height: '12px', width: '100%', background: 'rgba(255,255,255,0.05)', borderRadius: 'var(--radius-full)', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                  <div style={{
                    height: '100%',
                    width: `${scoreData.percentage}%`,
                    background: scoreData.passed 
                      ? 'linear-gradient(90deg, #15803D, #22C55E)' 
                      : 'linear-gradient(90deg, #D97706, #F59E0B)',
                    borderRadius: 'var(--radius-full)',
                    transition: 'width 1s ease'
                  }}></div>
                </div>
              </div>

              {/* ==========================================
                  CONDITIONAL COURSE RECOMMENDATION BOX
                 ========================================== */}
              <div style={{
                background: scoreData.passed 
                  ? 'rgba(34, 197, 94, 0.04)' 
                  : 'rgba(245, 158, 11, 0.04)',
                border: `1.5px solid ${scoreData.passed ? 'rgba(34, 197, 94, 0.3)' : 'rgba(245, 158, 11, 0.3)'}`,
                borderRadius: 'var(--radius-xl)',
                padding: '36px',
                textAlign: 'left',
                marginBottom: '40px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                  <Award size={28} style={{ color: scoreData.passed ? 'var(--secondary-color)' : 'var(--cta-color)' }} />
                  <h3 style={{ fontSize: '1.4rem', fontWeight: 800 }}>
                    {scoreData.passed ? 'Recommended Preparation Track: Advanced IELTS Cohort' : 'Recommended Preparation Track: Basic English Foundation'}
                  </h3>
                </div>

                {!scoreData.passed ? (
                  /* BELOW 50% RECOMMENDATION */
                  <div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.98rem', lineHeight: 1.6, marginBottom: '24px' }}>
                      Your diagnostic evaluation score is <strong>{scoreData.percentage}% (below 50%)</strong>. This indicates foundational gaps in core English grammar, vocabulary structures, or sentence composition. We strongly recommend taking our <strong>Spoken & Basic English Foundation Course</strong> before attempting IELTS strategies.
                    </p>

                    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '20px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                      <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--cta-color)', fontWeight: 700, textTransform: 'uppercase' }}>Foundation Target</div>
                        <h4 style={{ fontSize: '1.15rem', fontWeight: 800, marginTop: '2px' }}>
                          {getBasicEnglishCourse().title}
                        </h4>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                          Price: <strong style={{ color: 'var(--secondary-color)' }}>{getBasicEnglishCourse().price} BDT</strong> | 24 Live Classes
                        </div>
                      </div>

                      <button 
                        onClick={() => openEnrollModal(getBasicEnglishCourse())} 
                        className="btn btn-cta" 
                        style={{ padding: '12px 24px', fontWeight: 700 }}
                      >
                        Enroll in Basic English →
                      </button>
                    </div>
                  </div>
                ) : (
                  /* ABOVE 50% RECOMMENDATION */
                  <div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.98rem', lineHeight: 1.6, marginBottom: '24px' }}>
                      Great performance! Your score of <strong>{scoreData.percentage}% (above 50%)</strong> demonstrates solid core English proficiency. You possess the prerequisite skills necessary to excel in our intensive IELTS programs.
                    </p>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '24px' }}>
                      
                      {/* Option 1: IELTS Crash Course */}
                      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                        <div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--secondary-color)', fontWeight: 700, textTransform: 'uppercase' }}>Fast-Track Prep</div>
                          <h4 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '4px 0' }}>IELTS Crash Course</h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '16px' }}>Intensive 6-week strategy booster with 8 mock tests.</p>
                          <div style={{ fontSize: '1.3rem', fontWeight: 900, color: 'var(--secondary-color)', marginBottom: '16px' }}>5,990 BDT</div>
                        </div>
                        <button 
                          onClick={() => openEnrollModal(getIeltsCrashCourse())} 
                          className="btn btn-primary"
                          style={{ padding: '10px 0', width: '100%', fontSize: '0.88rem' }}
                        >
                          Select Crash Course
                        </button>
                      </div>

                      {/* Option 2: IELTS Regular Program */}
                      <div style={{ background: 'var(--bg-card)', border: '1.5px solid var(--secondary-color)', borderRadius: 'var(--radius-lg)', padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                        <div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--cta-color)', fontWeight: 700, textTransform: 'uppercase' }}>Comprehensive Flagship</div>
                          <h4 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '4px 0' }}>IELTS Regular Program</h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '16px' }}>Full 3-month preparation with 15 mock tests & lecture archive.</p>
                          <div style={{ fontSize: '1.3rem', fontWeight: 900, color: 'var(--secondary-color)', marginBottom: '16px' }}>8,490 BDT</div>
                        </div>
                        <button 
                          onClick={() => openEnrollModal(getIeltsRegularCourse())} 
                          className="btn btn-cta"
                          style={{ padding: '10px 0', width: '100%', fontSize: '0.88rem' }}
                        >
                          Select Regular Program
                        </button>
                      </div>

                    </div>
                  </div>
                )}
              </div>

              {/* Question Review Breakdown */}
              <div style={{ textAlign: 'left', marginBottom: '32px' }}>
                <h4 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '16px' }}>
                  Detailed Question Breakdown
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {activeQuestions.map((q, idx) => {
                    const userAns = userAnswers[q.id];
                    const isCorrect = userAns !== undefined && Number(userAns) === Number(q.correctIndex);
                    return (
                      <div 
                        key={q.id}
                        style={{
                          padding: '16px 20px',
                          borderRadius: 'var(--radius-md)',
                          border: `1px solid ${isCorrect ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
                          background: isCorrect ? 'rgba(34, 197, 94, 0.04)' : 'rgba(239, 68, 68, 0.04)'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                          <span style={{ fontSize: '0.92rem', fontWeight: 700 }}>
                            {idx + 1}. {q.question}
                          </span>
                          <span style={{
                            fontSize: '0.75rem',
                            fontWeight: 800,
                            color: isCorrect ? 'var(--secondary-color)' : '#EF4444',
                            textTransform: 'uppercase'
                          }}>
                            {isCorrect ? 'Correct' : 'Incorrect'}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          Your Choice: <strong>{userAns !== undefined ? q.options[userAns] : 'Not Answered'}</strong> | Correct Choice: <strong style={{ color: 'var(--secondary-color)' }}>{q.options[q.correctIndex]}</strong>
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-light)', marginTop: '4px', fontStyle: 'italic' }}>
                          💡 {q.explanation}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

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
                  <RefreshCw size={16} /> Retake Test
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
