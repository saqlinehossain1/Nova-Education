import React, { useContext, useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import TransparentLogo from './TransparentLogo';
import { API_BASE_URL } from '../apiConfig';
import { 
  ChevronDown, Menu, X, LogOut, ShieldCheck, 
  GraduationCap, LayoutDashboard, Bell, Trash2 
} from 'lucide-react';

const Navbar = () => {
  const { user, token, logout } = useContext(AuthContext);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [forumOpen, setForumOpen] = useState(false);
  const navigate = useNavigate();

  // Notifications State
  const [notificationsList, setNotificationsList] = useState([]);
  const [notificationUnreadCount, setNotificationUnreadCount] = useState(0);
  const [showNotificationPanel, setShowNotificationPanel] = useState(false);
  const desktopNotificationRef = useRef(null);
  const mobileNotificationRef = useRef(null);

  const getDashboardTitle = (role) => {
    if (role === 'admin') return 'Admin Dashboard';
    if (role === 'teacher') return 'Teacher Dashboard';
    if (role === 'student') return 'Student Dashboard';
    return 'Dashboard';
  };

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

  // Click outside listener for notification dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      const isOutsideDesktop = !desktopNotificationRef.current || !desktopNotificationRef.current.contains(event.target);
      const isOutsideMobile = !mobileNotificationRef.current || !mobileNotificationRef.current.contains(event.target);

      if (isOutsideDesktop && isOutsideMobile) {
        setShowNotificationPanel(false);
      }
    };
    if (showNotificationPanel) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [showNotificationPanel]);

  // Fetch Notifications
  const fetchNotifications = async () => {
    if (!token || !user) return;
    try {
      const res = await fetch(`${API_BASE_URL}/notifications`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setNotificationsList(data.notifications || []);
        setNotificationUnreadCount(data.unreadCount || 0);
      }
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 25000);
    return () => clearInterval(interval);
  }, [token, user]);

  const handleMarkAllNotificationsRead = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    try {
      const res = await fetch(`${API_BASE_URL}/notifications/read-all`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setNotificationsList(prev => prev.map(n => ({ ...n, isRead: true })));
        setNotificationUnreadCount(0);
      }
    } catch (err) {
      console.error('Error marking notifications read:', err);
    }
  };

  const handleNotificationClick = (notif) => {
    try {
      if (!notif.isRead) {
        fetch(`${API_BASE_URL}/notifications/${notif._id}/read`, {
          method: 'PUT',
          headers: { Authorization: `Bearer ${token}` }
        }).catch(() => {});

        setNotificationsList(prev => prev.map(n => n._id === notif._id ? { ...n, isRead: true } : n));
        setNotificationUnreadCount(prev => Math.max(0, prev - 1));
      }

      setShowNotificationPanel(false);
      setMobileOpen(false);

      const targetTab = notif.linkTab || 'overview';
      window.dispatchEvent(new CustomEvent('nova_change_tab', { detail: targetTab }));
      navigate('/dashboard', { state: { activeTab: targetTab } });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteNotificationItem = async (e, notifId) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    try {
      const res = await fetch(`${API_BASE_URL}/notifications/${notifId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setNotificationsList(prev => prev.filter(n => n._id !== notifId));
      }
    } catch (err) {
      console.error(err);
    }
  };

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

  // Reusable Notification Bell Component
  const renderNotificationBell = (isMobile = false) => (
    <div style={{ position: 'relative' }} ref={isMobile ? mobileNotificationRef : desktopNotificationRef}>
      <button 
        className="nav-notification-btn" 
        title="Notifications"
        onClick={() => setShowNotificationPanel(!showNotificationPanel)}
        style={{
          background: 'rgba(255, 255, 255, 0.05)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          color: 'var(--text-main)',
          width: '38px',
          height: '38px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          position: 'relative',
          transition: 'all 0.2s ease',
          boxShadow: showNotificationPanel ? '0 0 12px rgba(34, 197, 94, 0.4)' : 'none'
        }}
      >
        <Bell size={18} />

        {notificationUnreadCount > 0 && (
          <span style={{
            position: 'absolute',
            top: '-1px',
            right: '-1px',
            background: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
            color: '#FFFFFF',
            fontSize: '0.62rem',
            fontWeight: 900,
            minWidth: '16px',
            height: '16px',
            padding: '0 4px',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '2px solid rgba(7, 10, 19, 0.95)',
            boxShadow: '0 0 8px rgba(239, 68, 68, 0.7)',
            lineHeight: 1
          }}>
            {notificationUnreadCount > 99 ? '99+' : notificationUnreadCount}
          </span>
        )}
      </button>

      {/* Notification Dropdown Panel */}
      {showNotificationPanel && (
        <div className="glass-panel notification-dropdown-panel" style={{ right: 0, top: '48px' }}>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', paddingBottom: '10px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h4 style={{ margin: 0, fontSize: '0.98rem', fontWeight: 800, color: 'var(--text-main)' }}>Notifications</h4>
              {notificationUnreadCount > 0 && (
                <span style={{ fontSize: '0.72rem', fontWeight: 900, background: 'rgba(34, 197, 94, 0.15)', color: '#22C55E', padding: '2px 8px', borderRadius: 'var(--radius-full)', border: '1px solid rgba(34, 197, 94, 0.3)' }}>
                  {notificationUnreadCount} New
                </span>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {notificationsList.some(n => !n.isRead) && (
                <button 
                  onClick={handleMarkAllNotificationsRead}
                  style={{ background: 'none', border: 'none', color: '#3B82F6', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                >
                  Mark all as read
                </button>
              )}
              <button 
                onClick={() => setShowNotificationPanel(false)}
                title="Close notifications"
                style={{ background: 'rgba(255, 255, 255, 0.06)', border: '1px solid rgba(255, 255, 255, 0.12)', color: 'var(--text-muted)', borderRadius: '50%', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                <X size={14} />
              </button>
            </div>
          </div>

          {/* Notification List */}
          {notificationsList.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '24px 10px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              <Bell size={24} style={{ opacity: 0.3, marginBottom: '6px' }} />
              <p style={{ margin: 0 }}>No notifications yet.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {notificationsList.map(n => {
                const notifIcon = n.type === 'batch_assignment' ? '🎓' : n.type === 'study_material' ? '📚' : n.type === 'complaint_status' ? '📋' : '📢';
                
                return (
                  <div
                    key={n._id}
                    onClick={() => handleNotificationClick(n)}
                    style={{
                      padding: '12px',
                      borderRadius: 'var(--radius-lg)',
                      background: n.isRead ? 'rgba(255, 255, 255, 0.02)' : 'rgba(34, 197, 94, 0.08)',
                      border: n.isRead ? '1px solid rgba(255, 255, 255, 0.04)' : '1px solid rgba(34, 197, 94, 0.25)',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      gap: '10px',
                      alignItems: 'flex-start',
                      position: 'relative'
                    }}
                  >
                    <span style={{ fontSize: '1.2rem', lineHeight: 1 }}>{notifIcon}</span>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3px' }}>
                        <strong style={{ fontSize: '0.84rem', color: 'var(--text-main)', fontWeight: 800 }}>{n.title}</strong>
                        {!n.isRead && (
                          <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#22C55E', boxShadow: '0 0 6px #22C55E' }}></span>
                        )}
                      </div>
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: '0 0 6px 0', lineHeight: 1.4, wordBreak: 'break-word' }}>
                        {n.message}
                      </p>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-light)' }}>
                        {new Date(n.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <button
                      onClick={(e) => handleDeleteNotificationItem(e, n._id)}
                      title="Delete notification"
                      style={{ background: 'none', border: 'none', color: 'var(--text-light)', cursor: 'pointer', padding: '2px', opacity: 0.6 }}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );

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
              to="/exam-tips"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              Exam Tips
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
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
                >
                  <span>Student Forum</span>
                  <span style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--secondary-color)', background: 'rgba(34,197,94,0.12)', padding: '2px 6px', borderRadius: '4px' }}>Upcoming</span>
                </Link>
                {user && (user.role === 'teacher' || user.role === 'admin') && (
                  <Link
                    to="/teacher-forum"
                    className="dropdown-item"
                    onClick={closeMenu}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
                  >
                    <span>Teacher Forum</span>
                    <span style={{ fontSize: '0.68rem', fontWeight: 800, color: '#60a5fa', background: 'rgba(59,130,246,0.12)', padding: '2px 6px', borderRadius: '4px' }}>Upcoming</span>
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="nav-actions-wrapper">
            {user ? (
              <div className="user-controls" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {/* Desktop Notification Bell */}
                <div className="nav-bell-desktop">
                  {renderNotificationBell(false)}
                </div>

                <Link
                  to="/dashboard"
                  className="nav-user-pill"
                  onClick={closeMenu}
                  title={`Go to your ${getDashboardTitle(user?.role)}`}
                >
                  {user?.role === 'admin' ? (
                    <ShieldCheck size={16} style={{ color: '#22C55E', flexShrink: 0 }} />
                  ) : user?.role === 'teacher' ? (
                    <GraduationCap size={16} style={{ color: '#3B82F6', flexShrink: 0 }} />
                  ) : (
                    <LayoutDashboard size={16} style={{ color: '#F59E0B', flexShrink: 0 }} />
                  )}
                  <span className="user-dashboard-title">Dashboard</span>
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

        {/* Header Right Actions (Mobile Notification Bell + Hamburger) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {user && (
            <div className="nav-bell-mobile">
              {renderNotificationBell(true)}
            </div>
          )}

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
      </div>
    </header>
  );
};

export default Navbar;
