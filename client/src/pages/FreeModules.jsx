import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { API_BASE_URL } from '../apiConfig';
import { 
  Zap, 
  CheckCircle2, 
  Clock, 
  GraduationCap, 
  BookOpen, 
  MessageSquare, 
  Sparkles, 
  ArrowRight,
  Award,
  FileText,
  User,
  Mail,
  Phone,
  Target,
  X
} from 'lucide-react';

const FreeModules = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [freeCourses, setFreeCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  
  // Student Information Modal state before taking test
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [selectedTest, setSelectedTest] = useState(null);
  const [candidateInfo, setCandidateInfo] = useState({
    name: '',
    email: '',
    phone: '',
    targetGoal: 'IELTS Target Band 7.0+'
  });

  useEffect(() => {
    if (user) {
      setCandidateInfo({
        name: user.name || '',
        email: user.email || '',
        phone: user.phoneNumber || '',
        targetGoal: 'IELTS Target Band 7.0+'
      });
    }
  }, [user]);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/courses`);
        if (response.ok) {
          const data = await response.json();
          const free = data.filter(c => c.price === 0);
          setFreeCourses(free);
        }
      } catch (err) {
        console.error('Error fetching free tests:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  const handleTakeTestClick = (testModule) => {
    setSelectedTest(testModule);
    setShowInfoModal(true);
  };

  const handleProceedToTest = (e) => {
    e.preventDefault();
    setShowInfoModal(false);
    
    // Determine test slug
    const isIelts = selectedTest?.title?.toLowerCase().includes('ielts') ?? true;
    const testSlug = isIelts ? 'ielts-evaluation' : 'university-mock';

    navigate(`/take-test/${testSlug}`, {
      state: {
        studentInfo: candidateInfo,
        selectedTest: selectedTest
      }
    });
  };

  const getModuleIcon = (title) => {
    const t = title.toLowerCase();
    if (t.includes('ielts') || t.includes('english')) return <MessageSquare size={36} style={{ color: 'var(--secondary-color)' }} />;
    if (t.includes('university') || t.includes('admission')) return <GraduationCap size={36} style={{ color: 'var(--cta-color)' }} />;
    return <BookOpen size={36} style={{ color: 'var(--accent-color)' }} />;
  };

  const filteredModules = freeCourses.filter(c => {
    if (activeTab === 'ielts') return c.title.toLowerCase().includes('ielts');
    if (activeTab === 'university') return c.title.toLowerCase().includes('university') || c.title.toLowerCase().includes('admission');
    return true;
  });

  return (
    <main style={{ minHeight: '85vh', paddingTop: '120px', paddingBottom: '80px' }}>
      <div className="container">
        
        {/* Header Section */}
        <div style={{ textAlign: 'center', maxWidth: '840px', margin: '0 auto 48px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(34, 197, 94, 0.1)',
            border: '1px solid var(--border-color)',
            padding: '6px 16px',
            borderRadius: 'var(--radius-full)',
            color: 'var(--secondary-color)',
            fontSize: '0.85rem',
            fontWeight: 600,
            marginBottom: '20px'
          }}>
            <Zap size={16} /> Instant Diagnostic Placement & Readiness Evaluation
          </div>

          <h1 className="section-title" style={{ fontSize: '3rem', marginBottom: '16px' }}>
            Free <span>Evaluation & Placement Tests</span>
          </h1>

          <p className="section-subtitle" style={{ fontSize: '1.08rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
            Evaluate your current English level and test readiness with zero cost. Take our timed Pre-IELTS Evaluation Assessment or University Entrance Mock Exam to discover your personalized preparation track.
          </p>

          {/* Filter Tabs */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '32px', flexWrap: 'wrap' }}>
            {[
              { id: 'all', label: 'All Placement Tests' },
              { id: 'ielts', label: 'Pre-IELTS Evaluation' },
              { id: 'university', label: 'University Admission Mocks' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '10px 24px',
                  borderRadius: 'var(--radius-full)',
                  border: '1px solid var(--border-color)',
                  background: activeTab === tab.id ? 'var(--secondary-color)' : 'var(--bg-card)',
                  color: activeTab === tab.id ? '#070A13' : 'var(--text-main)',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Free Evaluation Tests Cards Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
            Loading diagnostic evaluation tests...
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: filteredModules.length === 1 ? '1fr' : 'repeat(auto-fit, minmax(360px, 1fr))', gap: '32px', marginBottom: '64px' }}>
            {filteredModules.map((module) => (
              <div 
                key={module._id}
                className="glass-panel"
                style={{
                  padding: '36px',
                  borderRadius: 'var(--radius-xl)',
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  border: '1.5px solid var(--border-color)',
                  background: 'var(--bg-card)',
                  boxShadow: 'var(--shadow-md)'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
                    <div style={{
                      width: '64px',
                      height: '64px',
                      borderRadius: 'var(--radius-md)',
                      background: 'rgba(34, 197, 94, 0.1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '1px solid var(--border-color)'
                    }}>
                      {getModuleIcon(module.title)}
                    </div>
                    <span style={{
                      background: 'rgba(34, 197, 94, 0.15)',
                      color: 'var(--secondary-color)',
                      border: '1px solid rgba(34, 197, 94, 0.3)',
                      padding: '4px 14px',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '0.75rem',
                      fontWeight: 800,
                      textTransform: 'uppercase'
                    }}>
                      Free Evaluation
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '12px', color: 'var(--text-main)' }}>
                    {module.title}
                  </h3>
                  
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '24px', lineHeight: 1.6 }}>
                    {module.description}
                  </p>

                  {/* Included Sections */}
                  {(() => {
                    const syllabusItems = (module.syllabus && module.syllabus.length > 0) 
                      ? module.syllabus 
                      : [
                          "Core Placement Diagnostic Section",
                          "Grammar & Analytical Reasoning Test",
                          "Real-Time Score & Performance Breakdown"
                        ];
                    
                    return (
                      <div style={{ marginBottom: '24px', background: 'rgba(255, 255, 255, 0.02)', padding: '18px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                        <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', color: 'var(--text-light)', fontWeight: 700, marginBottom: '10px' }}>
                          Test Modules & Format
                        </div>
                        <ul style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {syllabusItems.map((item, idx) => (
                            <li key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem', color: 'var(--text-main)' }}>
                              <CheckCircle2 size={16} style={{ color: 'var(--secondary-color)', flexShrink: 0 }} />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })()}

                  {/* Features badges */}
                  {(() => {
                    const featurePills = (module.features && module.features.length > 0)
                      ? module.features
                      : [
                          `Duration: ${module.duration || (module.timeLimitMinutes ? `${module.timeLimitMinutes} Mins` : 'Free & Self-paced')}`,
                          `Questions: ${module.testQuestions?.length || 5} Interactive Questions`
                        ];

                    return (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '28px' }}>
                        {featurePills.map((feat, idx) => (
                          <span key={idx} style={{ fontSize: '0.78rem', background: 'rgba(34, 197, 94, 0.06)', color: 'var(--text-muted)', padding: '4px 10px', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(34, 197, 94, 0.12)' }}>
                            {feat}
                          </span>
                        ))}
                      </div>
                    );
                  })()}
                </div>

                {/* Footer Action: Take the Test */}
                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-light)', textTransform: 'uppercase' }}>Assessment Cost</div>
                    <div style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--secondary-color)' }}>FREE</div>
                  </div>

                  <button 
                    onClick={() => handleTakeTestClick(module)}
                    className="btn btn-cta"
                    style={{ padding: '12px 28px', fontWeight: 800, fontSize: '0.95rem', borderRadius: 'var(--radius-md)' }}
                  >
                    Take the Test <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Info Banner on how the test evaluation works */}
        <div className="glass-panel" style={{ padding: '36px', borderRadius: 'var(--radius-xl)', marginBottom: '64px' }}>
          <div style={{ textAlign: 'center', maxWidth: '700px', margin: '0 auto' }}>
            <Sparkles size={32} style={{ color: 'var(--secondary-color)', marginBottom: '12px' }} />
            <h3 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '12px' }}>
              How the Evaluation Test Works
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.96rem', lineHeight: 1.6, marginBottom: '28px' }}>
              When you take the test, your responses are evaluated in real-time under timed conditions.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', textAlign: 'left' }}>
              <div style={{ background: 'rgba(255,255,255,0.02)', padding: '20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--cta-color)', marginBottom: '6px' }}>
                  Below 50% Score
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Recommended to start with our <strong>Spoken & Basic English Foundation Course</strong> to build core grammar and vocabulary fundamentals.
                </p>
              </div>

              <div style={{ background: 'rgba(255,255,255,0.02)', padding: '20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--secondary-color)', marginBottom: '6px' }}>
                  50% or Above Score
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Good to go! You are ready for our <strong>IELTS Crash Course</strong> or <strong>IELTS Regular Program</strong> to target Band 7.0+.
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* ==========================================
          CANDIDATE INFORMATION INPUT MODAL
         ========================================== */}
      {showInfoModal && (
        <div 
          className="modal-overlay active candidate-info-modal-overlay" 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'rgba(7, 10, 19, 0.88)',
            backdropFilter: 'blur(12px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2000,
            padding: '16px',
            overflowY: 'auto',
            WebkitOverflowScrolling: 'touch'
          }}
        >
          <div 
            className="glass-panel candidate-info-modal-content" 
            style={{
              width: '100%',
              maxWidth: '520px',
              padding: '28px 24px',
              borderRadius: 'var(--radius-xl)',
              border: '1.5px solid var(--border-color)',
              position: 'relative',
              maxHeight: 'calc(100dvh - 32px)',
              overflowY: 'auto',
              WebkitOverflowScrolling: 'touch'
            }}
          >
            <button 
              onClick={() => setShowInfoModal(false)}
              style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer'
              }}
            >
              <X size={20} />
            </button>

            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <div style={{ display: 'inline-flex', padding: '12px', borderRadius: 'var(--radius-md)', background: 'rgba(34, 197, 94, 0.1)', color: 'var(--secondary-color)', marginBottom: '12px' }}>
                <FileText size={28} />
              </div>
              <h3 style={{ fontSize: '1.45rem', fontWeight: 800 }}>Candidate Information</h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                Enter your details to generate your diagnostic report and launch the timed test for <strong>{selectedTest?.title}</strong>.
              </p>
            </div>

            <form onSubmit={handleProceedToTest} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '6px' }}>
                  Full Name *
                </label>
                <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '0 14px' }}>
                  <User size={16} style={{ color: 'var(--text-light)', marginRight: '10px' }} />
                  <input 
                    type="text" 
                    required 
                    placeholder="Enter your full name" 
                    value={candidateInfo.name}
                    onChange={(e) => setCandidateInfo({ ...candidateInfo, name: e.target.value })}
                    style={{ width: '100%', padding: '12px 0', background: 'none', border: 'none', color: 'var(--text-main)', fontSize: '0.9rem' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '6px' }}>
                  Email Address *
                </label>
                <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '0 14px' }}>
                  <Mail size={16} style={{ color: 'var(--text-light)', marginRight: '10px' }} />
                  <input 
                    type="email" 
                    required 
                    placeholder="Enter email for diagnostic report" 
                    value={candidateInfo.email}
                    onChange={(e) => setCandidateInfo({ ...candidateInfo, email: e.target.value })}
                    style={{ width: '100%', padding: '12px 0', background: 'none', border: 'none', color: 'var(--text-main)', fontSize: '0.9rem' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '6px' }}>
                  Phone Number
                </label>
                <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '0 14px' }}>
                  <Phone size={16} style={{ color: 'var(--text-light)', marginRight: '10px' }} />
                  <input 
                    type="tel" 
                    placeholder="017xxxxxxxx" 
                    value={candidateInfo.phone}
                    onChange={(e) => setCandidateInfo({ ...candidateInfo, phone: e.target.value })}
                    style={{ width: '100%', padding: '12px 0', background: 'none', border: 'none', color: 'var(--text-main)', fontSize: '0.9rem' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '6px' }}>
                  Target Exam Goal
                </label>
                <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '0 14px' }}>
                  <Target size={16} style={{ color: 'var(--text-light)', marginRight: '10px' }} />
                  <input 
                    type="text" 
                    placeholder="e.g. Target IELTS 7.0+ or NSU/BRAC Admission" 
                    value={candidateInfo.targetGoal}
                    onChange={(e) => setCandidateInfo({ ...candidateInfo, targetGoal: e.target.value })}
                    style={{ width: '100%', padding: '12px 0', background: 'none', border: 'none', color: 'var(--text-main)', fontSize: '0.9rem' }}
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="btn btn-cta"
                style={{ width: '100%', padding: '14px 0', fontWeight: 800, marginTop: '12px', borderRadius: 'var(--radius-md)' }}
              >
                Proceed to Test →
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};

export default FreeModules;
