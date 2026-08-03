import React, { useContext, useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import TransparentLogo from './TransparentLogo';
import { ChevronDown, Menu, X, User as UserIcon, LogOut } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [forumOpen, setForumOpen] = useState(false);
  const navigate = useNavigate();

  // Always force dark mode
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
    localStorage.setItem('theme', 'dark');
  }, []);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      setForumOpen(false);
    }
  }, [mobileOpen]);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileOpen(false);
    setForumOpen(false);
  };

  const toggleMobile = () => {
    setMobileOpen(!mobileOpen);
  };

  const toggleForum = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setForumOpen((prev) => !prev);
  };

  const closeMenu = () => {
    setMobileOpen(false);
    setForumOpen(false);
  };

  return (
    <header className="header sticky">
      <div className="navbar">
        {/* Brand Logo */}
        <Link to="/" className="logo-container" onClick={closeMenu}>
          <TransparentLogo
            src="/assets/images/logo_dark.png"
            theme="dark"
            alt="Nova Education Logo"
            className="logo-img"
            style={{ maxHeight: '48px' }}
          />
        </Link>

        {/* Mobile Backdrop Overlay */}
        {mobileOpen && (
          <div
            className="nav-backdrop-overlay"
            onClick={closeMenu}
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
              onClick={closeMenu}
              end
            >
              Home
            </NavLink>

            <NavLink
              to="/courses"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              Courses
            </NavLink>

            <NavLink
              to="/free-modules"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
              style={{ display: 'inline-flex', alignItems: 'center' }}
            >
              <span className="highlight-free">Free</span> Module
            </NavLink>

            <NavLink
              to="/parent"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              Parent Portal
            </NavLink>

            <NavLink
              to="/contact"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              Contact
            </NavLink>

            {/* Forum Dropdown */}
            <div className={`nav-dropdown ${forumOpen ? 'expanded' : ''}`}>
              <div
                className="nav-link dropdown-toggle"
                onClick={toggleForum}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    toggleForum(e);
                  }
                }}
              >
                <span>Forum</span>
                <ChevronDown size={14} className={`dropdown-chevron ${forumOpen ? 'open' : ''}`} />
              </div>
              <div className={`dropdown-menu-list ${forumOpen ? 'show' : ''}`}>
                <Link
                  to="/student-forum"
                  className="dropdown-item"
                  onClick={closeMenu}
                >
                  Student Forum
                </Link>
                {user && (user.role === 'teacher' || user.role === 'admin') && (
                  <Link
                    to="/teacher-forum"
                    className="dropdown-item"
                    onClick={closeMenu}
                  >
                    Teacher Forum
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="nav-actions-wrapper">
            {user ? (
              <div className="user-controls">
                <Link
                  to="/dashboard"
                  className="nav-user-pill"
                  onClick={closeMenu}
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
                <Link to="/login" className="btn-login" onClick={closeMenu}>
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
