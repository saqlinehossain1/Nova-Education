import React, { useState } from 'react';
import { 
  Search, GraduationCap, ShieldAlert, Calendar, User, BookOpen, 
  CreditCard, Phone, CheckCircle2, XCircle, AlertCircle, School, 
  ExternalLink, Lock, LogOut, DollarSign, MapPin
} from 'lucide-react';
import { API_BASE_URL } from '../apiConfig';

const ParentDashboard = () => {
  const [rollNumber, setRollNumber] = useState('');
  const [studentName, setStudentName] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');
  
  const [studentData, setStudentData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeTab, setActiveTab] = useState('attendance'); // 'attendance' | 'batches' | 'payments' | 'profile'

  const handleVerifyAccess = async (e) => {
    e.preventDefault();
    if (!rollNumber.trim() || !studentName.trim() || !guardianPhone.trim()) {
      setErrorMsg('Please enter all mandatory verification fields: Roll Number, Student Name, and Guardian Phone.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setStudentData(null);

    try {
      const res = await fetch(`${API_BASE_URL}/parent/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rollNumber: rollNumber.trim(),
          studentName: studentName.trim(),
          guardianPhone: guardianPhone.trim()
        })
      });

      const data = await res.json();

      if (res.ok) {
        setStudentData(data);
      } else {
        setErrorMsg(data.message || 'Verification failed. Please check the Student Roll Number, Name, and Guardian Phone Number.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Server error verifying student access. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setStudentData(null);
    setRollNumber('');
    setStudentName('');
    setGuardianPhone('');
    setErrorMsg('');
  };

  return (
    <main style={{ minHeight: '85vh', paddingTop: '120px', paddingBottom: '80px' }}>
      <div className="container" style={{ maxWidth: '1080px' }}>
        
        {/* Page Header */}
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <h1 className="section-title">Parent <span>Portal</span></h1>
          <p className="section-subtitle">Secure parent access portal for monitoring verified class attendance, active enrolled batches, and fee payment statements.</p>
        </div>

        {/* Verification Form (When Not Verified) */}
        {!studentData ? (
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-lg)',
            padding: '36px',
            boxShadow: 'var(--shadow-glow-emerald), var(--shadow-sm)',
            maxWidth: '680px',
            margin: '0 auto'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
              <div style={{ padding: '10px', borderRadius: '12px', background: 'rgba(34, 197, 94, 0.1)', color: 'var(--secondary-color)' }}>
                <Lock size={22} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--text-main)', fontWeight: 800 }}>Student Verification Portal</h3>
                <p style={{ margin: '2px 0 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Enter student details to verify identity and access the parent portal dashboard.</p>
              </div>
            </div>

            <form onSubmit={handleVerifyAccess} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {/* Field 1: Student Roll Number */}
              <div>
                <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '8px' }}>
                  Student Roll Number <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="text" 
                    placeholder="e.g. NOVA-1000" 
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value)}
                    style={{ 
                      width: '100%', 
                      padding: '14px 14px 14px 44px', 
                      background: 'rgba(255, 255, 255, 0.03)', 
                      border: '1px solid var(--border-color)', 
                      borderRadius: 'var(--radius-md)', 
                      color: 'var(--text-main)', 
                      outline: 'none',
                      fontSize: '0.98rem'
                    }} 
                  />
                  <Search size={18} style={{ position: 'absolute', left: '16px', top: '16px', color: 'var(--text-light)' }} />
                </div>
              </div>

              {/* Field 2: Student Name */}
              <div>
                <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '8px' }}>
                  Student Full Name <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="text" 
                    placeholder="Enter Student Full Name as registered" 
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    style={{ 
                      width: '100%', 
                      padding: '14px 14px 14px 44px', 
                      background: 'rgba(255, 255, 255, 0.03)', 
                      border: '1px solid var(--border-color)', 
                      borderRadius: 'var(--radius-md)', 
                      color: 'var(--text-main)', 
                      outline: 'none',
                      fontSize: '0.98rem'
                    }} 
                  />
                  <User size={18} style={{ position: 'absolute', left: '16px', top: '16px', color: 'var(--text-light)' }} />
                </div>
              </div>

              {/* Field 3: Guardian Phone Number */}
              <div>
                <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '8px' }}>
                  Guardian Phone Number <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="text" 
                    placeholder="e.g. 01711998877" 
                    value={guardianPhone}
                    onChange={(e) => setGuardianPhone(e.target.value)}
                    style={{ 
                      width: '100%', 
                      padding: '14px 14px 14px 44px', 
                      background: 'rgba(255, 255, 255, 0.03)', 
                      border: '1px solid var(--border-color)', 
                      borderRadius: 'var(--radius-md)', 
                      color: 'var(--text-main)', 
                      outline: 'none',
                      fontSize: '0.98rem'
                    }} 
                  />
                  <Phone size={18} style={{ position: 'absolute', left: '16px', top: '16px', color: 'var(--text-light)' }} />
                </div>
              </div>

              {errorMsg && (
                <div style={{ padding: '14px 16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', borderRadius: 'var(--radius-sm)', color: '#f87171', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <AlertCircle size={18} style={{ flexShrink: 0 }} /> {errorMsg}
                </div>
              )}

              <button 
                type="submit" 
                disabled={loading}
                className="btn btn-primary" 
                style={{ padding: '16px', fontSize: '1.05rem', fontWeight: 700, borderRadius: 'var(--radius-md)', cursor: 'pointer', marginTop: '6px', width: '100%' }}
              >
                {loading ? 'Verifying Student Identity...' : 'Access Parent Portal'}
              </button>
            </form>
          </div>
        ) : (
          /* VERIFIED DASHBOARD DISPLAY */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            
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
              gap: '20px',
              boxShadow: 'var(--shadow-sm)'
            }}>
              <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                <div style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  background: 'rgba(34, 197, 94, 0.12)',
                  border: '2px solid var(--secondary-color)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--secondary-color)',
                  fontWeight: 800,
                  fontSize: '1.5rem',
                  overflow: 'hidden'
                }}>
                  {studentData.profileImage ? (
                    <img src={studentData.profileImage} alt={studentData.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    studentData.name.charAt(0).toUpperCase()
                  )}
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--secondary-color)', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>
                    <CheckCircle2 size={14} /> Verified Student Identity
                  </div>
                  <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)', margin: 0, lineHeight: 1.2 }}>{studentData.name}</h2>
                  <div style={{ display: 'flex', gap: '16px', fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: '6px', flexWrap: 'wrap' }}>
                    <span>Roll Number: <strong style={{ color: 'var(--cta-color)' }}>{studentData.rollNumber}</strong></span>
                    <span>Track: <strong style={{ color: 'var(--text-main)' }}>{studentData.academicCategory}</strong></span>
                    {studentData.college && studentData.college !== 'N/A' && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><School size={13} /> {studentData.college}</span>
                    )}
                  </div>
                </div>
              </div>

              <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px' }}>
                <span style={{ 
                  padding: '8px 18px', 
                  borderRadius: 'var(--radius-full)', 
                  border: studentData.isApproved ? '1px solid rgba(34, 197, 94, 0.3)' : '1px solid rgba(245, 158, 11, 0.3)', 
                  background: studentData.isApproved ? 'rgba(34, 197, 94, 0.1)' : 'rgba(245, 158, 11, 0.1)', 
                  color: studentData.isApproved ? 'var(--secondary-color)' : 'var(--cta-color)', 
                  fontSize: '0.85rem', 
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  {studentData.isApproved ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                  {studentData.isApproved ? 'Status: Approved & Enrolled' : 'Status: Pending Verification'}
                </span>

                <button
                  onClick={handleReset}
                  style={{
                    background: 'transparent',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    padding: '6px 14px',
                    color: 'var(--text-muted)',
                    fontSize: '0.82rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <LogOut size={13} /> Exit Parent Portal
                </button>
              </div>
            </div>

            {/* Real Data Summary Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '18px' }}>
              
              {/* Attendance Metric */}
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '20px 24px', textAlign: 'center' }}>
                <div style={{ color: 'var(--text-light)', fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.5px', marginBottom: '12px' }}>Attendance Rate</div>
                <div style={{ fontSize: '2.5rem', fontWeight: 900, color: studentData.attendanceScore >= 85 ? 'var(--secondary-color)' : 'var(--cta-color)' }}>
                  {studentData.attendanceScore}%
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '10px' }}>
                  <Calendar size={13} /> {studentData.missedClassesCount} missed ({studentData.totalClassesConducted || 0} conducted)
                </div>
              </div>

              {/* Enrolled Batches Count */}
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '20px 24px', textAlign: 'center' }}>
                <div style={{ color: 'var(--text-light)', fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.5px', marginBottom: '12px' }}>Enrolled Batches</div>
                <div style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--secondary-color)' }}>
                  {studentData.enrolledBatches?.length || studentData.enrolledCourses?.length || 0}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '10px' }}>
                  <BookOpen size={13} /> Active Course Batches
                </div>
              </div>

              {/* Total Fees Paid */}
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '20px 24px', textAlign: 'center' }}>
                <div style={{ color: 'var(--text-light)', fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.5px', marginBottom: '12px' }}>Total Payments</div>
                <div style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--accent-color)' }}>
                  ৳{(studentData.paymentHistory?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0).toLocaleString()}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '10px' }}>
                  <CreditCard size={13} /> {studentData.paymentHistory?.length || 0} Statement Records
                </div>
              </div>

              {/* Verified Phone */}
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '20px 24px', textAlign: 'center' }}>
                <div style={{ color: 'var(--text-light)', fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.5px', marginBottom: '12px' }}>Guardian Contact</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '8px' }}>
                  {studentData.guardianPhone || studentData.phoneNumber}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '0.82rem', color: 'var(--secondary-color)', marginTop: '10px' }}>
                  <Phone size={13} /> Verified Guardian Phone
                </div>
              </div>

            </div>

            {/* Attendance Warning Notice */}
            {studentData.attendanceScore < 85 && (
              <div style={{ display: 'flex', gap: '14px', alignItems: 'start', padding: '16px 20px', background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.3)', borderRadius: 'var(--radius-md)' }}>
                <ShieldAlert size={22} style={{ color: 'var(--cta-color)', flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <h4 style={{ color: 'var(--text-main)', fontSize: '0.95rem', fontWeight: 700, margin: '0 0 4px 0' }}>Attendance Warning Notice</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem', margin: 0, lineHeight: 1.45 }}>
                    Your child's class attendance rate ({studentData.attendanceScore}%) has fallen below the 85% mandatory benchmark. Regular attendance is critical for syllabus completion. Please contact academic support for assistance.
                  </p>
                </div>
              </div>
            )}

            {/* Navigation Tabs Bar */}
            <div style={{ 
              display: 'flex', 
              gap: '8px', 
              borderBottom: '1px solid var(--border-color)', 
              paddingBottom: '12px',
              overflowX: 'auto'
            }}>
              {[
                { id: 'attendance', label: 'Attendance History Log', icon: Calendar, count: studentData.attendanceLogs?.length },
                { id: 'batches', label: 'Enrolled Batches & Schedule', icon: BookOpen, count: studentData.enrolledBatches?.length },
                { id: 'payments', label: 'Fee Payments & Statements', icon: CreditCard, count: studentData.paymentHistory?.length },
                { id: 'profile', label: 'Student & Guardian Profile', icon: User }
              ].map(tab => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 18px',
                      borderRadius: 'var(--radius-md)',
                      background: isActive ? 'rgba(34, 197, 94, 0.12)' : 'transparent',
                      border: isActive ? '1px solid rgba(34, 197, 94, 0.3)' : '1px solid transparent',
                      color: isActive ? 'var(--secondary-color)' : 'var(--text-muted)',
                      fontWeight: isActive ? 700 : 500,
                      fontSize: '0.9rem',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <Icon size={16} />
                    {tab.label}
                    {tab.count !== undefined && tab.count > 0 && (
                      <span style={{
                        padding: '2px 8px',
                        borderRadius: 'var(--radius-full)',
                        background: isActive ? 'var(--secondary-color)' : 'rgba(255,255,255,0.08)',
                        color: isActive ? '#070A13' : 'var(--text-light)',
                        fontSize: '0.75rem',
                        fontWeight: 700
                      }}>
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* TAB CONTENT PANELS */}

            {/* 1. Attendance Log Tab */}
            {activeTab === 'attendance' && (
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                  <h3 style={{ margin: 0, fontSize: '1.15rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Calendar size={18} style={{ color: 'var(--secondary-color)' }} /> Chronological Attendance History
                  </h3>
                  <div style={{ display: 'flex', gap: '14px', fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--secondary-color)', fontWeight: 700 }}>Present: {studentData.presentCount || 0}</span>
                    <span style={{ color: '#ef4444', fontWeight: 700 }}>Absent: {studentData.absentCount || 0}</span>
                    <span style={{ color: '#f59e0b', fontWeight: 700 }}>Late: {studentData.lateCount || 0}</span>
                  </div>
                </div>

                {studentData.attendanceLogs && studentData.attendanceLogs.length > 0 ? (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left', color: 'var(--text-light)', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                          <th style={{ padding: '12px 16px' }}>Date</th>
                          <th style={{ padding: '12px 16px' }}>Batch</th>
                          <th style={{ padding: '12px 16px' }}>Topic / Lecture</th>
                          <th style={{ padding: '12px 16px', textAlign: 'center' }}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {studentData.attendanceLogs.map((log, idx) => (
                          <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                            <td style={{ padding: '14px 16px', color: 'var(--text-muted)' }}>
                              {new Date(log.date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                            </td>
                            <td style={{ padding: '14px 16px', fontWeight: 600 }}>{log.batchName}</td>
                            <td style={{ padding: '14px 16px', color: 'var(--text-muted)' }}>L{log.lectureNumber}: {log.topic}</td>
                            <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                              <span style={{
                                padding: '4px 12px',
                                borderRadius: 'var(--radius-full)',
                                fontSize: '0.78rem',
                                fontWeight: 700,
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                background: log.status === 'Present' ? 'rgba(34, 197, 94, 0.12)' : log.status === 'Absent' ? 'rgba(239, 68, 68, 0.12)' : 'rgba(245, 158, 11, 0.12)',
                                color: log.status === 'Present' ? 'var(--secondary-color)' : log.status === 'Absent' ? '#ef4444' : '#f59e0b',
                                border: log.status === 'Present' ? '1px solid rgba(34, 197, 94, 0.25)' : log.status === 'Absent' ? '1px solid rgba(239, 68, 68, 0.25)' : '1px solid rgba(245, 158, 11, 0.25)'
                              }}>
                                {log.status === 'Present' && <CheckCircle2 size={12} />}
                                {log.status === 'Absent' && <XCircle size={12} />}
                                {log.status === 'Late' && <AlertCircle size={12} />}
                                {log.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
                    <Calendar size={40} style={{ opacity: 0.3, marginBottom: '12px' }} />
                    <p style={{ margin: 0, fontSize: '0.95rem' }}>No individual class attendance logs marked yet in the system.</p>
                  </div>
                )}
              </div>
            )}

            {/* 2. Enrolled Batches & Schedule Tab */}
            {activeTab === 'batches' && (
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '24px' }}>
                <h3 style={{ margin: '0 0 20px 0', fontSize: '1.15rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <BookOpen size={18} style={{ color: 'var(--secondary-color)' }} /> Enrolled Courses & Batches
                </h3>

                {studentData.enrolledBatches && studentData.enrolledBatches.length > 0 ? (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '18px' }}>
                    {studentData.enrolledBatches.map((b, idx) => (
                      <div key={idx} style={{ padding: '20px', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
                          <h4 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-main)', fontWeight: 700 }}>{b.name}</h4>
                          <span style={{ padding: '3px 10px', borderRadius: 'var(--radius-full)', background: 'rgba(34, 197, 94, 0.1)', color: 'var(--secondary-color)', fontSize: '0.75rem', fontWeight: 600 }}>
                            {b.classStatus || 'Active'}
                          </span>
                        </div>

                        <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          <div>Program: <strong style={{ color: 'var(--text-main)' }}>{b.courseTitle}</strong></div>
                          <div>Schedule: <strong style={{ color: 'var(--secondary-color)' }}>{b.schedule}</strong></div>
                          <div>Instructor: <strong style={{ color: 'var(--text-main)' }}>{b.teacherName}</strong></div>
                        </div>

                        {/* Lecture Progress */}
                        <div style={{ marginBottom: '12px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-light)', marginBottom: '4px' }}>
                            <span>Lecture Progress</span>
                            <span>Lecture {b.currentLectureNumber} / {b.totalClasses}</span>
                          </div>
                          <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                            <div style={{ width: `${Math.min(100, Math.round((b.currentLectureNumber / (b.totalClasses || 24)) * 100))}%`, height: '100%', background: 'var(--secondary-color)' }}></div>
                          </div>
                        </div>

                        {b.liveClassUrl && (
                          <a 
                            href={b.liveClassUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            style={{ 
                              display: 'inline-flex', 
                              alignItems: 'center', 
                              gap: '6px', 
                              fontSize: '0.82rem', 
                              color: 'var(--secondary-color)', 
                              fontWeight: 600,
                              marginTop: '6px' 
                            }}
                          >
                            Live Class Room Link <ExternalLink size={12} />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                ) : studentData.enrolledCourses && studentData.enrolledCourses.length > 0 ? (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
                    {studentData.enrolledCourses.map((c, i) => (
                      <div key={i} style={{ padding: '16px', borderRadius: 'var(--radius-md)', background: 'rgba(34, 197, 94, 0.04)', border: '1px solid rgba(34, 197, 94, 0.15)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <GraduationCap size={24} style={{ color: 'var(--secondary-color)', flexShrink: 0 }} />
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-main)' }}>{c.title}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>Enrolled Program</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
                    <BookOpen size={40} style={{ opacity: 0.3, marginBottom: '12px' }} />
                    <p style={{ margin: 0, fontSize: '0.95rem' }}>No active batch enrollments found for this student.</p>
                  </div>
                )}
              </div>
            )}

            {/* 3. Fee Payments Tab */}
            {activeTab === 'payments' && (
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '24px' }}>
                <h3 style={{ margin: '0 0 20px 0', fontSize: '1.15rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <CreditCard size={18} style={{ color: 'var(--secondary-color)' }} /> Fee Payment Statements
                </h3>

                {studentData.paymentHistory && studentData.paymentHistory.length > 0 ? (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left', color: 'var(--text-light)', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                          <th style={{ padding: '12px 16px' }}>Program / Item</th>
                          <th style={{ padding: '12px 16px' }}>Amount</th>
                          <th style={{ padding: '12px 16px' }}>Transaction ID</th>
                          <th style={{ padding: '12px 16px' }}>Method</th>
                          <th style={{ padding: '12px 16px' }}>Date</th>
                          <th style={{ padding: '12px 16px', textAlign: 'center' }}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {studentData.paymentHistory.map((pay, idx) => (
                          <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                            <td style={{ padding: '14px 16px', fontWeight: 600 }}>{pay.courseTitle}</td>
                            <td style={{ padding: '14px 16px', fontWeight: 800, color: 'var(--secondary-color)' }}>৳{pay.amount.toLocaleString()}</td>
                            <td style={{ padding: '14px 16px', fontFamily: 'monospace', fontSize: '0.85rem', color: 'var(--cta-color)' }}>{pay.transactionId}</td>
                            <td style={{ padding: '14px 16px', color: 'var(--text-muted)' }}>{pay.paymentMethod}</td>
                            <td style={{ padding: '14px 16px', color: 'var(--text-muted)' }}>
                              {new Date(pay.paymentTime).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                            </td>
                            <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                              <span style={{
                                padding: '3px 10px',
                                borderRadius: 'var(--radius-full)',
                                fontSize: '0.78rem',
                                fontWeight: 700,
                                background: 'rgba(34, 197, 94, 0.12)',
                                color: 'var(--secondary-color)',
                                border: '1px solid rgba(34, 197, 94, 0.25)'
                              }}>
                                {pay.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
                    <CreditCard size={40} style={{ opacity: 0.3, marginBottom: '12px' }} />
                    <p style={{ margin: 0, fontSize: '0.95rem' }}>No payment records found for this student.</p>
                  </div>
                )}
              </div>
            )}

            {/* 4. Student & Guardian Profile Tab */}
            {activeTab === 'profile' && (
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '24px' }}>
                <h3 style={{ margin: '0 0 20px 0', fontSize: '1.15rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <User size={18} style={{ color: 'var(--secondary-color)' }} /> Student & Guardian Information
                </h3>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
                  <div style={{ padding: '16px', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)' }}>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-light)', textTransform: 'uppercase', fontWeight: 700, marginBottom: '6px' }}>Student Roll Number</div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--cta-color)' }}>{studentData.rollNumber}</div>
                  </div>

                  <div style={{ padding: '16px', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)' }}>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-light)', textTransform: 'uppercase', fontWeight: 700, marginBottom: '6px' }}>Academic Track</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)' }}>{studentData.academicCategory}</div>
                  </div>

                  <div style={{ padding: '16px', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)' }}>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-light)', textTransform: 'uppercase', fontWeight: 700, marginBottom: '6px' }}>College / Institution</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)' }}>{studentData.college || 'Not Specified'}</div>
                  </div>

                  <div style={{ padding: '16px', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)' }}>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-light)', textTransform: 'uppercase', fontWeight: 700, marginBottom: '6px' }}>District</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)' }}>{studentData.district || 'Not Specified'}</div>
                  </div>

                  <div style={{ padding: '16px', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)' }}>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-light)', textTransform: 'uppercase', fontWeight: 700, marginBottom: '6px' }}>Guardian Contact Number</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--secondary-color)' }}>{studentData.guardianPhone || 'Not Registered'}</div>
                  </div>

                  <div style={{ padding: '16px', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)' }}>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-light)', textTransform: 'uppercase', fontWeight: 700, marginBottom: '6px' }}>Student Phone / WhatsApp</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)' }}>{studentData.whatsappNumber || studentData.phoneNumber || 'N/A'}</div>
                  </div>

                  <div style={{ padding: '16px', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)' }}>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-light)', textTransform: 'uppercase', fontWeight: 700, marginBottom: '6px' }}>Target University Preference</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--accent-color)' }}>{studentData.preferredUniversity || 'N/A'}</div>
                  </div>

                  <div style={{ padding: '16px', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)' }}>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-light)', textTransform: 'uppercase', fontWeight: 700, marginBottom: '6px' }}>Registration Date</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                      {new Date(studentData.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

      </div>
    </main>
  );
};

export default ParentDashboard;


