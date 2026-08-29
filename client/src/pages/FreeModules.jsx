import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  AlertTriangle, 
  ArrowRight, 
  BookOpen, 
  CheckCircle2, 
  Clock, 
  GraduationCap, 
  Lock, 
  Mail, 
  Phone, 
  ShieldAlert, 
  Sparkles, 
  User, 
  X 
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { API_BASE_URL } from '../apiConfig';

const fallbackTests = [
  { 
    kind: 'admission', 
    slug: 'admission', 
    title: 'Private University Evaluation Test', 
    description: 'A focused diagnostic covering English, mathematics, and analytical reasoning with broad writing.', 
    details: 'Your score identifies whether you are ready for a private university admission exam or would benefit from the Master Course.', 
    features: ['MCQs & Analytical Writing', 'Instant score report', 'AI study guidance'],
    cooldownDays: 10,
    timeLimitMinutes: 30
  },
  { 
    kind: 'ielts', 
    slug: 'ielts', 
    title: 'IELTS Evaluation Test', 
    description: 'A four-module diagnostic covering listening, reading, writing, and speaking.', 
    details: 'Complete each IELTS module and receive module-level feedback plus a personalized preparation route.', 
    features: ['Listening and reading', 'Writing task', 'Speaking cue card'],
    cooldownDays: 10,
    timeLimitMinutes: 45
  }
];

const FreeModules = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [tests, setTests] = useState([]);
  const [selectedTest, setSelectedTest] = useState(null);
  const [candidate, setCandidate] = useState({ name: '', email: '', phone: '' });
  const [cooldown, setCooldown] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => setCandidate({ name: user?.name || '', email: user?.email || '', phone: user?.phoneNumber || '' }), [user]);
  
  useEffect(() => {
    fetch(`${API_BASE_URL}/free-tests`)
      .then(response => response.ok ? response.json() : [])
      .then(data => setTests(data.length ? data : fallbackTests))
      .catch(() => setTests(fallbackTests))
      .finally(() => setLoading(false));
  }, []);

  const openTest = async test => {
    setSelectedTest(test);
    setCooldown(null);
    try {
      const params = new URLSearchParams({ testKind: test.kind, email: candidate.email || '' });
      const response = await fetch(`${API_BASE_URL}/ai/check-attempt?${params}`);
      if (response.ok) setCooldown(await response.json());
    } catch (error) { console.error('Unable to check test cooldown:', error); }
  };

  const startTest = (event) => {
    event.preventDefault();
    if (cooldown?.isUnderCooldown) return;
    navigate(`/take-test/${selectedTest.kind}`, { state: { studentInfo: candidate, selectedTest } });
  };

  const renderCard = (test, isIelts) => {
    const cooldownDays = test.cooldownDays !== undefined ? test.cooldownDays : 10;

    return (
      <article 
        key={test.kind} 
        className="glass-panel" 
        style={{ 
          padding: 32, 
          borderRadius: 'var(--radius-xl)', 
          border: `1px solid ${isIelts ? 'rgba(59,130,246,.45)' : 'rgba(245,158,11,.45)'}`, 
          background: `linear-gradient(145deg, ${isIelts ? 'rgba(37,99,235,.12)' : 'rgba(245,158,11,.1)'}, rgba(7,10,19,.84) 48%)`, 
          display: 'flex', 
          flexDirection: 'column', 
          gap: 20, 
          boxShadow: `0 18px 48px ${isIelts ? 'rgba(37,99,235,.12)' : 'rgba(245,158,11,.1)'}` 
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'flex-start' }}>
          <div style={{ width: 62, height: 62, display: 'grid', placeItems: 'center', borderRadius: 18, background: isIelts ? 'rgba(96,165,250,.16)' : 'rgba(245,158,11,.16)', color: isIelts ? '#93c5fd' : '#fbbf24', boxShadow: `0 0 0 7px ${isIelts ? 'rgba(96,165,250,.06)' : 'rgba(245,158,11,.06)'}` }}>
            {isIelts ? <BookOpen size={30} /> : <GraduationCap size={30} />}
          </div>
          <span style={{ color: 'var(--secondary-color)', fontWeight: 800, fontSize: '.78rem', textTransform: 'uppercase', border: '1px solid rgba(34,197,94,.3)', borderRadius: 999, padding: '6px 10px' }}>
            Free diagnostic
          </span>
        </div>

        <div>
          <h2 style={{ margin: '0 0 10px', fontSize: '1.65rem' }}>{test.title}</h2>
          <p style={{ color: 'var(--text-muted)', lineHeight: 1.65, margin: 0 }}>{test.description}</p>
        </div>

        {/* PROMINENT COOLDOWN WARNING BANNER */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '12px 14px',
          borderRadius: 'var(--radius-md)',
          background: 'rgba(245, 158, 11, 0.1)',
          border: '1px solid rgba(245, 158, 11, 0.35)',
          color: '#FBBF24',
          fontSize: '0.82rem',
          lineHeight: 1.45
        }}>
          <AlertTriangle size={18} style={{ flexShrink: 0, color: '#F59E0B' }} />
          <div>
            <strong style={{ color: '#F59E0B' }}>Notice:</strong> You can only take this test <strong>once every {cooldownDays} {Number(cooldownDays) === 1 ? 'day' : 'days'}</strong>.
          </div>
        </div>

        <div style={{ padding: '16px 18px', borderRadius: 'var(--radius-md)', background: 'rgba(7,10,19,.48)', border: '1px solid rgba(255,255,255,.08)' }}>
          <div style={{ fontSize: '.72rem', color: isIelts ? '#93c5fd' : '#fbbf24', textTransform: 'uppercase', fontWeight: 900, letterSpacing: '.08em', marginBottom: 10 }}>
            Test modules & format
          </div>
          {(test.syllabus || []).length ? (
            <div style={{ display: 'grid', gap: 9 }}>
              {test.syllabus.map((item, index) => (
                <div key={`${item}-${index}`} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', color: 'var(--text-main)', fontSize: '.88rem', lineHeight: 1.4 }}>
                  <CheckCircle2 size={16} style={{ color: 'var(--secondary-color)', flexShrink: 0, marginTop: 2 }} />
                  {item}
                </div>
              ))}
            </div>
          ) : (
            <span style={{ color: 'var(--text-muted)', fontSize: '.88rem' }}>Questions configured by Nova Education</span>
          )}
        </div>

        <div style={{ display: 'grid', gap: 9 }}>
          {(test.features || []).map(feature => (
            <div key={feature} style={{ display: 'flex', gap: 8, alignItems: 'center', color: 'var(--text-main)', fontSize: '.9rem' }}>
              <CheckCircle2 size={16} style={{ color: 'var(--secondary-color)' }} />
              {feature}
            </div>
          ))}
        </div>

        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '.84rem', display: 'flex', gap: 6, alignItems: 'center' }}>
              <Clock size={15} /> {test.timeLimitMinutes || 30} minutes
            </span>
            <span style={{ color: '#F59E0B', fontSize: '.8rem', display: 'flex', gap: 5, alignItems: 'center', fontWeight: 600 }}>
              <ShieldAlert size={14} /> 1 attempt / {cooldownDays}d
            </span>
          </div>
          <button className="btn btn-cta" onClick={() => openTest(test)}>
            Start assessment <ArrowRight size={17} />
          </button>
        </div>
      </article>
    );
  };

  return (
    <main style={{ minHeight: '85vh', padding: '120px 0 80px' }}>
      <div className="container">
        <header style={{ maxWidth: 820, margin: '0 auto 48px', textAlign: 'center' }}>
          <div style={{ color: 'var(--secondary-color)', fontWeight: 800, fontSize: '.82rem', textTransform: 'uppercase', letterSpacing: '.08em', display: 'flex', justifyContent: 'center', gap: 6 }}>
            <Sparkles size={15} /> Placement studio
          </div>
          <h1 className="section-title" style={{ fontSize: '3rem', margin: '14px 0' }}>
            Find your <span>next preparation route</span>
          </h1>
          <p className="section-subtitle" style={{ lineHeight: 1.7 }}>
            Choose one independent evaluation. Your result includes AI feedback and a course recommendation based on the official score bands.
          </p>
        </header>

        {loading ? (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Loading assessments...</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 28 }}>
            {tests.filter(test => test.isActive !== false && test.kind === 'admission').map(test => renderCard(test, false))}
            {tests.filter(test => test.isActive !== false && test.kind === 'ielts').map(test => renderCard(test, true))}
          </div>
        )}

        <section style={{ margin: '54px auto 0', maxWidth: 900, padding: 28, borderTop: '1px solid var(--border-color)' }}>
          <h3 style={{ marginTop: 0 }}>Recommendation bands</h3>
          <p style={{ color: 'var(--text-muted)', lineHeight: 1.7 }}>
            Admission: 70% or above means no course is required, with the Crash Preparation Course optional; below 70% points to the Private University Master Course. IELTS: 50% or below points to Foundation Grammar, 50.01%-80% to IELTS Regular, and above 80% means exam readiness or the optional IELTS Crash Course.
          </p>
        </section>
      </div>

      {selectedTest && (
        <div className="modal-overlay active" style={{ position: 'fixed', inset: 0, zIndex: 2000, display: 'grid', placeItems: 'center', padding: 16, background: 'rgba(7,10,19,.88)' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: 520, padding: 28, position: 'relative', maxHeight: 'calc(100vh - 32px)', overflowY: 'auto' }}>
            <button aria-label="Close" onClick={() => setSelectedTest(null)} style={{ position: 'absolute', right: 18, top: 18, border: 0, background: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
              <X />
            </button>
            <h2 style={{ marginTop: 0 }}>Before you begin</h2>
            <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>{selectedTest.details || selectedTest.description}</p>

            {/* Cooldown Warning in Modal */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '12px 14px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(245, 158, 11, 0.1)',
              border: '1px solid rgba(245, 158, 11, 0.4)',
              color: '#FBBF24',
              fontSize: '0.84rem',
              lineHeight: 1.45,
              margin: '12px 0 16px'
            }}>
              <AlertTriangle size={18} style={{ flexShrink: 0, color: '#F59E0B' }} />
              <div>
                <strong style={{ color: '#F59E0B' }}>Attempt Policy:</strong> You can take this test once every <strong>{selectedTest.cooldownDays ?? 10} days</strong>. Please ensure a stable internet connection.
              </div>
            </div>

            <form onSubmit={startTest}>
              {['name', 'email', 'phone'].map(field => (
                <label key={field} style={{ display: 'block', margin: '14px 0 0', fontSize: '.82rem', fontWeight: 700, textTransform: 'capitalize' }}>
                  {field}{field !== 'phone' ? ' *' : ''}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, border: '1px solid var(--border-color)', padding: '0 12px', marginTop: 6, borderRadius: 'var(--radius-md)' }}>
                    {field === 'name' ? <User size={16} /> : field === 'email' ? <Mail size={16} /> : <Phone size={16} />}
                    <input 
                      required={field !== 'phone'} 
                      type={field === 'email' ? 'email' : field === 'phone' ? 'tel' : 'text'} 
                      value={candidate[field]} 
                      onChange={event => setCandidate({ ...candidate, [field]: event.target.value })} 
                      style={{ width: '100%', padding: '11px 0', border: 0, background: 'none', color: 'var(--text-main)' }} 
                    />
                  </div>
                </label>
              ))}

              {cooldown?.isUnderCooldown && (
                <p style={{ color: '#ef4444', display: 'flex', gap: 8, alignItems: 'center', lineHeight: 1.5, marginTop: 14 }}>
                  <Lock size={17} /> This assessment is available again in {cooldown.remainingDays} day(s).
                </p>
              )}

              <button className="btn btn-cta" disabled={cooldown?.isUnderCooldown} style={{ width: '100%', marginTop: 20 }}>
                Launch {selectedTest.title} <ArrowRight size={17} />
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};

export default FreeModules;
