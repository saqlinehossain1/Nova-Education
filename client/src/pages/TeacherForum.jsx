import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Clock, ShieldCheck, GraduationCap, Zap } from 'lucide-react';

const TeacherForum = () => {
  return (
    <div style={{ minHeight: '85vh', padding: '120px 20px 60px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="container" style={{ maxWidth: '850px', textAlign: 'center' }}>
        
        {/* Status Badge */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 18px',
          borderRadius: 'var(--radius-full)',
          background: 'rgba(59, 130, 246, 0.12)',
          border: '1px solid rgba(59, 130, 246, 0.3)',
          color: '#60a5fa',
          fontSize: '0.85rem',
          fontWeight: 800,
          marginBottom: '24px',
          boxShadow: '0 0 16px rgba(59, 130, 246, 0.15)'
        }}>
          <Clock size={16} /> INSTRUCTOR PORTAL: UPCOMING
        </div>

        {/* Hero Glass Card */}
        <div className="glass-panel" style={{ padding: '48px 32px', borderRadius: 'var(--radius-xl)', position: 'relative', overflow: 'hidden' }}>
          
          {/* Animated Icon */}
          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(37, 99, 235, 0.3) 100%)',
            border: '1px solid rgba(59, 130, 246, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 24px',
            color: '#60a5fa',
            boxShadow: '0 0 30px rgba(59, 130, 246, 0.3)'
          }}>
            <GraduationCap size={38} />
          </div>

          <h1 style={{ fontSize: '2.4rem', fontWeight: 900, marginBottom: '16px', letterSpacing: '-0.5px' }}>
            Faculty &amp; Teacher Forum <span style={{ color: '#60a5fa' }}>Is Upcoming</span>
          </h1>

          <p style={{ fontSize: '1.05rem', color: 'var(--text-muted)', maxWidth: '640px', margin: '0 auto 36px', lineHeight: 1.7 }}>
            A private collaboration space for Nova Education instructors and academic coordinators to coordinate curriculum, share teaching notes, and track batch performance.
          </p>

          {/* Feature Highlights Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '40px', textAlign: 'left' }}>
            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '20px' }}>
              <GraduationCap size={22} style={{ color: '#60a5fa', marginBottom: '10px' }} />
              <h4 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '6px' }}>Curriculum Alignment</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-light)', lineHeight: 1.5, margin: 0 }}>Collaborate with co-instructors on lecture schedules and syllabus milestones.</p>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '20px' }}>
              <ShieldCheck size={22} style={{ color: 'var(--secondary-color)', marginBottom: '10px' }} />
              <h4 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '6px' }}>Coordinator Sync</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-light)', lineHeight: 1.5, margin: 0 }}>Direct channels between faculty and platform administration.</p>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '20px' }}>
              <Zap size={22} style={{ color: '#F59E0B', marginBottom: '10px' }} />
              <h4 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '6px' }}>Teaching Repository</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-light)', lineHeight: 1.5, margin: 0 }}>Share past admission questions, mock exams, and slide decks.</p>
            </div>
          </div>

          {/* Action Button */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <Link to="/dashboard" className="btn btn-primary" style={{ padding: '12px 28px', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <ArrowLeft size={18} /> Return to Dashboard
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
};

export default TeacherForum;
