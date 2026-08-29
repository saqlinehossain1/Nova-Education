import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  X,
  Bot,
  User,
  MessageSquare,
  ChevronRight,
  HelpCircle,
  BookOpen,
  ArrowRight,
  Phone,
  GraduationCap,
  CreditCard,
  RotateCcw,
  Search
} from 'lucide-react';

const FAQ_DATA = [
  {
    id: 'top-ielts-course',
    category: 'ielts',
    categoryLabel: 'IELTS Prep',
    question: 'Which course is best for IELTS Band 7.5+?',
    answer: `For achieving **Band 7.5+**, we recommend:

• **IELTS Regular Program (8,490 BDT)**: A comprehensive 3-month program covering all 4 modules (Listening, Reading, Writing, Speaking), 15 full mock exams, Cambridge past-paper breakdown, and individual teacher evaluation.
• **IELTS Crash Course (5,990 BDT)**: Perfect if your exam is in 30 days or less. High-yield scoring shortcuts, essay structure formulas, and intensive practice.`,
    actionUrl: '/courses',
    actionText: 'Browse IELTS Courses'
  },
  {
    id: 'top-spoken-english',
    category: 'spoken',
    categoryLabel: 'Spoken English',
    question: 'How can I fix weak grammar and speak English fluently?',
    answer: `If you hesitate while speaking or make grammatical mistakes, our **Spoken & Basic English Foundation Course (3,490 BDT)** is designed for you:

• **Sentence Structure Mastery**: Overcome fear of tenses, prepositions, and grammar.
• **Daily Speaking Practice**: Live interactive conversation sessions with faculty.
• **Confidence Building**: Practical communication for interviews, study abroad, and workplaces.`,
    actionUrl: '/courses',
    actionText: 'View Spoken English Course'
  },
  {
    id: 'top-university-admission',
    category: 'admission',
    categoryLabel: 'University Admissions',
    question: 'How to prepare for Private University Entrance Exams (BRAC, NSU, IBA, IUB)?',
    answer: `Our **Private University Master Course** is built specifically for competitive admission entrance tests:

• **Modules**: Quantitative Mathematics, Admission English, and Analytical Reasoning.
• **Coverage**: Direct syllabus preparation for BRAC, NSU, IBA, BUP, IUB, and EWU.
• **Practice**: Past entrance exam question banks and timed mock tests.`,
    actionUrl: '/courses',
    actionText: 'View Admission Course'
  },
  {
    id: 'top-free-test',
    category: 'free_test',
    categoryLabel: 'Diagnostic Tests',
    question: 'How does the Free Diagnostic Placement Test work?',
    answer: `You can test your current preparation level for free:

• **IELTS Diagnostic**: Tests Listening, Reading, Writing, and Speaking to calculate your estimated band score.
• **Admission Test**: Diagnostic MCQs in Math and English to identify study readiness.
• **Instant Result**: You receive module-by-module feedback and a personalized course recommendation.`,
    actionUrl: '/free-modules',
    actionText: 'Take Free Diagnostic Test'
  },
  {
    id: 'ielts-mock-tests',
    category: 'ielts',
    categoryLabel: 'IELTS Prep',
    question: 'Are Cambridge books, study materials, and mock tests included?',
    answer: `**Yes, completely!** Enrolled students get:

• Official Cambridge IELTS past materials & practice sets.
• Full-length timed mock tests with detailed performance feedback.
• Weekly writing essay evaluations and 1-on-1 speaking interview sessions.
• Lifetime access to class notes and recorded lectures.`,
    actionUrl: '/courses',
    actionText: 'Explore IELTS Program'
  },
  {
    id: 'class-format-timing',
    category: 'classes',
    categoryLabel: 'Class Mode & Schedule',
    question: 'Are classes held online or offline? What if I miss a live class?',
    answer: `• **Interactive Live Classes**: All classes are held live via Zoom/Google Meet with real-time teacher interaction and Q&A.
• **Class Recordings**: Every session is recorded in HD and uploaded to your Student Dashboard within a few hours. You can watch anytime at your own pace!
• **Flexible Batches**: Morning, evening, and weekend batches available.`,
    actionUrl: '/dashboard',
    actionText: 'Go to Student Dashboard'
  },
  {
    id: 'payment-methods',
    category: 'payment',
    categoryLabel: 'Enrollment & Fees',
    question: 'How do I enroll and what payment methods are accepted?',
    answer: `Enrolling is quick and instantaneous:

1. Click **Enroll Now** on any course page.
2. Pay securely via **bKash**, **Nagad**, **Rocket**, or Debit/Credit Cards.
3. Your course and batch access are activated immediately upon successful payment!`,
    actionUrl: '/courses',
    actionText: 'Select a Course to Enroll'
  },
  {
    id: 'contact-human-counselor',
    category: 'contact',
    categoryLabel: 'Helpline & Support',
    question: 'How can I speak directly to a Nova Education counselor?',
    answer: `You can reach our senior counselors directly:

• **WhatsApp Hotline**: +880 1330063423 / +880 1850064376
• **Direct Call**: 01330063423
• **Support Hours**: Daily from 9:00 AM – 10:00 PM (Bangladesh Time)
• **Live Chat**: Leave a message here or message us on WhatsApp for rapid admission support!`,
    actionUrl: 'https://wa.me/8801330063423',
    actionText: 'Chat on WhatsApp',
    isExternal: true
  }
];

const CATEGORIES = [
  { key: 'all', label: 'All Questions' },
  { key: 'ielts', label: '🎓 IELTS' },
  { key: 'spoken', label: '🗣️ Spoken English' },
  { key: 'admission', label: '🏛️ University Admission' },
  { key: 'free_test', label: '📝 Free Test' },
  { key: 'classes', label: '🕒 Class Format' },
  { key: 'payment', label: '💳 Payment' },
  { key: 'contact', label: '📞 Helpline' }
];

const AIConsultantWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedQuestionId, setSelectedQuestionId] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      type: 'greeting',
      text: "👋 **Hello! Welcome to Nova Education.**\n\nI am your Instant Course Assistant. Select any question below to get instant answers about our **IELTS**, **Spoken English**, and **University Admission** courses!"
    }
  ]);
  const messagesEndRef = useRef(null);

  const handleCloseModal = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsOpen(false);
      setIsClosing(false);
    }, 230);
  };

  const handleOpenModal = () => {
    setIsClosing(false);
    setIsOpen(true);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen, isTyping]);

  const handleSelectQuestion = (faqItem) => {
    if (isTyping) return;

    setSelectedQuestionId(faqItem.id);

    // Add user question to conversation
    setMessages(prev => [
      ...prev,
      { sender: 'user', text: faqItem.question }
    ]);

    setIsTyping(true);

    // Simulate natural instant response
    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [
        ...prev,
        {
          sender: 'bot',
          type: 'faq_answer',
          text: faqItem.answer,
          actionUrl: faqItem.actionUrl,
          actionText: faqItem.actionText,
          isExternal: faqItem.isExternal
        }
      ]);
    }, 350);
  };

  const handleResetChat = () => {
    setSelectedQuestionId(null);
    setMessages([
      {
        sender: 'bot',
        type: 'greeting',
        text: "👋 **Welcome back!**\n\nSelect any question below to explore courses, schedules, mock tests, or payment information."
      }
    ]);
  };

  // Filtered FAQ items based on category & search query
  const filteredFaqs = FAQ_DATA.filter(item => {
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    const matchesSearch = !searchQuery.trim() ||
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Text formatter helper for bold, bullet points, headers
  const formatText = (text) => {
    if (!text) return '';
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      let formattedLine = line;
      const parts = formattedLine.split(/(\*\*.*?\*\*)/g);
      const renderedParts = parts.map((part, pIdx) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={pIdx} style={{ color: 'var(--secondary-color)', fontWeight: 800 }}>{part.slice(2, -2)}</strong>;
        }
        return part;
      });

      if (line.startsWith('• ') || line.startsWith('- ')) {
        return (
          <div key={idx} style={{ paddingLeft: '14px', fontSize: '0.86rem', marginBottom: '4px', position: 'relative' }}>
            <span style={{ color: 'var(--secondary-color)', position: 'absolute', left: 0, fontWeight: 900 }}>•</span>
            {renderedParts}
          </div>
        );
      }

      return (
        <div key={idx} style={{ marginBottom: line.trim() === '' ? '6px' : '4px', lineHeight: 1.55 }}>
          {renderedParts}
        </div>
      );
    });
  };

  return (
    <div className="ai-consultant-widget-container" style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999, fontFamily: 'var(--font-main, sans-serif)' }}>

      {/* ==========================================
          FLOATING TRIGGER BUTTON
         ========================================== */}
      {!isOpen && (
        <button
          onClick={handleOpenModal}
          style={{
            background: 'linear-gradient(135deg, rgba(13, 20, 38, 0.98) 0%, rgba(7, 10, 19, 0.99) 100%)',
            border: '1.5px solid var(--secondary-color)',
            boxShadow: '0 4px 22px rgba(34, 197, 94, 0.35)',
            borderRadius: '9999px',
            overflow: 'hidden',
            padding: '12px 20px',
            color: 'var(--text-main)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
          }}
          className="ai-consultant-trigger-button"
          title="Nova Course Assistant"
        >
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #15803D 0%, #22C55E 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#070A13'
            }}>
              <MessageSquare size={17} />
            </div>
            <span style={{
              position: 'absolute',
              top: '-2px',
              right: '-2px',
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              background: '#22C55E',
              border: '2px solid #070A13'
            }}></span>
          </div>

          <div className="ai-consultant-trigger-text" style={{ textAlign: 'left' }}>
            <div style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '0.2px' }}>
              Course Assistant
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--secondary-color)', fontWeight: 600 }}>
              Instant Answers • FAQs
            </div>
          </div>
        </button>
      )}

      {/* ==========================================
          POPUP CHAT WINDOW MODAL
         ========================================== */}
      {isOpen && (
        <div
          className={`ai-consultant-modal-window ${isClosing ? 'ai-consultant-pop-down' : 'ai-consultant-pop-up'}`}
          style={{
            width: '400px',
            maxWidth: 'calc(100vw - 32px)',
            height: '570px',
            maxHeight: 'calc(100vh - 40px)',
            background: 'rgba(7, 10, 19, 0.96)',
            backdropFilter: 'blur(16px)',
            border: '1.5px solid rgba(255, 255, 255, 0.1)',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.7), 0 0 35px rgba(34, 197, 94, 0.2)',
            borderRadius: 'var(--radius-xl)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}
        >

          {/* Modal Header */}
          <div style={{
            padding: '14px 18px',
            background: 'linear-gradient(135deg, rgba(13, 20, 38, 0.95) 0%, rgba(21, 128, 61, 0.28) 100%)',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #15803D 0%, #22C55E 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#070A13',
                fontWeight: 900
              }}>
                <Bot size={20} />
              </div>
              <div>
                <h4 style={{ margin: 0, fontSize: '0.98rem', fontWeight: 800, color: 'var(--text-main)' }}>
                  Nova Course Assistant
                </h4>
                <div style={{ fontSize: '0.72rem', color: 'var(--secondary-color)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22C55E' }}></span> Instant Answers Available
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button
                onClick={handleResetChat}
                style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: 'none',
                  color: 'var(--text-muted)',
                  borderRadius: '50%',
                  width: '28px',
                  height: '28px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
                title="Restart Chat"
              >
                <RotateCcw size={14} />
              </button>

              <button
                onClick={handleCloseModal}
                style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: 'none',
                  color: 'var(--text-muted)',
                  borderRadius: '50%',
                  width: '28px',
                  height: '28px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
                title="Close Assistant"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Chat Messages Body */}
          <div style={{
            flex: 1,
            padding: '16px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            fontSize: '0.86rem'
          }}>
            {messages.map((msg, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  gap: '8px',
                  justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start'
                }}
              >
                {msg.sender === 'bot' && (
                  <div style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    background: 'rgba(34, 197, 94, 0.2)',
                    color: 'var(--secondary-color)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    marginTop: '2px'
                  }}>
                    <Bot size={14} />
                  </div>
                )}

                <div style={{
                  maxWidth: '85%',
                  padding: '12px 14px',
                  borderRadius: msg.sender === 'user' ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                  background: msg.sender === 'user' ? 'var(--secondary-color)' : 'rgba(13, 20, 38, 0.9)',
                  color: msg.sender === 'user' ? '#070A13' : 'var(--text-main)',
                  fontWeight: msg.sender === 'user' ? 700 : 400,
                  border: msg.sender === 'user' ? 'none' : '1px solid var(--border-color)',
                  lineHeight: 1.55,
                  wordBreak: 'break-word',
                  boxShadow: '0 4px 14px rgba(0,0,0,0.2)'
                }}>
                  {msg.sender === 'user' ? msg.text : formatText(msg.text)}

                  {/* Optional Action Button for Bot Answers */}
                  {msg.actionUrl && (
                    <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                      {msg.isExternal ? (
                        <a
                          href={msg.actionUrl}
                          target="_blank"
                          rel="noreferrer"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '6px 14px',
                            background: 'var(--secondary-color)',
                            color: '#070A13',
                            borderRadius: 'var(--radius-md)',
                            fontSize: '0.78rem',
                            fontWeight: 800,
                            textDecoration: 'none'
                          }}
                        >
                          {msg.actionText} <ArrowRight size={14} />
                        </a>
                      ) : (
                        <Link
                          to={msg.actionUrl}
                          onClick={() => setIsOpen(false)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '6px 14px',
                            background: 'var(--secondary-color)',
                            color: '#070A13',
                            borderRadius: 'var(--radius-md)',
                            fontSize: '0.78rem',
                            fontWeight: 800,
                            textDecoration: 'none'
                          }}
                        >
                          {msg.actionText} <ArrowRight size={14} />
                        </Link>
                      )}
                    </div>
                  )}
                </div>

                {msg.sender === 'user' && (
                  <div style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    background: 'rgba(255, 255, 255, 0.1)',
                    color: 'var(--text-light)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    marginTop: '2px'
                  }}>
                    <User size={14} />
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <div style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '50%',
                  background: 'rgba(34, 197, 94, 0.2)',
                  color: 'var(--secondary-color)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Bot size={14} />
                </div>
                <div style={{
                  background: 'rgba(13, 20, 38, 0.9)',
                  padding: '8px 14px',
                  borderRadius: '14px 14px 14px 2px',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-muted)',
                  fontSize: '0.8rem'
                }}>
                  Typing answer...
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Interactive Question Selector Area */}
          <div style={{
            padding: '12px 14px',
            borderTop: '1px solid var(--border-color)',
            background: 'rgba(5, 7, 14, 0.98)',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px'
          }}>

            {/* Category Filter Pills */}
            <div style={{
              display: 'flex',
              gap: '6px',
              overflowX: 'auto',
              paddingBottom: '4px',
              scrollbarWidth: 'none'
            }}>
              {CATEGORIES.map(cat => (
                <button
                  key={cat.key}
                  onClick={() => {
                    setActiveCategory(cat.key);
                    setSearchQuery('');
                  }}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 'var(--radius-full)',
                    border: activeCategory === cat.key ? '1px solid var(--secondary-color)' : '1px solid rgba(255,255,255,0.08)',
                    background: activeCategory === cat.key ? 'rgba(34, 197, 94, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                    color: activeCategory === cat.key ? 'var(--secondary-color)' : 'var(--text-muted)',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.2s'
                  }}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Quick Question Search */}
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder="Search or pick a question..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 12px 7px 30px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  background: 'rgba(255,255,255,0.03)',
                  color: 'var(--text-main)',
                  fontSize: '0.78rem',
                  outline: 'none'
                }}
              />
            </div>

            {/* Selectable Question List */}
            <div style={{
              maxHeight: '130px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              paddingRight: '2px'
            }}>
              {filteredFaqs.length > 0 ? (
                filteredFaqs.map(faq => (
                  <button
                    key={faq.id}
                    onClick={() => handleSelectQuestion(faq)}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 'var(--radius-md)',
                      background: selectedQuestionId === faq.id ? 'rgba(34, 197, 94, 0.12)' : 'rgba(255, 255, 255, 0.04)',
                      border: selectedQuestionId === faq.id ? '1px solid var(--secondary-color)' : '1px solid rgba(255, 255, 255, 0.06)',
                      color: selectedQuestionId === faq.id ? 'var(--secondary-color)' : 'var(--text-light)',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textAlign: 'left',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                      transition: 'all 0.18s ease'
                    }}
                  >
                    <span>{faq.question}</span>
                    <ChevronRight size={14} style={{ flexShrink: 0, opacity: 0.6 }} />
                  </button>
                ))
              ) : (
                <div style={{ padding: '8px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                  No matching questions found. Try another keyword or category!
                </div>
              )}
            </div>

          </div>

        </div>
      )}

    </div>
  );
};

export default AIConsultantWidget;
