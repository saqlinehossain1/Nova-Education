import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import CheckoutModal from '../components/CheckoutModal';
import { API_BASE_URL, getImageUrl } from '../apiConfig';
import { Clock, Video, FileText, Calendar, CheckCircle2, User, ChevronRight, GraduationCap } from 'lucide-react';

const CourseDetails = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCheckout, setShowCheckout] = useState(false);

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/courses/${id}`);
        if (response.ok) {
          const data = await response.json();
          setCourse(data);
        }
      } catch (err) {
        console.error('Error fetching course details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, [id]);

  if (loading) {
    return <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>Loading course details...</div>;
  }

  if (!course) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
        <h2 style={{ color: 'var(--text-main)' }}>Course Not Found</h2>
        <Link to="/" className="btn btn-primary" style={{ textDecoration: 'none' }}>Return Home</Link>
      </div>
    );
  }

  return (
    <main className="course-details-banner" style={{ paddingTop: '100px', minHeight: '80vh' }}>
      <div className="container">
        
        {/* Breadcrumbs */}
        <div style={{ marginBottom: '24px', fontSize: '0.875rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Link to="/" style={{ color: 'var(--secondary-color)', textDecoration: 'none' }}>Home</Link>
          <ChevronRight size={14} />
          <span style={{ color: 'var(--text-main)' }}>{course.title}</span>
        </div>

        <div className="details-grid" style={{ display: 'grid', gridTemplateColumns: '1.7fr 1fr', gap: '40px', alignItems: 'start' }}>
          
          {/* Main Content Left */}
          <div className="details-main-content">
            <div className="details-header" style={{ marginBottom: '32px' }}>
              <span className="course-status-badge status-available" style={{ position: 'static', marginBottom: '12px', display: 'inline-block' }}>Available Now</span>
              <h1 className="details-title" style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: '16px', lineHeight: '1.2' }}>{course.title}</h1>
              <p className="details-desc" style={{ color: 'var(--text-muted)', fontSize: '1.1rem', lineHeight: '1.6' }}>{course.description}</p>
              
              <div className="details-meta-row" style={{ display: 'flex', flexWrap: 'wrap', gap: '24px', marginTop: '24px' }}>
                <div className="details-meta-item" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Clock size={18} style={{ color: 'var(--secondary-color)' }} />
                  <span>Duration: <strong>{course.duration}</strong></span>
                </div>
                <div className="details-meta-item" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Video size={18} style={{ color: 'var(--secondary-color)' }} />
                  <span>Classes: <strong>{course.lecturesCount}+ Lectures</strong></span>
                </div>
              </div>
            </div>

            <div className="details-banner-img" style={{ marginBottom: '36px', borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--border-color)', maxHeight: '380px' }}>
              {course.image ? (
                <img 
                  src={getImageUrl(course.image)} 
                  alt={course.title} 
                  style={{ width: '100%', height: '100%', maxHeight: '380px', objectFit: 'cover', display: 'block' }} 
                />
              ) : (
                <div className="course-image-placeholder" style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.02)', color: 'var(--secondary-color)' }}>
                  <GraduationCap size={72} />
                </div>
              )}
            </div>

            <h3>Course Overview</h3>
            {course.overview ? (
              course.overview.split('\n').filter(Boolean).map((para, idx) => (
                <p key={idx} style={{ color: 'var(--text-muted)', lineHeight: '1.7', marginBottom: idx === course.overview.split('\n').filter(Boolean).length - 1 ? '32px' : '16px' }}>
                  {para}
                </p>
              ))
            ) : (
              <>
                <p style={{ color: 'var(--text-muted)', lineHeight: '1.7' }}>
                  Securing admission in top-tier private universities in Bangladesh requires speed, accuracy, and syllabus-focused smart work. The exams do not test raw intelligence; they test your speed and pattern matching skills in English Grammar, Basic Algebra/Geometry, and Analytical Puzzle Solving.
                </p>
                <p style={{ color: 'var(--text-muted)', lineHeight: '1.7', marginBottom: '32px' }}>
                  This intensive curriculum compiles all critical equations, core vocabulary sets, and test patterns of the last 10 years. Rather than teaching the entire math text, we teach the specific short tricks that get you the correct answer in less than 35 seconds.
                </p>
              </>
            )}

            <h3>What You Will Learn</h3>
            <div className="learn-list" style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '36px' }}>
              {course.syllabus && course.syllabus.map((item, index) => (
                <div key={index} className="learn-item" style={{ display: 'flex', gap: '12px', alignItems: 'start' }}>
                  <CheckCircle2 size={18} style={{ color: 'var(--secondary-color)', flexShrink: 0, marginTop: '2px' }} />
                  <span style={{ color: 'var(--text-muted)' }}>{item}</span>
                </div>
              ))}
            </div>

            <div style={{ marginBottom: '36px' }}>
              <h3 style={{ marginTop: 0 }}>Who Should Join</h3>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingLeft: 0, listStyle: 'none' }}>
                {(course.whoShouldJoin && course.whoShouldJoin.length > 0 ? course.whoShouldJoin : [
                  'HSC or A-Level candidates looking for private university placement.',
                  'Students who want to brush up weak algebraic structures before admission tests.'
                ]).map((item, index) => (
                  <li key={index} style={{ display: 'flex', gap: '10px', color: 'var(--text-muted)', fontSize: '0.95rem', alignItems: 'flex-start' }}>
                    <User size={16} style={{ color: 'var(--secondary-color)', flexShrink: 0, marginTop: '3px' }} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>

          {/* Sidebar Right */}
          <div className="details-sidebar" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '28px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-light)', textTransform: 'uppercase' }}>Price Option</span>
                {course.discountPercent > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', marginTop: '4px', gap: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ textDecoration: 'line-through', color: 'var(--text-muted)', fontSize: '1.1rem' }}>
                        {course.price.toLocaleString()} BDT
                      </span>
                      <span style={{ background: '#EF4444', color: '#FFF', fontSize: '0.75rem', fontWeight: 800, padding: '2px 8px', borderRadius: 'var(--radius-full)' }}>
                        🔥 {course.discountPercent}% OFF
                      </span>
                    </div>
                    <span style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--secondary-color)' }}>
                      {Math.round(course.price * (1 - course.discountPercent / 100)).toLocaleString()} BDT
                    </span>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '4px' }}>
                    <span style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--secondary-color)' }}>
                      {course.price === 0 ? 'FREE' : `${course.price.toLocaleString()} BDT`}
                    </span>
                  </div>
                )}
              </div>

              <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)', padding: '16px 0' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {course.features && course.features.map((feature, index) => {
                    const colonIndex = feature.indexOf(':');
                    const hasColon = colonIndex !== -1;
                    const label = hasColon ? feature.substring(0, colonIndex).trim() : '';
                    const val = hasColon ? feature.substring(colonIndex + 1).trim() : feature.trim();

                    return (
                      <div key={index} style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'flex-start', 
                        gap: '16px', 
                        fontSize: '0.88rem',
                        lineHeight: 1.4
                      }}>
                        {hasColon ? (
                          <>
                            <span style={{ color: 'var(--text-muted)', fontWeight: 500, flexShrink: 0, minWidth: '70px' }}>
                              {label}
                            </span>
                            <strong style={{ color: 'var(--text-main)', textAlign: 'right', flex: 1, wordBreak: 'break-word' }}>
                              {val}
                            </strong>
                          </>
                        ) : (
                          <strong style={{ color: 'var(--text-main)', textAlign: 'left', flex: 1, wordBreak: 'break-word' }}>
                            {val}
                          </strong>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {user?.enrolledCourses?.some(c => c._id === course._id || c === course._id) ? (
                <button className="btn btn-secondary" style={{ width: '100%', padding: '14px', borderRadius: 'var(--radius-md)', fontWeight: 700 }} disabled>
                  Already Enrolled
                </button>
              ) : (
                <button 
                  onClick={() => {
                    console.log('Enroll Now clicked! Setting showCheckout to true');
                    setShowCheckout(true);
                  }} 
                  className="btn btn-cta" 
                  style={{ width: '100%', padding: '14px', borderRadius: 'var(--radius-md)', fontWeight: 700, backgroundColor: course.price === 0 ? 'var(--secondary-color)' : '', color: course.price === 0 ? '#070A13' : '' }}
                >
                  {course.price === 0 ? 'Get Free Access' : 'Enroll Now'}
                </button>
              )}
            </div>
          </div>

        </div>

      </div>

      {showCheckout && (
        <CheckoutModal 
          course={course} 
          onClose={() => setShowCheckout(false)} 
        />
      )}
    </main>
  );
};

export default CourseDetails;
