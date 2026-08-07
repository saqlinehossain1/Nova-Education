import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import BackgroundEffect from './components/BackgroundEffect';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';

// Pages
import Home from './pages/Home';
import Courses from './pages/Courses';
import CourseDetails from './pages/CourseDetails';
import Success from './pages/Success';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentForum from './pages/StudentForum';
import TeacherForum from './pages/TeacherForum';
import Dashboard from './pages/Dashboard';
import ParentDashboard from './pages/ParentDashboard';
import FreeModules from './pages/FreeModules';
import TakeTest from './pages/TakeTest';
import Contact from './pages/Contact';

import AIConsultantWidget from './components/AIConsultantWidget';

// Route specific page titles
const routeTitles = {
  '/': 'Nova Education | Next-Gen Learning & Academic Management Platform',
  '/courses': 'Courses Catalog | Nova Education',
  '/free-modules': 'Free Evaluation Tests | Nova Education',
  '/contact': 'Contact & Support Desk | Nova Education',
  '/success': 'Registration Success | Nova Education',
  '/login': 'Account Login | Nova Education',
  '/student-forum': 'Student Forum | Nova Education',
  '/teacher-forum': 'Teacher & Faculty Portal | Nova Education',
  '/dashboard': 'Student Portal & Dashboard | Nova Education',
  '/parent': 'Parent Monitoring Desk | Nova Education',
};

const PageTitleHandler = () => {
  const location = useLocation();

  useEffect(() => {
    const path = location.pathname;
    let title = routeTitles[path];

    if (!title) {
      if (path.startsWith('/take-test/')) {
        title = 'Online Exam & Assessment | Nova Education';
      } else if (path.startsWith('/courses/')) {
        title = 'Course Details | Nova Education';
      } else {
        title = 'Nova Education | Next-Gen Learning & Academic Management Platform';
      }
    }

    document.title = title;
  }, [location]);

  return null;
};

function App() {
  return (
    <Router>
      <PageTitleHandler />
      <ScrollToTop />
      <AuthProvider>
        {/* Animated grid canvas & pointer shadows */}
        <BackgroundEffect />

        {/* Global Navigation Header */}
        <Navbar />

        {/* Route views mapping */}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/free-modules" element={<FreeModules />} />
          <Route path="/take-test/:testType" element={<TakeTest />} />
          <Route path="/courses/:id" element={<CourseDetails />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/success" element={<Success />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Navigate to="/login" replace />} />
          <Route path="/student-forum" element={<StudentForum />} />
          <Route path="/teacher-forum" element={<TeacherForum />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/parent" element={<ParentDashboard />} />
        </Routes>

        {/* Floating AI Academic Consultant Chatbot Widget */}
        <AIConsultantWidget />

        {/* Universal Footer info */}
        <Footer />
      </AuthProvider>
    </Router>
  );
}


export default App;
