import React, { useState } from 'react';
import { Search, GraduationCap, ShieldAlert, CheckSquare, BarChart3, Calendar, Award, User, BookOpen } from 'lucide-react';
import { API_BASE_URL } from '../apiConfig';

const ParentDashboard = () => {
  const [rollNumber, setRollNumber] = useState('');
  const [studentData, setStudentData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!rollNumber.trim()) {
      setErrorMsg('Please enter a student roll number');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setStudentData(null);

    try {
      const res = await fetch(`${API_BASE_URL}/parent/student/${encodeURIComponent(rollNumber.trim())}`);
      const data = await res.json();

      if (res.ok) {
        setStudentData(data);
      } else {
        setErrorMsg(data.message || 'No student found matching this Roll Number.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Server error searching student roll number. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ minHeight: '85vh', paddingTop: '120px', paddingBottom: '80px' }}>
      <div className="container" style={{ maxWidth: '900px' }}>
        
        {/* Page Header */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h1 className="section-title">Parent <span>Dashboard</span></h1>
          <p className="section-subtitle">Monitor your child's attendance, academic metrics, and study planner progress.</p>
        </div>

        {/* Search Panel */}
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-lg)',
          padding: '30px',
          boxShadow: 'var(--shadow-glow-emerald), var(--shadow-sm)',
          marginBottom: '32px',
          position: 'relative'
        }}>
          <div className="card-glowing-glow" style={{ opacity: 0.05 }}></div>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '12px', alignItems: 'stretch', flexWrap: 'wrap' }}>
            <div style={{ flexGrow: 1, position: 'relative', minWidth: '200px' }}>
              <input 
                type="text" 
                placeholder="Enter Student Roll Number (e.g. NOVA-1000)" 
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                style={{ 
                  width: '100%', 
                  padding: '14px 14px 14px 44px', 
                  background: 'rgba(255, 255, 255, 0.02)', 
                  border: '1px solid var(--border-color)', 
                  borderRadius: 'var(--radius-md)', 
                  color: 'var(--text-main)', 
                  outline: 'none',
                  fontSize: '1rem'
                }} 
              />
              <Search size={18} style={{ position: 'absolute', left: '16px', top: '18px', color: 'var(--text-light)' }} />
            </div>
            <button 
              type="submit" 
              disabled={loading}
              className="btn btn-primary" 
              style={{ padding: '14px 28px', fontSize: '1rem', fontWeight: 700, borderRadius: 'var(--radius-md)', cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              {loading ? 'Searching...' : 'Access Portal'}
            </button>
          </form>

          {errorMsg && (
            <div style={{ marginTop: '16px', padding: '12px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', borderRadius: 'var(--radius-sm)', color: '#f87171', fontSize: '0.88rem' }}>
              ⚠ {errorMsg}
            </div>
          )}
        </div>

        {/* Student Data Screen */}
        {studentData && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
            
            {/* Header info card */}
            <div style={{ 
              background: 'var(--bg-card)', 
              border: '1px solid var(--border-color)', 
              borderRadius: 'var(--radius-lg)', 
              padding: '24px 30px', 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              flexWrap: 'wrap',
              gap: '20px'
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--secondary-color)', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '4px' }}>
                  <User size={14} /> Student Profile
                </div>
                <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>{studentData.name}</h2>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Roll Number: <strong style={{ color: 'var(--cta-color)' }}>{studentData.rollNumber}</strong>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ 
                  padding: '6px 16px', 
                  borderRadius: 'var(--radius-full)', 
                  border: '1px solid var(--border-color)', 
                  background: 'rgba(34, 197, 94, 0.08)', 
                  color: 'var(--secondary-color)', 
                  fontSize: '0.85rem', 
                  fontWeight: 600 
                }}>
                  Status: Approved & Enrolled
                </span>
              </div>
            </div>

            {/* Metrics Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
              
              {/* Attendance Card */}
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '24px', textAlign: 'center' }}>
                <div style={{ color: 'var(--text-light)', fontSize: '0.85rem', textTransform: 'uppercase', fontWeight: 600, marginBottom: '16px' }}>Attendance Rate</div>
                <div style={{ fontSize: '2.5rem', fontWeight: 900, color: studentData.attendanceScore >= 90 ? 'var(--secondary-color)' : 'var(--cta-color)' }}>
                  {studentData.attendanceScore}%
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '12px' }}>
                  <Calendar size={12} /> {studentData.missedClassesCount} classes missed
                </div>
              </div>

              {/* Progress Card */}
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '24px', textAlign: 'center' }}>
                <div style={{ color: 'var(--text-light)', fontSize: '0.85rem', textTransform: 'uppercase', fontWeight: 600, marginBottom: '16px' }}>Weekly Milestones</div>
                <div style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--secondary-color)' }}>
                  {studentData.weeklyProgress}%
                </div>
                {/* Simple Progress Bar */}
                <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: 'var(--radius-full)', overflow: 'hidden', marginTop: '12px' }}>
                  <div style={{ width: `${studentData.weeklyProgress}%`, height: '100%', background: 'var(--secondary-color)' }}></div>
                </div>
              </div>

              {/* Ranking Card */}
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '24px', textAlign: 'center' }}>
                <div style={{ color: 'var(--text-light)', fontSize: '0.85rem', textTransform: 'uppercase', fontWeight: 600, marginBottom: '16px' }}>Mock ranking</div>
                <div style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--cta-color)' }}>
                  #{studentData.mockRanking || 'N/A'}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '12px' }}>
                  <Award size={12} /> Top Percentile
                </div>
              </div>

              {/* Predicted IELTS Band Card */}
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '24px', textAlign: 'center' }}>
                <div style={{ color: 'var(--text-light)', fontSize: '0.85rem', textTransform: 'uppercase', fontWeight: 600, marginBottom: '16px' }}>Predicted IELTS Band</div>
                <div style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--accent-color)' }}>
                  {studentData.predictedIeltsBand > 0 ? studentData.predictedIeltsBand.toFixed(1) : 'N/A'}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '12px' }}>
                  <BarChart3 size={12} /> Target Band: 5.5+
                </div>
              </div>

            </div>

            {/* Performance Warnings */}
            {studentData.attendanceScore < 90 && (
              <div style={{ display: 'flex', gap: '14px', alignItems: 'start', padding: '16px 20px', background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.2)', borderRadius: 'var(--radius-md)' }}>
                <ShieldAlert size={20} style={{ color: 'var(--cta-color)', flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <h4 style={{ color: 'var(--text-main)', fontSize: '0.9rem', fontWeight: 700, margin: '0 0 4px 0' }}>Attendance Warning Notice</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', margin: 0, lineHeight: 1.4 }}>
                    Your child's attendance rate ({studentData.attendanceScore}%) has dropped below the target of 90%. Consistent class attendance is vital for target progress. Mentors are following up.
                  </p>
                </div>
              </div>
            )}

            {/* Bottom details split */}
            <div className="parent-bottom-grid" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '30px', alignItems: 'start' }}>
              
              {/* Study Planner progress */}
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '24px' }}>
                <h3 style={{ margin: '0 0 16px 0', fontSize: '1.1rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckSquare size={16} style={{ color: 'var(--secondary-color)' }} /> Study Plan Checkpoint
                </h3>
                {studentData.studyPlanner && studentData.studyPlanner.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {studentData.studyPlanner.map((item, index) => (
                      <div key={index} style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '12px', 
                        padding: '10px 14px', 
                        borderRadius: 'var(--radius-sm)', 
                        background: 'rgba(255,255,255,0.01)', 
                        border: '1px solid rgba(255,255,255,0.03)' 
                      }}>
                        <div style={{ 
                          width: '16px', 
                          height: '16px', 
                          borderRadius: '3px', 
                          border: item.completed ? 'none' : '1px solid var(--text-light)', 
                          backgroundColor: item.completed ? 'var(--secondary-color)' : 'none', 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center',
                          color: '#070A13',
                          fontSize: '0.7rem',
                          fontWeight: 'bold',
                          flexShrink: 0
                        }}>
                          {item.completed && '✓'}
                        </div>
                        <div style={{ 
                          fontSize: '0.85rem', 
                          color: item.completed ? 'var(--text-muted)' : 'var(--text-main)',
                          textDecoration: item.completed ? 'line-through' : 'none' 
                        }}>
                          {item.task} (Week {item.week})
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No study planner tasks assigned yet.</p>
                )}
              </div>

              {/* Enrolled Courses */}
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '24px' }}>
                <h3 style={{ margin: '0 0 16px 0', fontSize: '1.1rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <BookOpen size={16} style={{ color: 'var(--secondary-color)' }} /> Enrolled Programs
                </h3>
                {studentData.enrolledCourses && studentData.enrolledCourses.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {studentData.enrolledCourses.map((c, i) => (
                      <div key={i} style={{ 
                        padding: '12px 16px', 
                        borderRadius: 'var(--radius-sm)', 
                        background: 'rgba(34,197,94,0.04)', 
                        border: '1px solid rgba(34,197,94,0.1)',
                        color: 'var(--text-main)',
                        fontWeight: 600,
                        fontSize: '0.9rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px'
                      }}>
                        <GraduationCap size={16} style={{ color: 'var(--secondary-color)' }} />
                        {c.title}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No programs enrolled yet.</p>
                )}
              </div>

            </div>

          </div>
        )}

      </div>
    </main>
  );
};

export default ParentDashboard;
