import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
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

function App() {
  return (
    <Router>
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
