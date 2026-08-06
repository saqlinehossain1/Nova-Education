import React from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, ArrowLeft, Clock, ShieldCheck, Users, Zap } from 'lucide-react';

const StudentForum = () => {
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
          background: 'rgba(34, 197, 94, 0.12)',
          border: '1px solid rgba(34, 197, 94, 0.3)',
          color: 'var(--secondary-color)',
          fontSize: '0.85rem',
          fontWeight: 800,
          marginBottom: '24px',
          boxShadow: '0 0 16px rgba(34, 197, 94, 0.15)'
        }}>
          <Clock size={16} /> FEATURE STATUS: UPCOMING
        </div>

        {/* Hero Glass Card */}
        <div className="glass-panel" style={{ padding: '48px 32px', borderRadius: 'var(--radius-xl)', position: 'relative', overflow: 'hidden' }}>
          
          {/* Animated Glow Icon */}
          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.2) 0%, rgba(16, 185, 129, 0.3) 100%)',
            border: '1px solid rgba(34, 197, 94, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 24px',
            color: 'var(--secondary-color)',
            boxShadow: '0 0 30px rgba(34, 197, 94, 0.3)'
          }}>
            <MessageSquare size={38} />
          </div>

          <h1 style={{ fontSize: '2.4rem', fontWeight: 900, marginBottom: '16px', letterSpacing: '-0.5px' }}>
            Student Community Forum <span style={{ color: 'var(--secondary-color)' }}>Is Upcoming</span>
          </h1>

          <p style={{ fontSize: '1.05rem', color: 'var(--text-muted)', maxWidth: '640px', margin: '0 auto 36px', lineHeight: 1.7 }}>
            We are actively designing a dedicated peer-to-peer discussion &amp; study community for Nova Education students. This feature will be launched in an upcoming platform release!
          </p>

          {/* Feature Highlights Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '40px', textAlign: 'left' }}>
            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '20px' }}>
              <Users size={22} style={{ color: 'var(--secondary-color)', marginBottom: '10px' }} />
              <h4 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '6px' }}>Peer Discussions</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-light)', lineHeight: 1.5, margin: 0 }}>Connect with batchmates to discuss lectures, exam strategies, and course material.</p>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '20px' }}>
              <ShieldCheck size={22} style={{ color: '#3B82F6', marginBottom: '10px' }} />
              <h4 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '6px' }}>Teacher Mentorship</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-light)', lineHeight: 1.5, margin: 0 }}>Get verified guidance and quick problem resolutions directly from lead instructors.</p>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '20px' }}>
              <Zap size={22} style={{ color: '#F59E0B', marginBottom: '10px' }} />
              <h4 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '6px' }}>Resource Sharing</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-light)', lineHeight: 1.5, margin: 0 }}>Exchange practice questions, handnotes, and university admission updates.</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <Link to="/dashboard" className="btn btn-primary" style={{ padding: '12px 28px', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <ArrowLeft size={18} /> Return to Dashboard
            </Link>
            <Link to="/courses" className="btn btn-secondary" style={{ padding: '12px 24px', fontWeight: 700 }}>
              Explore Courses
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
};

export default StudentForum;
