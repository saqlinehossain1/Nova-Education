import React, { useContext, useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import TransparentLogo from './TransparentLogo';
import { Sun, Moon, ChevronDown, Menu, X, User as UserIcon, LogOut } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }, [mobileOpen]);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileOpen(false);
  };

  const toggleMobile = () => {
    setMobileOpen(!mobileOpen);
  };

  return (
    <header className="header sticky">
      <div className="navbar">
        {/* Brand Logo */}
        <Link to="/" className="logo-container" onClick={() => setMobileOpen(false)}>
          <TransparentLogo 
            src={theme === 'dark' ? '/assets/images/logo_dark.png' : '/assets/images/logo.png'} 
            theme={theme} 
            alt="Nova Education Logo" 
            className="logo-img" 
            style={{ maxHeight: '48px' }} 
          />
        </Link>

        {/* Mobile Backdrop Overlay */}
        {mobileOpen && (
          <div 
            className="nav-backdrop-overlay"
            onClick={() => setMobileOpen(false)} 
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100vw',
              height: '100vh',
              background: 'rgba(0, 0, 0, 0.75)',
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
              zIndex: 998
            }}
          />
        )}

        {/* Store Navigation Menu */}
        <nav className={`nav-menu ${mobileOpen ? 'open' : ''}`}>
          <div className="nav-links-wrapper">
            <NavLink 
              to="/" 
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
              end
            >
              Home
            </NavLink>

            <NavLink 
              to="/courses" 
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              Courses
            </NavLink>

            <NavLink 
              to="/free-modules" 
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
              style={{ display: 'inline-flex', alignItems: 'center' }}
            >
              <span className="highlight-free">Free</span> Module
            </NavLink>

            <NavLink 
              to="/parent" 
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              Parent Portal
            </NavLink>

            {/* Forum Dropdown */}
            <div className="nav-dropdown">
              <span className="nav-link dropdown-toggle">
                Forum <ChevronDown size={14} />
              </span>
              <div className="dropdown-menu-list">
                <Link 
                  to="/student-forum" 
                  className="dropdown-item" 
                  onClick={() => setMobileOpen(false)}
                >
                  Student Forum
                </Link>
                {user && (user.role === 'teacher' || user.role === 'admin') && (
                  <Link 
                    to="/teacher-forum" 
                    className="dropdown-item" 
                    onClick={() => setMobileOpen(false)}
                  >
                    Teacher Forum
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Right Action Controls: Theme + User / Auth */}
          <div className="nav-actions-wrapper">
            {/* Theme Toggle Button */}
            <button 
              onClick={toggleTheme} 
              className="theme-toggle-btn"
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? <Sun size={18} style={{ color: 'var(--cta-color)' }} /> : <Moon size={18} />}
              <span className="mobile-only-label">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
            </button>

            {user ? (
              <div className="user-controls">
                <Link 
                  to="/dashboard" 
                  className="nav-user-pill" 
                  onClick={() => setMobileOpen(false)}
                  title="Go to your dashboard"
                >
                  <UserIcon size={15} style={{ color: 'var(--secondary-color)' }} />
                  <span className="user-name">Hi, {user.name ? user.name.trim().split(/\s+/).slice(0, 2).join(' ') : ''}</span>
                  <span className="user-role-tag">{user.role}</span>
                </Link>

                <button onClick={handleLogout} className="btn-logout" title="Logout">
                  <LogOut size={15} />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="auth-controls">
                <Link to="/login" className="btn-login" onClick={() => setMobileOpen(false)}>
                  Sign In
                </Link>
              </div>
            )}
          </div>
        </nav>

        {/* Mobile Hamburger Toggle Button */}
        <button 
          className={`hamburger ${mobileOpen ? 'open' : ''}`} 
          onClick={toggleMobile}
          aria-label="Toggle Navigation Menu"
        >
          {mobileOpen ? (
            <X size={26} style={{ color: 'var(--secondary-color)' }} />
          ) : (
            <Menu size={26} style={{ color: 'var(--text-main)' }} />
          )}
        </button>
      </div>
    </header>
  );
};

export default Navbar;
