import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import CheckoutModal from '../components/CheckoutModal';
import { API_BASE_URL, getImageUrl } from '../apiConfig';
import { 
  GraduationCap, 
  BookOpen, 
  FileText,
  MessageSquare, 
  Mic, 
  Clock, 
  Layers, 
  Lock, 
  Sparkles, 
  Search, 
  ArrowRight,
  Compass,
  Globe
} from 'lucide-react';

const Courses = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showCheckout, setShowCheckout] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSegmentTab, setActiveSegmentTab] = useState('all');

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

  const getCourseIcon = (title) => {
    const t = title.toLowerCase();
    if (t.includes('admission') || t.includes('university') || t.includes('nsu') || t.includes('brac')) return <GraduationCap size={40} style={{ color: 'var(--cta-color)' }} />;
    if (t.includes('ielts')) return <MessageSquare size={40} style={{ color: 'var(--secondary-color)' }} />;
    if (t.includes('spoken') || t.includes('english')) return <Mic size={40} style={{ color: 'var(--accent-color)' }} />;
    return <BookOpen size={40} style={{ color: 'var(--secondary-color)' }} />;
  };

  const getCourseSegment = (course) => {
    if (course.segment) return course.segment;
    const title = (course.title || '').toLowerCase();
    if (title.includes('university') || title.includes('admission') || title.includes('nsu') || title.includes('brac') || title.includes('iba') || title.includes('mock')) {
      return 'Private University Admission';
    }
    if (title.includes('language') || title.includes('french') || title.includes('german') || title.includes('japanese')) {
      return 'Language Training';
    }
    return 'Academics';
  };

  // Active catalog courses (price > 0 and isActive)
  const catalogCourses = courses.filter(c => 
    c.isActive && c.price > 0 && (
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

  const academicCourses = catalogCourses.filter(c => getCourseSegment(c) === 'Academics');
  const universityCourses = catalogCourses.filter(c => getCourseSegment(c) === 'Private University Admission');
  const languageCourses = catalogCourses.filter(c => getCourseSegment(c) === 'Language Training');

  return (
    <main style={{ minHeight: '85vh', paddingTop: '120px', paddingBottom: '80px' }}>
      <div className="container">
        
        {/* Header Section */}
        <div style={{ textAlign: 'center', maxWidth: '840px', margin: '0 auto 40px' }}>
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
            marginBottom: '16px'
          }}>
            <Compass size={16} /> Categorized Learning Segments
          </div>
          <h1 className="section-title" style={{ fontSize: '3rem', marginBottom: '16px' }}>
            Explore <span>Course Segments</span>
          </h1>
          <p className="section-subtitle" style={{ fontSize: '1.05rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
            Browse through our 3 specialized preparation tracks: Private University Admissions, Academics & IELTS, and Language Training.
          </p>
        </div>

        {/* Free Diagnostic Tests Banner */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.12) 0%, rgba(13, 20, 38, 0.6) 100%)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-xl)',
          padding: '24px 32px',
          marginBottom: '40px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: '1 1 300px' }}>
            <div style={{ background: 'var(--secondary-color)', color: '#070A13', padding: '12px', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Sparkles size={26} />
            </div>
            <div>
              <h4 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '4px' }}>Free Diagnostic Tests & Placement Mocks</h4>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>Evaluate your IELTS band or University readiness at zero cost on our dedicated evaluation page.</p>
            </div>
          </div>
          <Link to="/free-modules" className="btn btn-secondary" style={{ textDecoration: 'none', fontWeight: 800, fontSize: '0.88rem', padding: '12px 24px', flexShrink: 0, whiteSpace: 'nowrap' }}>
            Try Free Tests →
          </Link>
        </div>

        {/* Search Bar & Segment Filter Tabs */}
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'space-between', alignItems: 'center', marginBottom: '48px', flexWrap: 'wrap' }}>
          
          {/* Search Input */}
          <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-full)', padding: '8px 20px', minWidth: '300px', flex: 1, maxWidth: '400px', gap: '10px' }}>
            <Search size={18} style={{ color: 'var(--secondary-color)' }} />
            <input 
              type="text" 
              placeholder="Search course titles or topics..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ background: 'none', border: 'none', outline: 'none', color: 'var(--text-main)', width: '100%', fontSize: '0.9rem' }} 
            />
          </div>

          {/* Segment Filter Switcher Pills */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {[
              { id: 'all', label: 'All 3 Segments' },
              { id: 'university', label: 'Private University Admission' },
              { id: 'academics', label: 'Academics' },
              { id: 'language', label: 'Language Training' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveSegmentTab(tab.id)}
                style={{
                  padding: '10px 18px',
                  background: activeSegmentTab === tab.id ? 'var(--secondary-color)' : 'rgba(255,255,255,0.03)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-full)',
                  color: activeSegmentTab === tab.id ? '#070A13' : 'var(--text-main)',
                  fontWeight: 800,
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  transition: 'all var(--transition-fast)'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>Loading course segments...</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '64px' }}>
            
            {/* ====================================================
                SEGMENT 1: PRIVATE UNIVERSITY ADMISSION
               ==================================================== */}
            {(activeSegmentTab === 'all' || activeSegmentTab === 'university') && (
              <section>
                <div style={{ borderLeft: '4px solid var(--cta-color)', paddingLeft: '16px', marginBottom: '24px' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--cta-color)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>
                    Segment 01
                  </div>
                  <h2 style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '10px', marginTop: '2px' }}>
                    <GraduationCap size={28} style={{ color: 'var(--cta-color)' }} /> Private University Admission
                  </h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>
                    Targeted entrance test preparation for NSU, BRAC, East West, IBA, and top private university degree programs.
                  </p>
                </div>

                {universityCourses.length === 0 ? (
                  <div className="glass-panel" style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No active admission courses match your search.
                  </div>
                ) : (
                  <div className="courses-grid">
                    {universityCourses.map((course) => (
                      <div key={course._id} className="course-card">
                        <div className="course-image-container" style={{ position: 'relative', overflow: 'hidden', height: '180px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <span className="course-status-badge status-available" style={{ position: 'absolute', top: '12px', left: '12px', right: 'auto', zIndex: 3 }}>
                            Open Admission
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
                )}
              </section>
            )}

            {/* ====================================================
                SEGMENT 2: ACADEMICS
               ==================================================== */}
            {(activeSegmentTab === 'all' || activeSegmentTab === 'academics') && (
              <section>
                <div style={{ borderLeft: '4px solid var(--secondary-color)', paddingLeft: '16px', marginBottom: '24px' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--secondary-color)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>
                    Segment 02
                  </div>
                  <h2 style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '10px', marginTop: '2px' }}>
                    <BookOpen size={28} style={{ color: 'var(--secondary-color)' }} /> Academics
                  </h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>
                    Comprehensive IELTS Preparation (Regular & Crash) and Spoken Basic English Foundation courses.
                  </p>
                </div>

                {academicCourses.length === 0 ? (
                  <div className="glass-panel" style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No academic courses match your search.
                  </div>
                ) : (
                  <div className="courses-grid">
                    {academicCourses.map((course) => (
                      <div key={course._id} className="course-card">
                        <div className="course-image-container" style={{ position: 'relative', overflow: 'hidden', height: '180px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <span className="course-status-badge status-available" style={{ position: 'absolute', top: '12px', left: '12px', right: 'auto', zIndex: 3 }}>
                            Active Cohort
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
                )}
              </section>
            )}

            {/* ====================================================
                SEGMENT 3: LANGUAGE TRAINING (UPCOMING FEATURE SHOWCASE)
               ==================================================== */}
            {(activeSegmentTab === 'all' || activeSegmentTab === 'language') && (
              <section>
                <div style={{ borderLeft: '4px solid #A855F7', paddingLeft: '16px', marginBottom: '24px' }}>
                  <div style={{ fontSize: '0.75rem', color: '#A855F7', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>
                    Segment 03
                  </div>
                  <h2 style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '10px', marginTop: '2px' }}>
                    <Globe size={28} style={{ color: '#A855F7' }} /> Language Training
                  </h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>
                    Foreign language proficiency track including German, French, and Advanced Foreign Speaking.
                  </p>
                </div>

                {languageCourses.length > 0 ? (
                  <div className="courses-grid">
                    {languageCourses.map((course) => (
                      <div key={course._id} className="course-card">
                        <span className="course-status-badge status-available">Language Track</span>
                        <div className="course-image-container" style={{ position: 'relative', overflow: 'hidden', height: '180px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          {course.image ? (
                            <img src={getImageUrl(course.image)} alt={course.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            <div className="course-image-placeholder">
                              <Globe size={40} style={{ color: '#A855F7' }} />
                            </div>
                          )}
                          {course.discountPercent > 0 && (
                            <span style={{
                              position: 'absolute', top: '10px', right: '10px',
                              background: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
                              color: '#FFFFFF', fontSize: '0.75rem', fontWeight: 900,
                              padding: '4px 10px', borderRadius: 'var(--radius-full)',
                              boxShadow: '0 4px 12px rgba(239, 68, 68, 0.4)', zIndex: 2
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
                            <div className="course-price">
                              <span className="price-label">Fee</span>
                              {course.discountPercent > 0 ? (
                                <div style={{ display: 'flex', flexDirection: 'column' }}>
                                  <span style={{ fontSize: '0.75rem', textDecoration: 'line-through', color: 'var(--text-muted)' }}>
                                    {course.price.toLocaleString()} BDT
                                  </span>
                                  <span className="price-val" style={{ color: 'var(--secondary-color)', fontSize: '1.1rem', fontWeight: 900 }}>
                                    {Math.round(course.price * (1 - course.discountPercent / 100)).toLocaleString()} BDT
                                  </span>
                                </div>
                              ) : (
                                <span className="price-val">{course.price.toLocaleString()} BDT</span>
                              )}
                            </div>
                            <button onClick={() => handleEnrollClick(course)} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.8125rem' }}>
                              Enroll Now
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  /* UPCOMING STATE CARD FOR LANGUAGE TRAINING */
                  <div className="glass-panel" style={{
                    padding: '40px 36px',
                    borderRadius: 'var(--radius-xl)',
                    border: '1.5px dashed rgba(168, 85, 247, 0.4)',
                    background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.06) 0%, rgba(13, 20, 38, 0.4) 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '24px'
                  }}>
                    <div style={{ maxWidth: '600px' }}>
                      <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '4px 12px',
                        borderRadius: 'var(--radius-full)',
                        background: 'rgba(168, 85, 247, 0.15)',
                        color: '#A855F7',
                        fontSize: '0.78rem',
                        fontWeight: 800,
                        marginBottom: '12px'
                      }}>
                        <Lock size={14} /> UPCOMING SEGMENT - LAUNCHING NEXT QUARTER
                      </div>
                      <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>
                        German A1/A2, Spoken French & Foreign Speaking Cohorts
                      </h3>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                        Our Language Training curriculum is undergoing final accreditation. Upcoming modules include German Goethe A1/A2 prep, Spoken French fluency, and Conversational Fluency drills.
                      </p>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                      <div style={{
                        padding: '12px 24px',
                        background: 'rgba(168, 85, 247, 0.2)',
                        border: '1px solid #A855F7',
                        borderRadius: 'var(--radius-lg)',
                        color: '#FFFFFF',
                        fontWeight: 800,
                        fontSize: '0.92rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}>
                        <Clock size={16} style={{ color: '#A855F7' }} /> Upcoming / Coming Soon
                      </div>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>Pre-registration opening soon</span>
                    </div>
                  </div>
                )}
              </section>
            )}

          </div>
        )}
      </div>

      {showCheckout && selectedCourse && (
        <CheckoutModal 
          course={selectedCourse} 
          onClose={() => setShowCheckout(false)} 
        />
      )}
    </main>
  );
};

export default Courses;
