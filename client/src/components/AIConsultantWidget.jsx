import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { 
  Sparkles, 
  X, 
  Send, 
  Bot, 
  User, 
  MessageSquare, 
  ChevronDown, 
  Loader2,
  BookOpen,
  ArrowRight,
  HelpCircle
} from 'lucide-react';
import { API_BASE_URL } from '../apiConfig';

const QUICK_PROMPTS = [
  "🎓 Weak grammar, targeting IELTS Band 7.5+",
  "🗣️ Need Spoken English fluency for job interviews",
  "⚡ IELTS exam in 1 month, what course is best?",
  "🏛️ Preparing for Private University Admission Tests"
];

const AIConsultantWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: "Hello! 👋 I'm **Nova AI**, your Senior Academic & Course Consultant. Describe your current English background, exam target, or preparation concerns (e.g. grammar, IELTS target band, timeline) and I will design a personalized study roadmap & recommend the perfect Nova Education course for you!"
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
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
  }, [messages, isOpen]);

  const handleSendMessage = async (customPrompt) => {
    const textToSend = customPrompt || inputText;
    if (!textToSend.trim() || loading) return;

    const userMsg = { sender: 'user', text: textToSend };
    setMessages(prev => [...prev, userMsg]);
    if (!customPrompt) setInputText('');
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/ai/consultant`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: textToSend })
      });

      const data = await response.json();
      if (response.ok && data.reply) {
        setMessages(prev => [...prev, { sender: 'ai', text: data.reply }]);
      } else if (response.status === 429 || data.isTokenLimit) {
        setMessages(prev => [...prev, { 
          sender: 'ai', 
          text: data.reply || "⚠️ **AI Daily Token Limit Reached**\n\nThe AI Academic Advisor has reached its daily usage/token limit for today. Please try again later, or contact our support desk directly via WhatsApp/Call at **01330063423**!" 
        }]);
      } else {
        setMessages(prev => [...prev, { 
          sender: 'ai', 
          text: data.reply || "I'm having trouble analyzing right now. For IELTS Band 7.5+, our **IELTS Regular Program (8,490 BDT)** or **IELTS Crash Course (5,990 BDT)** is recommended. For core grammar, consider our **Spoken & Basic English Foundation Course (3,490 BDT)**!" 
        }]);
      }
    } catch (err) {
      console.error('AI Consultant fetch error:', err);
      setMessages(prev => [...prev, { 
        sender: 'ai', 
        text: "⚠️ **Service Temporarily Busy**\n\nPlease try again later or contact our team directly via WhatsApp/Call at **01330063423**." 
      }]);
    } finally {
      setLoading(false);
    }
  };

  // Simple formatter helper for bold & linebreaks
  const formatText = (text) => {
    if (!text) return '';
    
    // Process markdown headers and bold
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      let formattedLine = line;
      
      // Replace **text** with <strong>text</strong>
      const parts = formattedLine.split(/(\*\*.*?\*\*)/g);
      const renderedParts = parts.map((part, pIdx) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={pIdx} style={{ color: 'var(--secondary-color)', fontWeight: 800 }}>{part.slice(2, -2)}</strong>;
        }
        return part;
      });

      if (line.startsWith('### ') || line.startsWith('## ')) {
        return <div key={idx} style={{ fontWeight: 800, fontSize: '0.92rem', color: '#F59E0B', marginTop: '10px', marginBottom: '4px' }}>{line.replace(/^#+\s*/, '')}</div>;
      }
      if (line.startsWith('* ') || line.startsWith('- ')) {
        return <div key={idx} style={{ paddingLeft: '12px', fontSize: '0.85rem', marginBottom: '3px', position: 'relative' }}>• {renderedParts}</div>;
      }

      return <div key={idx} style={{ marginBottom: line.trim() === '' ? '6px' : '3px' }}>{renderedParts}</div>;
    });
  };

  return (
    <div className="ai-consultant-widget-container" style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999, fontFamily: 'var(--font-main, sans-serif)' }}>

      {/* ==========================================
          FLOATING ACTION WIDGET BUTTON
         ========================================== */}
      {!isOpen && (
        <button
          onClick={handleOpenModal}
          style={{
            background: 'linear-gradient(135deg, rgba(13, 20, 38, 0.98) 0%, rgba(7, 10, 19, 0.99) 100%)',
            border: '1.5px solid var(--secondary-color)',
            boxShadow: '0 4px 20px rgba(34, 197, 94, 0.35)',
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
          title="✨ AI Academic Advisor"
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
              <Sparkles size={18} />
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
              ✨ AI Academic Advisor
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--secondary-color)', fontWeight: 600 }}>
              Online • Free Course Consultation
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
            width: '380px',
            maxWidth: 'calc(100vw - 32px)',
            height: '540px',
            maxHeight: 'calc(100vh - 40px)',
            background: 'rgba(7, 10, 19, 0.95)',
            backdropFilter: 'blur(16px)',
            border: '1.5px solid var(--border-color)',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6), 0 0 35px rgba(34, 197, 94, 0.2)',
            borderRadius: 'var(--radius-xl)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}
        >

          {/* Modal Header */}
          <div style={{
            padding: '16px 20px',
            background: 'linear-gradient(135deg, rgba(13, 20, 38, 0.9) 0%, rgba(21, 128, 61, 0.25) 100%)',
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
                  Nova AI Academic Consultant
                </h4>
                <div style={{ fontSize: '0.73rem', color: 'var(--secondary-color)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22C55E' }}></span> Powered by GROQ LLaMA 3.3 70B
                </div>
              </div>
            </div>

            <button
              onClick={handleCloseModal}
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: 'none',
                color: 'var(--text-muted)',
                borderRadius: '50%',
                width: '30px',
                height: '30px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              title="Close Advisor"
            >
              <X size={18} />
            </button>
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
                {msg.sender === 'ai' && (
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
                  maxWidth: '82%',
                  padding: '12px 14px',
                  borderRadius: msg.sender === 'user' ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                  background: msg.sender === 'user' ? 'var(--secondary-color)' : 'rgba(13, 20, 38, 0.85)',
                  color: msg.sender === 'user' ? '#070A13' : 'var(--text-main)',
                  fontWeight: msg.sender === 'user' ? 700 : 400,
                  border: msg.sender === 'user' ? 'none' : '1px solid var(--border-color)',
                  lineHeight: 1.55,
                  wordBreak: 'break-word'
                }}>
                  {msg.sender === 'user' ? msg.text : formatText(msg.text)}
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

            {loading && (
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
                  background: 'rgba(13, 20, 38, 0.85)',
                  padding: '10px 14px',
                  borderRadius: '14px 14px 14px 2px',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '0.82rem'
                }}>
                  <Loader2 size={14} className="spin" /> Analyzing your background &amp; matching courses...
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggestion Chips (Shown if messages length <= 2) */}
          {messages.length <= 2 && (
            <div style={{ padding: '0 16px 12px 16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Quick Consultation Prompts:</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {QUICK_PROMPTS.map((prompt, pIdx) => (
                  <button
                    key={pIdx}
                    onClick={() => handleSendMessage(prompt)}
                    style={{
                      padding: '5px 10px',
                      borderRadius: 'var(--radius-md)',
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid var(--border-color)',
                      color: 'var(--text-light)',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.2s'
                    }}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Footer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            style={{
              padding: '12px 16px',
              borderTop: '1px solid var(--border-color)',
              background: 'rgba(5, 7, 14, 0.95)',
              display: 'flex',
              gap: '8px',
              alignItems: 'center'
            }}
          >
            <input
              type="text"
              placeholder="Type your background, goal, or question..."
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              disabled={loading}
              style={{
                flex: 1,
                padding: '10px 14px',
                borderRadius: 'var(--radius-full)',
                border: '1px solid var(--border-color)',
                background: 'rgba(255, 255, 255, 0.03)',
                color: 'var(--text-main)',
                fontSize: '0.85rem'
              }}
            />

            <button
              type="submit"
              disabled={!inputText.trim() || loading}
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                background: inputText.trim() && !loading ? 'var(--secondary-color)' : 'rgba(255, 255, 255, 0.1)',
                border: 'none',
                color: inputText.trim() && !loading ? '#070A13' : 'var(--text-muted)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: inputText.trim() && !loading ? 'pointer' : 'default',
                transition: 'all 0.2s'
              }}
            >
              <Send size={16} />
            </button>
          </form>

        </div>
      )}

    </div>
  );
};

export default AIConsultantWidget;
