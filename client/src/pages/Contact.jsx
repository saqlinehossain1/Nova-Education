import React, { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { API_BASE_URL } from '../apiConfig';
import { 
  Mail, 
  Phone, 
  MessageSquare, 
  Clock, 
  ShieldCheck, 
  Lock, 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  ChevronDown, 
  ChevronUp, 
  Users, 
  HelpCircle,
  ExternalLink,
  Sparkles,
  UserCheck
} from 'lucide-react';

const FAQItem = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div 
      className={`faq-item ${isOpen ? 'active' : ''}`} 
      style={{ 
        border: '1px solid var(--border-color)', 
        borderRadius: 'var(--radius-md)', 
        margin: '12px 0', 
        background: 'var(--bg-card)',
        overflow: 'hidden',
        transition: 'all 0.3s ease'
      }}
    >
      <div 
        className="faq-header" 
        onClick={() => setIsOpen(!isOpen)} 
        style={{ 
          padding: '18px 22px', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          cursor: 'pointer',
          userSelect: 'none'
        }}
      >
        <span style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--text-main)' }}>{question}</span>
        {isOpen ? (
          <ChevronUp size={20} style={{ color: 'var(--secondary-color)' }} />
        ) : (
          <ChevronDown size={20} style={{ color: 'var(--text-muted)' }} />
        )}
      </div>
      {isOpen && (
        <div 
          className="faq-content" 
          style={{ 
            padding: '0 22px 20px 22px', 
            color: 'var(--text-muted)', 
            fontSize: '0.95rem', 
            borderTop: '1px solid rgba(34, 197, 94, 0.1)', 
            paddingTop: '14px',
            lineHeight: 1.6
          }}
        >
          <p style={{ margin: 0 }}>{answer}</p>
        </div>
      )}
    </div>
  );
};

const Contact = () => {
  const { user } = useContext(AuthContext);

  return (
    <div className="contact-page" style={{ minHeight: '85vh', paddingBottom: '80px' }}>
      {/* Header Section */}
      <section 
        className="contact-hero" 
        style={{ 
          padding: '115px 20px 40px 20px', 
          textAlign: 'center', 
          position: 'relative',
          background: 'radial-gradient(circle at 50% 0%, rgba(34, 197, 94, 0.12) 0%, rgba(7, 10, 19, 0) 75%)'
        }}
      >
        <div className="container" style={{ maxWidth: '900px', margin: '0 auto' }}>
          <div 
            className="contact-hero-badge"
            style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '8px', 
              padding: '6px 16px', 
              borderRadius: 'var(--radius-full)', 
              background: 'var(--primary-light)', 
              border: '1px solid var(--border-color)', 
              color: 'var(--secondary-color)', 
              fontSize: '0.85rem', 
              fontWeight: 600, 
              marginBottom: '20px' 
            }}
          >
            <Sparkles size={16} /> Nova Support Desk & Help Center
          </div>

          <h1 
            style={{ 
              fontSize: 'clamp(2rem, 5vw, 3rem)', 
              fontWeight: 800, 
              marginBottom: '16px', 
              letterSpacing: '-0.02em',
              background: 'linear-gradient(135deg, #FFFFFF 0%, #A7F3D0 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            How Can We Assist You Today?
          </h1>

          <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)', maxWidth: '680px', margin: '0 auto', lineHeight: 1.6 }}>
            Whether you need help recovering account access, inquiring about admissions courses, or connecting with coordinators, our dedicated support team is here to help.
          </p>
        </div>
      </section>

      {/* Main Container */}
      <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px' }}>
        
        {/* Quick Contact Cards */}
        <div 
          style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', 
            gap: '20px', 
            marginBottom: '40px' 
          }}
        >
          {/* Card 1: Email */}
          <div 
            style={{ 
              background: 'var(--bg-card)', 
              border: '1px solid var(--border-color)', 
              borderRadius: 'var(--radius-lg)', 
              padding: '24px', 
              display: 'flex', 
              flexDirection: 'column', 
              gap: '12px',
              transition: 'transform 0.3s ease, border-color 0.3s ease',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <div 
              style={{ 
                width: '48px', 
                height: '48px', 
                borderRadius: 'var(--radius-md)', 
                background: 'rgba(34, 197, 94, 0.12)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                color: 'var(--secondary-color)'
              }}
            >
              <Mail size={24} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 4px 0' }}>Email Coordinator</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: '0 0 12px 0' }}>
                Direct email to our lead administrative team.
              </p>
              <a 
                href="mailto:novaedu.bd@gmail.com" 
                style={{ 
                  color: 'var(--secondary-color)', 
                  fontWeight: 600, 
                  textDecoration: 'none', 
                  fontSize: '0.95rem',
                  wordBreak: 'break-all'
                }}
              >
                novaedu.bd@gmail.com
              </a>
            </div>
          </div>

          {/* Card 2: Phone */}
          <div 
            style={{ 
              background: 'var(--bg-card)', 
              border: '1px solid var(--border-color)', 
              borderRadius: 'var(--radius-lg)', 
              padding: '24px', 
              display: 'flex', 
              flexDirection: 'column', 
              gap: '12px',
              transition: 'transform 0.3s ease, border-color 0.3s ease',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <div 
              style={{ 
                width: '48px', 
                height: '48px', 
                borderRadius: 'var(--radius-md)', 
                background: 'rgba(34, 197, 94, 0.12)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                color: 'var(--secondary-color)'
              }}
            >
              <Phone size={24} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 4px 0' }}>Official Phone Helpline</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: '0 0 12px 0' }}>
                Sunday to Thursday (9:00 AM - 8:00 PM).
              </p>
              <a 
                href="tel:01330063423" 
                style={{ 
                  color: 'var(--secondary-color)', 
                  fontWeight: 600, 
                  textDecoration: 'none', 
                  fontSize: '0.95rem' 
                }}
              >
                01330063423
              </a>
            </div>
          </div>

          {/* Card 3: Direct WhatsApp Support */}
          <div 
            style={{ 
              background: 'var(--bg-card)', 
              border: '1px solid var(--border-color)', 
              borderRadius: 'var(--radius-lg)', 
              padding: '24px', 
              display: 'flex', 
              flexDirection: 'column', 
              gap: '12px',
              transition: 'transform 0.3s ease, border-color 0.3s ease',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <div 
              style={{ 
                width: '48px', 
                height: '48px', 
                borderRadius: 'var(--radius-md)', 
                background: 'rgba(34, 197, 94, 0.12)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                color: '#22C55E'
              }}
            >
              <MessageSquare size={24} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 4px 0' }}>Direct WhatsApp Help Desk</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: '0 0 12px 0' }}>
                Instant support for payment & quick queries.
              </p>
              <a 
                href="https://wa.me/8801330063423" 
                target="_blank" 
                rel="noopener noreferrer" 
                style={{ 
                  color: '#22C55E', 
                  fontWeight: 600, 
                  textDecoration: 'none', 
                  fontSize: '0.95rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                Chat on WhatsApp <ExternalLink size={14} />
              </a>
            </div>
          </div>

          {/* Card 4: Response Guarantee */}
          <div 
            style={{ 
              background: 'var(--bg-card)', 
              border: '1px solid var(--border-color)', 
              borderRadius: 'var(--radius-lg)', 
              padding: '24px', 
              display: 'flex', 
              flexDirection: 'column', 
              gap: '12px',
              transition: 'transform 0.3s ease, border-color 0.3s ease',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <div 
              style={{ 
                width: '48px', 
                height: '48px', 
                borderRadius: 'var(--radius-md)', 
                background: 'rgba(245, 158, 11, 0.12)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                color: 'var(--cta-color)'
              }}
            >
              <Clock size={24} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 4px 0' }}>Response Window</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: '0 0 12px 0' }}>
                All ticket queries answered within 24 hours guaranteed.
              </p>
              <span style={{ color: 'var(--cta-color)', fontWeight: 600, fontSize: '0.9rem' }}>
                Fast Track Support
              </span>
            </div>
          </div>
        </div>

        {/* ========================================================== */}
        {/* CONDITIONAL WHATSAPP COMMUNITY SECTION (USER AUTH DEPENDENT) */}
        {/* ========================================================== */}
        <div style={{ marginBottom: '48px' }}>
          {user ? (
            /* UNLOCKED FOR LOGGED IN USERS (STUDENTS & TEACHERS) */
            <div 
              className="whatsapp-community-card"
              style={{ 
                background: 'linear-gradient(135deg, rgba(13, 20, 38, 0.9) 0%, rgba(21, 128, 61, 0.25) 100%)', 
                border: '1.5px solid var(--secondary-color)', 
                borderRadius: 'var(--radius-xl)', 
                padding: '36px',
                position: 'relative',
                boxShadow: 'var(--shadow-glow-emerald)',
                overflow: 'hidden'
              }}
            >
              {/* Background ambient glow circle */}
              <div 
                style={{ 
                  position: 'absolute', 
                  top: '-50px', 
                  right: '-50px', 
                  width: '200px', 
                  height: '200px', 
                  borderRadius: '50%', 
                  background: 'rgba(34, 197, 94, 0.15)', 
                  filter: 'blur(40px)', 
                  pointerEvents: 'none' 
                }} 
              />

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ flex: '1 1 320px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px', flexWrap: 'wrap' }}>
                    <span 
                      style={{ 
                        background: 'rgba(34, 197, 94, 0.2)', 
                        color: '#4ADE80', 
                        border: '1px solid rgba(34, 197, 94, 0.4)', 
                        padding: '4px 12px', 
                        borderRadius: 'var(--radius-full)', 
                        fontSize: '0.8rem', 
                        fontWeight: 700,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      <UserCheck size={14} /> Verified Member Access
                    </span>
                    <span 
                      style={{ 
                        background: 'rgba(255, 255, 255, 0.08)', 
                        color: 'var(--text-muted)', 
                        padding: '4px 12px', 
                        borderRadius: 'var(--radius-full)', 
                        fontSize: '0.8rem', 
                        fontWeight: 600,
                        textTransform: 'capitalize'
                      }}
                    >
                      Role: {user.role || 'Member'}
                    </span>
                  </div>

                  <h2 style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0 0 12px 0', color: 'var(--text-main)' }}>
                    Official Nova Education WhatsApp Community
                  </h2>

                  <p style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: 1.6, margin: '0 0 20px 0' }}>
                    Welcome, <strong style={{ color: 'var(--text-main)' }}>{user.name}</strong>! As an authenticated member of Nova Education, you have exclusive access to join our official WhatsApp Community channel. Stay updated with routine announcements, exam notifications, and direct discussions.
                  </p>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginBottom: '24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem', color: 'var(--text-main)' }}>
                      <CheckCircle2 size={16} style={{ color: 'var(--secondary-color)', flexShrink: 0 }} />
                      <span>Live Batch & Exam Schedules</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem', color: 'var(--text-main)' }}>
                      <CheckCircle2 size={16} style={{ color: 'var(--secondary-color)', flexShrink: 0 }} />
                      <span>Direct Instructor Support</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem', color: 'var(--text-main)' }}>
                      <CheckCircle2 size={16} style={{ color: 'var(--secondary-color)', flexShrink: 0 }} />
                      <span>Exclusive Peer Study Discussions</span>
                    </div>
                  </div>
                </div>

                {/* Right Join Action Button */}
                <div className="whatsapp-community-card-actions" style={{ flex: '0 0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                  <a 
                    href="https://chat.whatsapp.com/G5nNovaEduCommunityLinkSample" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="btn btn-primary"
                    style={{ 
                      background: 'linear-gradient(135deg, #22C55E 0%, #16A34A 100%)', 
                      color: '#FFFFFF', 
                      padding: '16px 32px', 
                      borderRadius: 'var(--radius-lg)', 
                      fontWeight: 700, 
                      fontSize: '1.05rem', 
                      textDecoration: 'none', 
                      display: 'inline-flex', 
                      alignItems: 'center', 
                      gap: '10px',
                      boxShadow: '0 4px 20px rgba(34, 197, 94, 0.4)',
                      transition: 'transform 0.2s ease, box-shadow 0.2s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 6px 25px rgba(34, 197, 94, 0.6)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 4px 20px rgba(34, 197, 94, 0.4)';
                    }}
                  >
                    <MessageSquare size={22} />
                    Join WhatsApp Community
                    <ExternalLink size={16} />
                  </a>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Official & Confidential • Members Only
                  </span>
                </div>
              </div>
            </div>
          ) : (
            /* LOCKED FOR NON-LOGGED IN VISITORS */
            <div 
              className="whatsapp-community-card"
              style={{ 
                background: 'var(--bg-card)', 
                border: '1px dashed var(--border-color)', 
                borderRadius: 'var(--radius-xl)', 
                padding: '32px 28px',
                textAlign: 'center',
                position: 'relative'
              }}
            >
              <div 
                style={{ 
                  width: '56px', 
                  height: '56px', 
                  borderRadius: '50%', 
                  background: 'rgba(245, 158, 11, 0.15)', 
                  color: 'var(--cta-color)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  margin: '0 auto 16px auto' 
                }}
              >
                <Lock size={28} />
              </div>

              <h2 style={{ fontSize: '1.4rem', fontWeight: 700, margin: '0 0 10px 0' }}>
                Exclusive WhatsApp Community for Students & Teachers
              </h2>

              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', maxWidth: '650px', margin: '0 auto 20px auto', lineHeight: 1.6 }}>
                The official Nova Education WhatsApp Community is restricted to enrolled students and registered teachers. To access the community invite link and join batch discussion groups, please log in to your account.
              </p>

              <div className="whatsapp-community-card-actions" style={{ display: 'inline-flex', gap: '14px', flexWrap: 'wrap', justifyContent: 'center' }}>
                <Link 
                  to="/login" 
                  style={{ 
                    background: 'var(--secondary-color)', 
                    color: '#070A13', 
                    padding: '12px 24px', 
                    borderRadius: 'var(--radius-md)', 
                    fontWeight: 700, 
                    fontSize: '0.95rem', 
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <UserCheck size={18} />
                  Sign In to Join WhatsApp Community
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Support Form & Information Grid */}
        <div className="contact-main-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '32px', marginBottom: '60px' }}>
          
          {/* Left Column: Direct Support & Contact Instructions (Replaces Spam Form) */}
          <div 
            className="contact-instruction-box"
            style={{ 
              background: 'var(--bg-card)', 
              border: '1px solid var(--border-color)', 
              borderRadius: 'var(--radius-xl)', 
              padding: '32px',
              boxShadow: 'var(--shadow-md)',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px'
            }}
          >
            <div>
              <div 
                style={{ 
                  display: 'inline-flex', 
                  alignItems: 'center', 
                  gap: '8px', 
                  padding: '4px 12px', 
                  borderRadius: 'var(--radius-full)', 
                  background: 'rgba(34, 197, 94, 0.12)', 
                  color: 'var(--secondary-color)', 
                  fontSize: '0.8rem', 
                  fontWeight: 700,
                  marginBottom: '12px'
                }}
              >
                <ShieldCheck size={14} /> Official Support Channels
              </div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Mail size={22} style={{ color: 'var(--secondary-color)' }} />
                Direct Inquiry Instructions
              </h2>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>
                To ensure fast response times and keep our support channel secure from automated spam, please use our official direct contact methods below:
              </p>
            </div>

            {/* Instruction Option 1: Official Email */}
            <div 
              style={{ 
                background: 'rgba(7, 10, 19, 0.7)', 
                border: '1px solid var(--border-color)', 
                borderRadius: 'var(--radius-lg)', 
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Mail size={18} style={{ color: 'var(--secondary-color)' }} />
                  Option 1: Email Support Team
                </span>
                <span style={{ fontSize: '0.78rem', background: 'rgba(34, 197, 94, 0.15)', color: 'var(--secondary-color)', padding: '2px 8px', borderRadius: 'var(--radius-sm)', fontWeight: 600 }}>
                  24h Response
                </span>
              </div>

              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>
                Send your query directly to our administrative inbox. Please include your <strong>Full Name</strong>, <strong>Registered Email / Student ID</strong>, and a description of your query (e.g. Password Reset, Enrollment, Technical Issue).
              </p>

              <div 
                className="contact-instruction-code-bar"
                style={{ 
                  background: 'rgba(0, 0, 0, 0.4)', 
                  border: '1px dashed rgba(34, 197, 94, 0.3)', 
                  borderRadius: 'var(--radius-md)', 
                  padding: '12px 16px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  gap: '12px',
                  flexWrap: 'wrap'
                }}
              >
                <code style={{ color: 'var(--secondary-color)', fontSize: '0.95rem', fontWeight: 600, fontFamily: 'monospace', wordBreak: 'break-all' }}>
                  novaedu.bd@gmail.com
                </code>
                <a 
                  href="mailto:novaedu.bd@gmail.com?subject=Nova%20Education%20Support%20Query&body=Full%20Name:%20%0ARegistered%20Email%20/%20Phone:%20%0AQuery%20Topic:%20[Password%20Reset%20/%20Enrollment%20/%20Other]%0A%0ADetails:%20" 
                  style={{ 
                    background: 'var(--secondary-color)', 
                    color: '#070A13', 
                    padding: '6px 14px', 
                    borderRadius: 'var(--radius-md)', 
                    fontWeight: 700, 
                    fontSize: '0.85rem', 
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  Open Email App <ExternalLink size={14} />
                </a>
              </div>
            </div>

            {/* Instruction Option 2: Direct WhatsApp Chat */}
            <div 
              style={{ 
                background: 'rgba(7, 10, 19, 0.7)', 
                border: '1px solid var(--border-color)', 
                borderRadius: 'var(--radius-lg)', 
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <MessageSquare size={18} style={{ color: '#22C55E' }} />
                  Option 2: Direct WhatsApp Message
                </span>
                <span style={{ fontSize: '0.78rem', background: 'rgba(34, 197, 94, 0.15)', color: '#22C55E', padding: '2px 8px', borderRadius: 'var(--radius-sm)', fontWeight: 600 }}>
                  Fastest Response
                </span>
              </div>

              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>
                For urgent account recovery, payment verification, or immediate course questions, message our support coordinator directly on WhatsApp.
              </p>

              <div 
                className="contact-instruction-code-bar"
                style={{ 
                  background: 'rgba(0, 0, 0, 0.4)', 
                  border: '1px dashed rgba(34, 197, 94, 0.3)', 
                  borderRadius: 'var(--radius-md)', 
                  padding: '12px 16px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  gap: '12px',
                  flexWrap: 'wrap'
                }}
              >
                <span style={{ color: '#22C55E', fontSize: '0.95rem', fontWeight: 600 }}>
                  WhatsApp: 01330063423
                </span>
                <a 
                  href="https://wa.me/8801330063423?text=Hello%20Nova%20Education,%20I%20have%20a%20support%20query:" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  style={{ 
                    background: '#22C55E', 
                    color: '#FFFFFF', 
                    padding: '6px 14px', 
                    borderRadius: 'var(--radius-md)', 
                    fontWeight: 700, 
                    fontSize: '0.85rem', 
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  Send WhatsApp Message <ExternalLink size={14} />
                </a>
              </div>
            </div>

            {/* Instruction Option 3: Direct Phone Call */}
            <div 
              style={{ 
                background: 'rgba(7, 10, 19, 0.7)', 
                border: '1px solid var(--border-color)', 
                borderRadius: 'var(--radius-lg)', 
                padding: '16px 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Phone size={18} style={{ color: 'var(--secondary-color)' }} />
                <div>
                  <strong style={{ display: 'block', fontSize: '0.9rem', color: 'var(--text-main)' }}>Phone Support Helpline</strong>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Sun - Thu (9:00 AM - 8:00 PM)</span>
                </div>
              </div>
              <a 
                href="tel:01330063423" 
                style={{ 
                  color: 'var(--secondary-color)', 
                  fontWeight: 700, 
                  textDecoration: 'none',
                  fontSize: '0.95rem'
                }}
              >
                01330063423
              </a>
            </div>

          </div>

          {/* Right Column: Office Location & Quick Assistance Info */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Center Info Box */}
            <div 
              style={{ 
                background: 'var(--bg-card)', 
                border: '1px solid var(--border-color)', 
                borderRadius: 'var(--radius-xl)', 
                padding: '28px' 
              }}
            >
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldCheck size={20} style={{ color: 'var(--secondary-color)' }} />
                Administrative & Academic Support
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '0.95rem', color: 'var(--text-muted)' }}>
                <div>
                  <strong style={{ color: 'var(--text-main)', display: 'block', marginBottom: '4px' }}>
                    Student Password Reset Assistance
                  </strong>
                  If you lost access to your student email or forgot your account password, select "Forgot Password" in the support query form above, or send an email from your registered address to <a href="mailto:novaedu.bd@gmail.com" style={{ color: 'var(--secondary-color)' }}>novaedu.bd@gmail.com</a>.
                </div>

                <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '14px' }}>
                  <strong style={{ color: 'var(--text-main)', display: 'block', marginBottom: '4px' }}>
                    Parent Consultation & Target Guidance
                  </strong>
                  Parents looking for progress reports, batch information, or target university counseling are welcome to reach out directly through our dedicated <Link to="/parent" style={{ color: 'var(--secondary-color)', fontWeight: 600 }}>Parent Portal</Link> or helpline.
                </div>

                <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '14px' }}>
                  <strong style={{ color: 'var(--text-main)', display: 'block', marginBottom: '4px' }}>
                    Nova Learning Center
                  </strong>
                  Dhaka, Bangladesh.<br />
                  Helpline: <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>01330063423</span>
                </div>
              </div>
            </div>

            {/* Social Connection Card */}
            <div 
              style={{ 
                background: 'var(--bg-card)', 
                border: '1px solid var(--border-color)', 
                borderRadius: 'var(--radius-xl)', 
                padding: '24px' 
              }}
            >
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 12px 0' }}>
                Official Social Channels
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: '0 0 16px 0' }}>
                Follow Nova Education for live announcements, result releases, and free masterclasses.
              </p>
              
              <div style={{ display: 'flex', gap: '12px' }}>
                <a 
                  href="https://www.facebook.com/profile.php?id=61591710370949" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  style={{ 
                    flex: 1, 
                    padding: '10px 14px', 
                    borderRadius: 'var(--radius-md)', 
                    background: 'rgba(255,255,255,0.05)', 
                    border: '1px solid var(--border-color)', 
                    color: 'var(--text-main)', 
                    textDecoration: 'none', 
                    fontSize: '0.85rem', 
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  Facebook <ExternalLink size={14} />
                </a>

                <a 
                  href="https://www.instagram.com/education_nova/" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  style={{ 
                    flex: 1, 
                    padding: '10px 14px', 
                    borderRadius: 'var(--radius-md)', 
                    background: 'rgba(255,255,255,0.05)', 
                    border: '1px solid var(--border-color)', 
                    color: 'var(--text-main)', 
                    textDecoration: 'none', 
                    fontSize: '0.85rem', 
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  Instagram <ExternalLink size={14} />
                </a>
              </div>
            </div>

          </div>
        </div>

        {/* FAQ Section */}
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0 0 8px 0', display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
              <HelpCircle size={24} style={{ color: 'var(--secondary-color)' }} />
              Frequently Asked Support Questions
            </h2>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>
              Quick answers to common queries regarding account recovery, support hours, and enrollment.
            </p>
          </div>

          <FAQItem 
            question="How can I recover my student account or reset my password?" 
            answer="If you forget your password or need account credentials reset, submit a query via the form above under 'Forgot Password / Account Reset'. Alternatively, email novaedu.bd@gmail.com or call our hotline (01330063423) with your registered email and Roll Number for swift verification."
          />

          <FAQItem 
            question="Who is eligible to join the official Nova Education WhatsApp Community?" 
            answer="The official Nova Education WhatsApp channel is exclusively accessible to enrolled students and registered instructors. Once logged into your account, a private, auto-verified invitation link will appear dynamically on this Contact page."
          />

          <FAQItem 
            question="What are Nova Education's support response times and helpline hours?" 
            answer="Our support desk processes tickets and web queries within 24 hours. For instant live assistance during class hours, students can call our dedicated phone line (01330063423) or utilize direct WhatsApp chat support."
          />

          <FAQItem 
            question="How can parents monitor attendance, live class reports, and test scores?" 
            answer="Parents can visit our dedicated Parent Portal link, enter the student's unique Roll ID (e.g. NOVA-1002) or phone number, and instantly view live attendance logs, completed session hours, and upcoming exam schedules."
          />

          <FAQItem 
            question="How do Free Evaluation Diagnostic Tests work?" 
            answer="Free diagnostic modules allow prospective students to test their English / Academic proficiency in a timed environment. Results and band score predictions are computed automatically. Each test has a 10-day retake cooldown period to ensure authentic practice."
          />
        </div>

      </div>
    </div>
  );
};

export default Contact;
