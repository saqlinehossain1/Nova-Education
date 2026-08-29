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
import ExamTips from './pages/ExamTips';

import AIConsultantWidget from './components/AIConsultantWidget';

// Route specific page title & meta description configuration for SEO
const routeMetadata = {
  '/': {
    title: 'Nova Education | Next-Gen Learning & Academic Management Platform',
    description: 'Nova Education is a premier academic management and coaching platform for IELTS prep, university admission prep (NSU, BRAC, IUB), and live interactive classes.'
  },
  '/courses': {
    title: 'Academic & IELTS Courses Catalog | Nova Education',
    description: 'Browse all active academic programs, IELTS preparation courses, and university entrance test cohorts at Nova Education.'
  },
  '/free-modules': {
    title: 'Free Assessment & Evaluation Modules | Nova Education',
    description: 'Take free interactive IELTS and academic diagnostic tests online at Nova Education to evaluate your band score readiness.'
  },
  '/exam-tips': {
    title: 'Exam Preparation Tips & Masterclass Guide | Nova Education',
    description: 'Official academic tips and high-yield scoring strategies for IELTS (Listening, Reading, Writing, Speaking) and private university entrance exams (BRAC, NSU, IBA, IUB).'
  },
  '/contact': {
    title: 'Contact Academic Support & Desk | Nova Education',
    description: 'Get in touch with Nova Education admissions, student support, and course coordinators.'
  },
  '/parent': {
    title: 'Parent Monitoring Portal | Nova Education',
    description: 'Secure parent monitoring portal for tracking verified class attendance, active enrolled batches, and fee statements.'
  },
  '/login': {
    title: 'Student & Faculty Portal Login | Nova Education',
    description: 'Log into your Nova Education account to access live class Zoom links, lecture handnotes, attendance records, and announcements.'
  },
  '/student-forum': {
    title: 'Student Forum | Nova Education',
    description: 'Connect with fellow Nova Education students, ask academic questions, and discuss syllabus topics.'
  },
  '/teacher-forum': {
    title: 'Teacher & Faculty Portal | Nova Education',
    description: 'Faculty portal for Nova Education instructors and coordinators.'
  },
  '/dashboard': {
    title: 'Student Portal & Workspace | Nova Education',
    description: 'Your personal Nova Education portal workspace.'
  }
};

const PageTitleHandler = () => {
  const location = useLocation();

  useEffect(() => {
    const path = location.pathname;
    const meta = routeMetadata[path];
    let title = meta?.title;
    let description = meta?.description;

    if (!title) {
      if (path.startsWith('/take-test/')) {
        title = 'Online Exam & Assessment | Nova Education';
        description = 'Take live online assessment tests and simulated exams on Nova Education.';
      } else if (path.startsWith('/courses/')) {
        title = 'Course Details & Admission | Nova Education';
        description = 'View course syllabus, routine schedule, instructor profiles, and enrollment fees at Nova Education.';
      } else {
        title = 'Nova Education | Next-Gen Learning & Academic Management Platform';
        description = 'Nova Education - Next-Gen Academic Management & Online Coaching Platform.';
      }
    }

    document.title = title;

    // Update meta description tag dynamically for SEO
    let metaDescTag = document.querySelector('meta[name="description"]');
    if (metaDescTag) {
      metaDescTag.setAttribute('content', description);
    }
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
          <Route path="/exam-tips" element={<ExamTips />} />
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
