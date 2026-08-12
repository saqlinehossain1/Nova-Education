import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import CheckoutModal from '../components/CheckoutModal';
import { API_BASE_URL, getImageUrl } from '../apiConfig';
import { Zap, Clock, Layers, GraduationCap, BookOpen, FileText, MessageSquare, Globe, Mic, UserCheck, ChevronDown, ChevronUp, Lock, CheckCircle2, ArrowRight, Users, TrendingUp } from 'lucide-react';

const RisingCounter = ({ target, suffix = '', duration = 1600 }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTimestamp = null;
    let animationFrameId;

    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(easedProgress * target));

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(step);
      }
    };

    animationFrameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrameId);
  }, [target, duration]);

  return (
    <span>
      {count}
      {suffix}
    </span>
  );
};

const FAQItem = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className={`faq-item ${isOpen ? 'active' : ''}`} style={{ border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', margin: '12px 0', background: 'var(--bg-card)' }}>
      <div 
        className="faq-header" 
        onClick={() => setIsOpen(!isOpen)} 
        style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
      >
        <span style={{ fontWeight: 600 }}>{question}</span>
        {isOpen ? <ChevronUp size={18} style={{ color: 'var(--secondary-color)' }} /> : <ChevronDown size={18} />}
      </div>
      {isOpen && (
        <div className="faq-content" style={{ padding: '0 20px 20px 20px', color: 'var(--text-muted)', fontSize: '0.95rem', borderTop: '1px solid rgba(34, 197, 94, 0.05)', paddingTop: '12px' }}>
          <p>{answer}</p>
        </div>
      )}
    </div>
  );
};

const Home = () => {
  const { user } = useContext(AuthContext);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showCheckout, setShowCheckout] = useState(false);

  // Seat Counter simulation
  const [seatsLeft, setSeatsLeft] = useState(8);
  useEffect(() => {
    const interval = setInterval(() => {
      setSeatsLeft(prev => {
        if (prev <= 3) return 8; // Reset simulated loop
        return prev - 1;
      });
    }, 45000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/courses`);
        if (response.ok) {
          const data = await response.json();
          setCourses(data);
        }
      } catch (err) {
        console.error('Error fetching courses:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  const handleEnrollClick = (course) => {
    setSelectedCourse(course);
    setShowCheckout(true);
  };

  // Helper to choose corresponding course icon
  const getCourseIcon = (title) => {
    const t = title.toLowerCase();
    if (t.includes('admission') || t.includes('university')) return <GraduationCap size={40} />;
    if (t.includes('detailed')) return <BookOpen size={40} />;
    if (t.includes('ielts')) return <MessageSquare size={40} />;
    if (t.includes('spoken')) return <Mic size={40} />;
    return <BookOpen size={40} />;
  };

  const safeCourses = Array.isArray(courses) ? courses : [];
  const paidCourses = safeCourses.filter(c => c && Number(c.price || 0) > 0 && !c.isTestModule);

  // Select the course with the HIGHEST discount percentage to showcase in Hero Panel
  const sortedByDiscount = [...paidCourses].sort((a, b) => {
    const discA = Number(a.discountPercent || 0);
    const discB = Number(b.discountPercent || 0);
    if (discB !== discA) return discB - discA;
    return Number(b.price || 0) - Number(a.price || 0);
  });

  const heroCourse = sortedByDiscount.length > 0 ? sortedByDiscount[0] : (safeCourses[0] || null);

  return (
    <>
      {/* HERO SECTION */}
      <section id="home" className="hero">
        <div className="container">
          <div className="hero-grid">
            <div className="hero-content" style={{ textAlign: 'left' }}>
              <div className="hero-badge">
                <Zap size={16} style={{ color: 'var(--secondary-color)' }} />
                <span>Nova Education — Immediate Admission Access Open</span>
              </div>
              <h1 className="hero-title">Nova Education — Upgrade Your Prep. <span>Secure Your Future.</span></h1>
              <p className="hero-description">
                Crush the entrance tests for NSU, BRAC University, and IUB, alongside top-tier IELTS preparation. Gain instant access to simulated exam databases, live video lectures, and premium shortcut worksheets.
              </p>
              <div className="hero-actions">
                <a href="#catalog" className="btn btn-secondary">
                  <BookOpen size={16} /> Explore Catalog
                </a>
                <Link to="/contact" className="btn btn-cta" style={{ textDecoration: 'none' }}>
                  <MessageSquare size={16} /> Contact Us Directly
                </Link>
              </div>
              
              <div className="hero-live-stats-container">
                {[
                  { target: 500, suffix: '+', label: 'Active Students', icon: <Users size={16} />, color: '#22C55E' },
                  { target: 94, suffix: '%', label: 'Admission Rate', icon: <TrendingUp size={16} />, color: '#3B82F6' },
                  { target: 15, suffix: '+', label: 'Varsity Modules', icon: <GraduationCap size={16} />, color: '#A855F7' },
                  { target: 24, suffix: ' Hr', label: 'Credential Dispatch', icon: <Clock size={16} />, color: '#F59E0B' },
                ].map((stat, i) => (
                  <div key={i} className="glass-panel" style={{ padding: '12px 14px', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(255, 255, 255, 0.08)', background: 'rgba(255, 255, 255, 0.025)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ padding: '5px', borderRadius: 'var(--radius-sm)', background: `${stat.color}18`, color: stat.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        {stat.icon}
                      </div>
                      <span style={{ fontSize: '1.4rem', fontWeight: 900, color: stat.color, lineHeight: 1, whiteSpace: 'nowrap' }}>
                        <RisingCounter target={stat.target} suffix={stat.suffix} />
                      </span>
                    </div>
                    <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {stat.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Floating Card Showcase */}
            {heroCourse && (() => {
              const rawPrice = Number(heroCourse.price || 0);
              const discPct = Number(heroCourse.discountPercent || 0);
              const hasDiscount = discPct > 0;
              const payablePrice = hasDiscount ? Math.round(rawPrice * (1 - discPct / 100)) : rawPrice;
              const savingsAmount = hasDiscount ? (rawPrice - payablePrice) : 0;

              return (
                <div className="hero-showcase-panel">
                  <div className="floating-checkout-card">
                    <div className="card-glowing-glow"></div>
                    <div className="card-header-status">
                      <div className="pulse-node">
                        <span className="pulse-dot"></span>
                        <span>Live Enrollment</span>
                      </div>
                      <div className="seats-counter" style={{ color: 'var(--cta-color)' }}>
                        Only <span>{seatsLeft}</span> Seats Left
                      </div>
                    </div>

                    {heroCourse.image && (
                      <div style={{ width: '100%', height: '140px', borderRadius: 'var(--radius-md)', overflow: 'hidden', marginBottom: '16px', border: '1px solid var(--border-color)' }}>
                        <img src={heroCourse.image} alt="Course cover" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                    )}

                    <h3 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '12px', lineHeight: 1.3 }}>
                      {heroCourse.title}
                    </h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
                      {heroCourse.description}
                    </p>

                    <div className="price-box" style={{ marginBottom: '24px', textAlign: 'left', padding: '14px 18px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.02)', position: 'relative' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-light)', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.5px' }}>Enrollment Fee</span>
                        {hasDiscount && (
                          <span style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.3)', padding: '2px 9px', borderRadius: 'var(--radius-full)', fontSize: '0.72rem', fontWeight: 900 }}>
                            🔥 {discPct}% OFF
                          </span>
                        )}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '1.9rem', fontWeight: 900, color: 'var(--secondary-color)' }}>
                          {payablePrice.toLocaleString()} BDT
                        </span>
                        {hasDiscount && (
                          <span style={{ textDecoration: 'line-through', color: 'var(--text-muted)', fontSize: '1.15rem', fontWeight: 600 }}>
                            {rawPrice.toLocaleString()} BDT
                          </span>
                        )}
                      </div>
                      {hasDiscount && (
                        <div style={{ fontSize: '0.75rem', color: '#22C55E', fontWeight: 800, marginTop: '4px' }}>
                          🎉 Instant Savings: {savingsAmount.toLocaleString()} BDT
                        </div>
                      )}
                    </div>

                    <button 
                      onClick={() => handleEnrollClick(heroCourse)} 
                      className="btn btn-cta" 
                      style={{ width: '100%', borderRadius: 'var(--radius-md)', fontWeight: 700, padding: '14px 0' }}
                    >
                      Purchase Course Now
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </section>

      {/* FREE MODULES FEATURED SECTION */}
      <section style={{ padding: '60px 0', background: 'rgba(34, 197, 94, 0.03)', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '24px' }}>
            <div style={{ maxWidth: '650px' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--secondary-color)', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '8px' }}>
                <Zap size={16} /> Free Placement Tools
              </div>
              <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '12px' }}>
                IELTS Diagnostic & University Mock Tests
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.98rem' }}>
                Evaluate your skill level before committing. Access our full diagnostic reading/listening assessment and private university entrance mock tests 100% free.
              </p>
            </div>
            <Link to="/free-modules" className="btn btn-primary" style={{ padding: '14px 28px', textDecoration: 'none', fontWeight: 700 }}>
              Access Free Modules →
            </Link>
          </div>
        </div>
      </section>

      {/* CATALOG SECTION */}
      <section id="catalog" className="bg-dark-section">
        <div className="container">
          <div className="text-center">
            <h2 className="section-title">Programs <span>Catalog</span></h2>
            <p className="section-subtitle">Choose your intensive prep program. Secure instant access through standard wallet payouts.</p>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>Loading course catalog...</div>
          ) : (
            <>
              <div className="courses-grid">
              {paidCourses.slice(0, 3).map((course) => (
                <div key={course._id} className="course-card">
                  <div className="course-image-container" style={{ position: 'relative', overflow: 'hidden', height: '180px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span className="course-status-badge status-available" style={{ position: 'absolute', top: '12px', left: '12px', right: 'auto', zIndex: 3 }}>
                      Available
                    </span>
                    
                    {course.image ? (
                      <img src={getImageUrl(course.image)} alt={course.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <div className="course-image-placeholder">
                        {getCourseIcon(course.title)}
                      </div>
                    )}

                    {course.discountPercent > 0 && (
                      <span style={{
                        position: 'absolute', top: '12px', right: '12px',
                        background: 'linear-gradient(135deg, #EF4444 0%, #B91C1C 100%)',
                        color: '#FFFFFF', fontSize: '0.75rem', fontWeight: 900,
                        padding: '5px 12px', borderRadius: 'var(--radius-full)',
                        boxShadow: '0 4px 14px rgba(239, 68, 68, 0.5), 0 0 8px rgba(239, 68, 68, 0.3)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        letterSpacing: '0.5px', zIndex: 3, display: 'inline-flex', alignItems: 'center', gap: '4px'
                      }}>
                        🔥 {course.discountPercent}% OFF
                      </span>
                    )}
                  </div>

                  <div className="course-body">
                    <div className="course-meta course-meta-active" style={{ flexWrap: 'wrap', gap: '8px 12px' }}>
                      <span><Clock size={14} /> {course.duration}</span>
                      <span><Layers size={14} /> {course.lecturesCount} Classes</span>
                      {Boolean(course.mockTestsCount && Number(course.mockTestsCount) > 0) && (
                        <span><FileText size={14} /> {course.mockTestsCount} Mock Tests</span>
                      )}
                      {Boolean(course.materialsCount && Number(course.materialsCount) > 0) && (
                        <span><BookOpen size={14} /> {course.materialsCount} Materials</span>
                      )}
                    </div>
                    <h3 className="course-title">{course.title}</h3>
                    <p className="course-desc">{course.description}</p>
                    <div className="course-footer">
                      <div className="course-price" style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <span style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                          Tuition Fee
                        </span>
                        {course.discountPercent > 0 ? (
                          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '1.3rem', fontWeight: 900, color: '#22C55E', letterSpacing: '-0.5px', textShadow: '0 0 10px rgba(34, 197, 94, 0.35)' }}>
                              {Math.round(course.price * (1 - course.discountPercent / 100)).toLocaleString()} BDT
                            </span>
                            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textDecoration: 'line-through', opacity: 0.75 }}>
                              {course.price.toLocaleString()} BDT
                            </span>
                          </div>
                        ) : (
                          <span style={{ fontSize: '1.3rem', fontWeight: 900, color: 'var(--text-main)', letterSpacing: '-0.5px' }}>
                            {course.price ? `${course.price.toLocaleString()} BDT` : 'FREE'}
                          </span>
                        )}
                      </div>

                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <Link 
                          to={`/courses/${course._id}`} 
                          className="btn btn-secondary" 
                          style={{ 
                            height: '38px', 
                            padding: '0 16px', 
                            fontSize: '0.82rem', 
                            fontWeight: 800, 
                            borderRadius: 'var(--radius-full)', 
                            whiteSpace: 'nowrap', 
                            display: 'inline-flex', 
                            alignItems: 'center', 
                            justifyContent: 'center', 
                            textDecoration: 'none' 
                          }}
                        >
                          Details
                        </Link>
                        {user?.enrolledCourses?.some(c => c._id === course._id || c === course._id) ? (
                          <button 
                            className="btn btn-disabled" 
                            style={{ 
                              height: '38px', 
                              padding: '0 16px', 
                              fontSize: '0.82rem', 
                              fontWeight: 800, 
                              borderRadius: 'var(--radius-full)', 
                              whiteSpace: 'nowrap', 
                              display: 'inline-flex', 
                              alignItems: 'center', 
                              justifyContent: 'center' 
                            }} 
                            disabled
                          >
                            Enrolled
                          </button>
                        ) : (
                          <button 
                            onClick={() => handleEnrollClick(course)} 
                            className="btn btn-cta" 
                            style={{ 
                              height: '38px', 
                              padding: '0 18px', 
                              fontSize: '0.82rem', 
                              fontWeight: 800, 
                              borderRadius: 'var(--radius-full)', 
                              whiteSpace: 'nowrap', 
                              display: 'inline-flex', 
                              alignItems: 'center', 
                              justifyContent: 'center' 
                            }}
                          >
                            Enroll Now
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div style={{ textAlign: 'center', marginTop: '48px' }}>
              <Link to="/courses" className="btn btn-secondary" style={{ padding: '14px 32px', fontSize: '1.1rem', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: '10px', borderRadius: 'var(--radius-full)' }}>
                View All Programs <ArrowRight size={18} />
              </Link>
            </div>
            </>
          )}
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq">
        <div className="container">
          <div className="text-center">
            <h2 className="section-title">Purchase <span>FAQ</span></h2>
            <p className="section-subtitle">Answers regarding payment security, credentials dispatch, and syllabus details.</p>
          </div>

          <div className="faq-accordion" style={{ maxWidth: '800px', margin: '0 auto' }}>
            <FAQItem 
              question="How do I enroll and complete the payment process?" 
              answer="Simply click 'Buy Now' or 'Enroll Now' on any course card to connect with our admissions desk via WhatsApp. Send your course choice, student details, and payment confirmation. Our team will verify your details and issue your student login credentials directly over WhatsApp."
            />
            <FAQItem 
              question="When will I get access to my live classes and study portal?" 
              answer="As soon as our admissions desk verifies your enrollment on WhatsApp, your account will be activated! You can immediately log into your student dashboard to access live class Zoom links, batch schedules, lecture PDF handnotes, and attendance tracking."
            />
            <FAQItem 
              question="How are live interactive classes conducted?" 
              answer="Live classes are held via high-definition interactive video sessions (Zoom/Google Meet) according to your batch schedule (e.g., Sat / Mon / Wed). Direct class launch buttons and topic breakdowns are updated live inside your student dashboard."
            />
            <FAQItem 
              question="Are class recordings and PDF handnotes available if I miss a lecture?" 
              answer="Yes! All live lectures are recorded and uploaded to your batch Study Materials tab along with PDF worksheets, practice exams, and class handnotes so you can review at your own pace anytime."
            />
            <FAQItem 
              question="What is Nova Education's refund and withdrawal policy?" 
              answer="We maintain a transparent 100% money-back guarantee if requested within 3 days of course enrollment. If you need a refund, simply submit a query or contact our support line with your Transaction ID to receive a direct wallet refund."
            />
          </div>
        </div>
      </section>

      {/* RENDER CHECKOUT MODAL */}
      {showCheckout && selectedCourse && (
        <CheckoutModal 
          course={selectedCourse} 
          onClose={() => setShowCheckout(false)} 
        />
      )}
    </>
  );
};

export default Home;
