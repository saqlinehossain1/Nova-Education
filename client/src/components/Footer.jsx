import React from 'react';
import { Link } from 'react-router-dom';
import TransparentLogo from './TransparentLogo';
import { Mail, Phone, MessageSquare, ExternalLink } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          
          {/* Col 1: Brand Info */}
          <div className="footer-brand">
            <Link to="/" className="logo-container" style={{ display: 'inline-block', marginBottom: '12px' }}>
              <TransparentLogo src="/assets/images/logo_dark.png" theme="dark" alt="Nova Education Logo" className="logo-img" style={{ maxHeight: '44px' }} />
            </Link>
            <p className="footer-desc" style={{ marginTop: '8px' }}>
              Where Futures Begin. Empowering students with world-class admissions preparation, IELTS mentorship, and university target guidance.
            </p>
          </div>

          {/* Col 2: Navigation Links */}
          <div>
            <h4 className="footer-title">Quick Links</h4>
            <ul className="footer-links">
              <li><Link to="/" className="footer-link">Home</Link></li>
              <li><Link to="/courses" className="footer-link">Courses Catalog</Link></li>
              <li><Link to="/free-modules" className="footer-link">Free Evaluation Tests</Link></li>
              <li><Link to="/exam-tips" className="footer-link">Exam Tips & Guide</Link></li>
              <li><Link to="/student-forum" className="footer-link">Student Forum</Link></li>
              <li><Link to="/contact" className="footer-link">Contact & Support Desk</Link></li>
            </ul>
          </div>

          {/* Col 3: Contact & Support */}
          <div>
            <h4 className="footer-title">Contact & Support</h4>
            <ul className="footer-links" style={{ listStyle: 'none', padding: 0 }}>
              <li style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                <Mail size={16} style={{ color: 'var(--secondary-color)', flexShrink: 0 }} />
                <a href="mailto:novaedu.bd@gmail.com" style={{ color: 'inherit', textDecoration: 'none' }} className="footer-link">
                  novaedu.bd@gmail.com
                </a>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                <Phone size={16} style={{ color: 'var(--secondary-color)', flexShrink: 0 }} />
                <a href="tel:01330063423" style={{ color: 'inherit', textDecoration: 'none' }} className="footer-link">
                  01330063423
                </a>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                <MessageSquare size={16} style={{ color: '#22C55E', flexShrink: 0 }} />
                <a href="https://wa.me/8801330063423" target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'none' }} className="footer-link">
                  WhatsApp: 01330063423
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Social Handles */}
          <div>
            <h4 className="footer-title">Connect With Us</h4>
            <p className="footer-desc" style={{ marginTop: 0, marginBottom: '16px' }}>
              Follow our official channels for updates, routines, and announcement alerts.
            </p>
            <div className="social-links" style={{ display: 'flex', gap: '10px' }}>
              <a 
                href="https://www.facebook.com/profile.php?id=61591710370949" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="social-btn" 
                aria-label="Facebook"
                title="Official Facebook Page"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
                </svg>
              </a>
              <a 
                href="https://www.instagram.com/education_nova/" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="social-btn" 
                aria-label="Instagram"
                title="Official Instagram Page"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                </svg>
              </a>
              <a 
                href="#" 
                onClick={(e) => e.preventDefault()} 
                className="social-btn" 
                aria-label="YouTube"
                title="YouTube Channel (Coming Soon)"
                style={{ opacity: 0.8 }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"></path>
                  <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"></polygon>
                </svg>
              </a>
              <a 
                href="#" 
                onClick={(e) => e.preventDefault()} 
                className="social-btn" 
                aria-label="LinkedIn"
                title="LinkedIn Page (Coming Soon)"
                style={{ opacity: 0.8 }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
                  <rect x="2" y="9" width="4" height="12"></rect>
                  <circle cx="4" cy="4" r="2"></circle>
                </svg>
              </a>
            </div>
          </div>

        </div>

        {/* Footer Bottom Bar */}
        <div className="footer-bottom" style={{ borderTop: '1px solid var(--border-color)', marginTop: '40px', paddingTop: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem', color: 'var(--text-muted)', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <p style={{ margin: 0 }}>&copy; {new Date().getFullYear()} Nova Education. All Rights Reserved.</p>
          </div>
          <div>
            <p style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '5px' }}>
              Developed by{' '}
              <a 
                href="https://digital-portfolio-saqline.vercel.app/" 
                target="_blank" 
                rel="noopener noreferrer"
                style={{ 
                  color: 'var(--secondary-color)', 
                  fontWeight: 700, 
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  transition: 'opacity 0.2s ease'
                }}
                onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
                onMouseLeave={e => e.currentTarget.style.opacity = '1'}
              >
                Md Saqline Hossain <ExternalLink size={13} />
              </a>
            </p>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
