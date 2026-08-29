import { API_BASE_URL, SERVER_BASE_URL, getImageUrl as resolveImageUrl } from '../apiConfig';
import React, { useState, useEffect, useContext, useRef } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { jsPDF } from 'jspdf';
import { 
  Users, BookOpen, CreditCard, DollarSign, Plus, Settings, Shield, Edit, Loader2, 
  User as UserIcon, CheckSquare, Calendar, Clock, Award, BarChart3, AlertTriangle, Send, 
  MessageCircle, MessageSquare, FileText, CheckCircle2, ShieldCheck, Notebook, PhoneCall, HelpCircle,
  Video, Download, Bell, Layers, ExternalLink, PlayCircle, Check, X, PieChart, Lock, Search, Sparkles, TrendingUp, Filter, ChevronRight, Activity, Trash2, Power, UserPlus, Upload, UserCheck, Zap, Target, Eye, Key, Phone, GraduationCap, Link as LinkIcon, Radio
} from 'lucide-react';

const defaultIeltsQuestions = [
  {
    question: "Select the correct form: 'Neither the instructor nor the students _____ able to access the exam portal yesterday.'",
    options: ["A) was", "B) were", "C) have been", "D) are"],
    correctIndex: 1,
    explanation: "When using 'neither... nor...', the verb agrees with the subject closest to it ('the students' -> 'were')."
  },
  {
    question: "Choose the word closest in meaning to 'SUBSTANTIATE': 'The researcher presented statistical evidence to substantiate her claim.'",
    options: ["A) Contradict", "B) Validate", "C) Simplify", "D) Ignore"],
    correctIndex: 1,
    explanation: "'Substantiate' means to provide evidence to support or prove the truth of something (validate)."
  },
  {
    question: "Read the passage: 'Global urbanization has accelerated, leading to increased pressure on urban infrastructure. However, smart transit solutions have mitigated traffic congestion in tier-one cities.' What is the main idea?",
    options: [
      "A) Urbanization has stopped completely.",
      "B) Traffic congestion cannot be solved.",
      "C) Smart transit helps manage urban congestion caused by growth.",
      "D) Tier-one cities refuse to invest in infrastructure."
    ],
    correctIndex: 2,
    explanation: "The passage connects urban growth challenges with smart transit mitigation solutions."
  },
  {
    question: "Choose the correct option: 'By the time the IELTS exam starts next month, Sarah _____ her preparation for six months.'",
    options: ["A) will complete", "B) will have completed", "C) completed", "D) completes"],
    correctIndex: 1,
    explanation: "Future Perfect tense ('will have completed') expresses an action completed before a specified future time."
  },
  {
    question: "Identify the error in sentence: 'If I was you, I would focus more on Writing Task 2 essay structure.'",
    options: [
      "A) Change 'was' to 'were'",
      "B) Change 'would focus' to 'focus'",
      "C) Change 'more' to 'most'",
      "D) No error"
    ],
    correctIndex: 0,
    explanation: "Subjunctive mood requires 'were' in hypothetical statements ('If I were you')."
  },
  {
    question: "What is the antonym of 'AMBIGUOUS' in academic writing?",
    options: ["A) Obscure", "B) Precise", "C) Vague", "D) Hesitant"],
    correctIndex: 1,
    explanation: "'Ambiguous' means open to more than one interpretation; its antonym is 'Precise'."
  }
];

const LiveDurationTimer = ({ startTime }) => {
  const [elapsed, setElapsed] = useState('00:00:00');

  useEffect(() => {
    if (!startTime) return;
    const start = new Date(startTime).getTime();

    const updateTimer = () => {
      const now = new Date().getTime();
      const diffSec = Math.max(0, Math.floor((now - start) / 1000));
      const hours = Math.floor(diffSec / 3600);
      const minutes = Math.floor((diffSec % 3600) / 60);
      const seconds = diffSec % 60;
      setElapsed(
        [
          hours.toString().padStart(2, '0'),
          minutes.toString().padStart(2, '0'),
          seconds.toString().padStart(2, '0')
        ].join(':')
      );
    };

    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [startTime]);

  return (
    <span style={{ fontFamily: 'monospace', fontWeight: 800, letterSpacing: '1px' }}>
      {elapsed}
    </span>
  );
};

const getUpcomingLectureSchedule = (scheduleStr) => {
  if (!scheduleStr) return { day: 'Scheduled', dateStr: 'As per schedule', isToday: false };

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const fullDayNames = {
    'Sun': 'Sunday', 'Mon': 'Monday', 'Tue': 'Tuesday',
    'Wed': 'Wednesday', 'Thu': 'Thursday', 'Fri': 'Friday', 'Sat': 'Saturday'
  };

  const matchedDays = daysOfWeek.filter(d => scheduleStr.toLowerCase().includes(d.toLowerCase()));
  if (matchedDays.length === 0) return { day: 'Scheduled', dateStr: scheduleStr, isToday: false };

  const today = new Date();
  const currentDayIndex = today.getDay();

  const matchedIndices = matchedDays.map(d => daysOfWeek.indexOf(d)).sort((a, b) => a - b);
  
  let nextIndex = matchedIndices.find(idx => idx >= currentDayIndex);
  let daysUntil = 0;
  if (nextIndex !== undefined) {
    daysUntil = nextIndex - currentDayIndex;
  } else {
    nextIndex = matchedIndices[0];
    daysUntil = (7 - currentDayIndex) + nextIndex;
  }

  const nextDate = new Date();
  nextDate.setDate(today.getDate() + daysUntil);

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dateFormatted = `${daysOfWeek[nextIndex]}, ${monthNames[nextDate.getMonth()]} ${nextDate.getDate()}`;
  
  const timeMatch = scheduleStr.match(/@\s*([0-9:APMapm\s]+)/);
  const timeStr = timeMatch ? ` @ ${timeMatch[1].trim()}` : '';

  return {
    day: fullDayNames[daysOfWeek[nextIndex]],
    dateStr: dateFormatted + timeStr,
    isToday: daysUntil === 0
  };
};

const Dashboard = () => {
  const { user, token, loading: authLoading, refreshUser } = useContext(AuthContext);
  const navigate = useNavigate();

  // Route security - wait for auth loading to finish before checking user
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [user, authLoading, navigate]);

  // Track initial tab initialization once user finishes loading
  const hasInitializedTab = useRef(false);
  const [activeTab, setActiveTab] = useState('overview');
  const location = useLocation();

  useEffect(() => {
    if (location.state?.activeTab) {
      setActiveTab(location.state.activeTab);
    }
  }, [location]);

  useEffect(() => {
    const handleTabEvent = (e) => {
      if (e.detail) {
        setActiveTab(e.detail);
      }
    };
    window.addEventListener('nova_change_tab', handleTabEvent);
    return () => window.removeEventListener('nova_change_tab', handleTabEvent);
  }, []);

  useEffect(() => {
    if (user && !hasInitializedTab.current) {
      hasInitializedTab.current = true;
      const defaultTab = location.state?.activeTab || (user.role === 'admin' ? 'overview' : 'batches');
      setActiveTab(defaultTab);
    }
  }, [user, location]);

  const [globalSearchTerm, setGlobalSearchTerm] = useState('');
  const [studentSearchQuery, setStudentSearchQuery] = useState('');
  const [teacherSearchQuery, setTeacherSearchQuery] = useState('');

  const [stats, setStats] = useState({
    studentsCount: 0,
    teachersCount: 0,
    coursesCount: 0,
    enrollmentsCount: 0,
    totalRevenue: 0
  });
  const [users, setUsers] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [coursesList, setCoursesList] = useState([]);
  const [freeTestsList, setFreeTestsList] = useState([]);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Specification Entities State
  const [batches, setBatches] = useState([]);
  const [batchSegmentFilter, setBatchSegmentFilter] = useState('active');
  const [batchSearchQuery, setBatchSearchQuery] = useState('');
  const [announcements, setAnnouncements] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [myAttendance, setMyAttendance] = useState([]);
  const [selectedStudentAttendanceBatchId, setSelectedStudentAttendanceBatchId] = useState('');
  const [payouts, setPayouts] = useState([]);

  // Teacher Payout Management State
  const [payoutSearchQuery, setPayoutSearchQuery] = useState('');
  const [payoutCourseFilter, setPayoutCourseFilter] = useState('all');
  const [payoutBatchFilter, setPayoutBatchFilter] = useState('all');
  const [payoutAssignmentFilter, setPayoutAssignmentFilter] = useState('all');

  const [selectedTeacherForPayout, setSelectedTeacherForPayout] = useState(null);
  const [payoutForm, setPayoutForm] = useState({
    payoutType: 'Per Class',
    batchId: '',
    monthYear: new Date().toISOString().substring(0, 7),
    lectureNumber: 1,
    lectureTopic: '',
    lectureDate: new Date().toISOString().substring(0, 10),
    amount: 0,
    adminNotes: 'Teacher payout issued by Nova Administration.'
  });
  const [payoutModalMsg, setPayoutModalMsg] = useState('');
  const [showPayoutConfirmModal, setShowPayoutConfirmModal] = useState(false);
  const [isSubmittingPayout, setIsSubmittingPayout] = useState(false);

  // Teacher Lecture Session Logs State (Admin & Teacher)
  const [sessionLogs, setSessionLogs] = useState([]);
  const [sessionLogsSummary, setSessionLogsSummary] = useState({
    totalSessions: 0,
    completedSessionsCount: 0,
    totalTeachingHours: 0,
    totalDurationMinutes: 0,
    avgDurationMinutes: 0,
    activeLiveCount: 0
  });
  const [sessionLogsLoading, setSessionLogsLoading] = useState(false);
  const [sessionLogsSearch, setSessionLogsSearch] = useState('');
  const [sessionLogsTeacherFilter, setSessionLogsTeacherFilter] = useState('all');
  const [sessionLogsCourseFilter, setSessionLogsCourseFilter] = useState('all');
  const [sessionLogsBatchFilter, setSessionLogsBatchFilter] = useState('all');
  const [sessionLogsStatusFilter, setSessionLogsStatusFilter] = useState('all');

  // Live Class Bound Attendance State
  const [liveAttendanceMap, setLiveAttendanceMap] = useState({});
  const [activeLiveAttendanceBatchId, setActiveLiveAttendanceBatchId] = useState(null);
  const [liveAttendanceSaveMsg, setLiveAttendanceSaveMsg] = useState('');

  // Admin Categorized Attendance State
  const [allAttendanceLogs, setAllAttendanceLogs] = useState([]);
  const [attendanceCourseFilter, setAttendanceCourseFilter] = useState('all');
  const [selectedSessionDetail, setSelectedSessionDetail] = useState(null);
  const [selectedBatchForReport, setSelectedBatchForReport] = useState(null);
  const [selectedSessionDateId, setSelectedSessionDateId] = useState('latest');
  const [attendanceSearchQuery, setAttendanceSearchQuery] = useState('');
  // Admin Attendance Tracker drill-down state
  const [atCourse, setAtCourse] = useState('all');
  const [atBatchStatus, setAtBatchStatus] = useState('all');
  const [atBatch, setAtBatch] = useState(null);
  const [atExpandedRow, setAtExpandedRow] = useState(null);

  // Payment Management Tab State (Admin & Student)
  const [adminPaymentSubTab, setAdminPaymentSubTab] = useState('students');
  const [adminPaymentCourseFilter, setAdminPaymentCourseFilter] = useState('all');
  const [adminPaymentSearch, setAdminPaymentSearch] = useState('');
  const [selectedReceiptCourse, setSelectedReceiptCourse] = useState(null);

  // Complaints Management State
  const [complaints, setComplaints] = useState([]);
  const [complaintForm, setComplaintForm] = useState({
    category: 'Against Instructor',
    title: '',
    description: '',
    proofImage: '',
    externalLink: ''
  });
  const [complaintImageFile, setComplaintImageFile] = useState(null);
  const [isUploadingComplaintImage, setIsUploadingComplaintImage] = useState(false);
  const [complaintMsg, setComplaintMsg] = useState('');
  const [selectedComplaintDetail, setSelectedComplaintDetail] = useState(null);
  const [complaintFilterStatus, setComplaintFilterStatus] = useState('all');
  const [complaintFilterCourse, setComplaintFilterCourse] = useState('all');
  const [complaintFilterBatch, setComplaintFilterBatch] = useState('all');
  const [deleteComplaintConfirmId, setDeleteComplaintConfirmId] = useState(null);
  const [withdrawComplaintConfirmId, setWithdrawComplaintConfirmId] = useState(null);

  // Announcement Read & Notification State
  const [readAnnouncementIds, setReadAnnouncementIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('nova_read_announcement_ids') || '[]');
    } catch (e) {
      return [];
    }
  });
  const [showAnnouncementPopup, setShowAnnouncementPopup] = useState(false);
  const [latestUnreadAnnouncement, setLatestUnreadAnnouncement] = useState(null);

  // In-App Notification System State
  const [notificationsList, setNotificationsList] = useState([]);
  const [notificationUnreadCount, setNotificationUnreadCount] = useState(0);
  const [showNotificationPanel, setShowNotificationPanel] = useState(false);
  const notificationRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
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

  const handleMarkAllNotificationsRead = async () => {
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

  const handleNotificationClick = async (notif) => {
    try {
      if (!notif.isRead) {
        fetch(`${API_BASE_URL}/notifications/${notif._id}/read`, {
          method: 'PUT',
          headers: { Authorization: `Bearer ${token}` }
        }).catch(() => {});

        setNotificationsList(prev => prev.map(n => n._id === notif._id ? { ...n, isRead: true } : n));
        setNotificationUnreadCount(prev => Math.max(0, prev - 1));
      }

      if (notif.linkTab) {
        setActiveTab(notif.linkTab);
      }

      setShowNotificationPanel(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteNotificationItem = async (e, notifId) => {
    e.stopPropagation();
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

  // Unread announcements calculation
  const unreadAnnouncements = announcements.filter(a => !readAnnouncementIds.includes(a._id));
  const unreadCount = unreadAnnouncements.length;

  useEffect(() => {
    // Intrusive bottom-right popup toast disabled per user preference
    setShowAnnouncementPopup(false);
  }, [announcements, readAnnouncementIds, user]);

  const markAllAnnouncementsRead = () => {
    const allIds = announcements.map(a => a._id);
    const updated = Array.from(new Set([...readAnnouncementIds, ...allIds]));
    setReadAnnouncementIds(updated);
    try {
      localStorage.setItem('nova_read_announcement_ids', JSON.stringify(updated));
    } catch (e) { console.error(e); }
    setShowAnnouncementPopup(false);
  };

  const markSingleAnnouncementRead = (id) => {
    const updated = Array.from(new Set([...readAnnouncementIds, id]));
    setReadAnnouncementIds(updated);
    try {
      localStorage.setItem('nova_read_announcement_ids', JSON.stringify(updated));
    } catch (e) { console.error(e); }
    if (latestUnreadAnnouncement?._id === id) {
      setShowAnnouncementPopup(false);
    }
  };

  // RBAC Helper
  const hasPermission = (permission) => {
    if (user?.role !== 'admin') return false;
    // Default/Primary admin or explicitly assigned super_admin gets full access
    if (!user?.adminPermissions || user.adminPermissions.length === 0 || user.adminPermissions.includes('super_admin')) return true;
    return user?.adminPermissions?.includes(permission);
  };

  // Profile Form States
  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
    phoneNumber: '',
    college: '',
    district: '',
    preferredUniversity: '',
    password: '',
    confirmPassword: '',
    profileImage: ''
  });
  const [profileMsg, setProfileMsg] = useState('');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // User Management Modal State (Admin)
  const [selectedUserForEdit, setSelectedUserForEdit] = useState(null);
  const [selectedUserForView, setSelectedUserForView] = useState(null);
  const [showPasswordInView, setShowPasswordInView] = useState(false);
  const [userModalForm, setUserModalForm] = useState({});
  const [userModalMsg, setUserModalMsg] = useState('');

  // Admin Creation Drawer (Super Admin only)
  const [isCreateAdminOpen, setIsCreateAdminOpen] = useState(false);
  const [newAdminForm, setNewAdminForm] = useState({
    name: '', email: '', password: '', confirmPassword: '', phoneNumber: '', adminPermissions: []
  });
  const [createAdminMsg, setCreateAdminMsg] = useState('');

  // Coordinator Creation Drawer (Admin only)
  const [isCreateCoordinatorOpen, setIsCreateCoordinatorOpen] = useState(false);
  const [newCoordinatorForm, setNewCoordinatorForm] = useState({
    name: '', email: '', password: '', confirmPassword: '', phoneNumber: ''
  });
  const [createCoordinatorMsg, setCreateCoordinatorMsg] = useState('');
  
  // Instructor Creation Drawer
  const [isCreateTeacherOpen, setIsCreateTeacherOpen] = useState(false);
  const [newTeacherForm, setNewTeacherForm] = useState({ 
    name: '', email: '', password: '', confirmPassword: '', phoneNumber: '',
    address: '', institute: '', paymentType: 'Monthly', paymentAmount: ''
  });
  const [createTeacherMsg, setCreateTeacherMsg] = useState('');

  // Student Creation Drawer
  const [isCreateStudentOpen, setIsCreateStudentOpen] = useState(false);
  const [newStudentForm, setNewStudentForm] = useState({
    name: '', email: '', password: '', confirmPassword: '', phoneNumber: '',
    guardianPhone: '', whatsappNumber: '',
    college: '', district: '', preferredUniversity: '', rollNumber: '',
    academicCategory: 'SSC/HSC',
    courseIds: [], paymentAmount: ''
  });
  const [createStudentMsg, setCreateStudentMsg] = useState('');

  // Course Management State & 2 Segments (Admin)
  const [courseSegment, setCourseSegment] = useState('free-tests'); // 'free-tests' vs 'paid-courses'
  
  // Paid Course Form
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [courseForm, setCourseForm] = useState({
    title: '',
    description: '',
    price: '',
    discountPercent: '',
    duration: '',
    lecturesCount: '',
    teacherAttendanceThresholdMinutes: 90,
    syllabus: '',
    whoShouldJoin: '',
    overview: '',
    features: '',
    image: '',
    segment: 'Academics'
  });
  const [courseMsg, setCourseMsg] = useState('');
  const [editingCourseId, setEditingCourseId] = useState(null);

  // Free Evaluation Test Module Form
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  const [testModuleForm, setTestModuleForm] = useState({
    title: '',
    description: '',
    cooldownDays: 10,
    timeLimitMinutes: 15,
    passThresholdPercent: 50,
    listeningAudioUrl: '',
    readingPassage: '',
    speakingPrompt: '',
    syllabusInput: '',
    featuresInput: '',
    testQuestions: defaultIeltsQuestions
  });
  const [testModuleMsg, setTestModuleMsg] = useState('');
  const [editingTestId, setEditingTestId] = useState(null);

  // Module-specific AI Question Generation State
  const [aiModuleLoading, setAiModuleLoading] = useState({ listening: false, reading: false, writing: false, speaking: false });
  const [aiModulePromptInput, setAiModulePromptInput] = useState({ listening: '', reading: '', writing: '', speaking: '' });
  const [aiModuleMsg, setAiModuleMsg] = useState({ listening: '', reading: '', writing: '', speaking: '' });

  const handleGenerateModuleAiQuestions = async (moduleType) => {
    const target = moduleType.toLowerCase();
    setAiModuleLoading(prev => ({ ...prev, [target]: true }));
    setAiModuleMsg(prev => ({ ...prev, [target]: `✨ AI is generating ${target.toUpperCase()} questions...` }));

    let promptText = aiModulePromptInput[target] || '';
    if (target === 'listening' && !promptText) promptText = testModuleForm.listeningAudioUrl || 'Academic seminar audio track';
    if (target === 'reading' && !promptText) promptText = testModuleForm.readingPassage || 'Academic renewable energy passage';
    if (target === 'writing' && !promptText) promptText = 'IELTS Writing Task 2 Essay';
    if (target === 'speaking' && !promptText) promptText = testModuleForm.speakingPrompt || 'IELTS Speaking Part 2 Cue Card Topic';

    try {
      const res = await fetch(`${API_BASE_URL}/ai/generate-questions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          moduleType: target,
          promptInput: promptText,
          listeningAudioUrl: testModuleForm.listeningAudioUrl,
          testTitle: testModuleForm.title || 'Diagnostic Placement Test'
        })
      });

      const data = await res.json();
      if (res.ok && data.questions) {
        setTestModuleForm(prev => {
          const currentQuestions = prev.testQuestions || [];
          const otherModuleQuestions = currentQuestions.filter(q => (q.section || '').toLowerCase() !== target);
          const newQuestions = [...otherModuleQuestions, ...data.questions];

          return {
            ...prev,
            listeningAudioUrl: data.listeningAudioUrl || prev.listeningAudioUrl,
            readingPassage: data.readingPassage || prev.readingPassage,
            speakingPrompt: data.speakingPrompt || prev.speakingPrompt,
            testQuestions: newQuestions
          };
        });

        setAiModuleMsg(prev => ({ ...prev, [target]: `✅ Generated ${data.questions.length} ${target.toUpperCase()} question(s)!` }));
        setTimeout(() => {
          setAiModuleMsg(prev => ({ ...prev, [target]: '' }));
        }, 3000);
      } else {
        setAiModuleMsg(prev => ({ ...prev, [target]: data.message || 'Failed to generate questions' }));
      }
    } catch (err) {
      console.error(err);
      setAiModuleMsg(prev => ({ ...prev, [target]: 'Server error generating questions' }));
    } finally {
      setAiModuleLoading(prev => ({ ...prev, [target]: false }));
    }
  };

  const renderModuleQuestionsBlock = (targetSection) => {
    const matchingQs = (testModuleForm.testQuestions || [])
      .map((q, idx) => ({ ...q, originalIndex: idx }))
      .filter(q => (q.section || 'general').toLowerCase() === targetSection.toLowerCase());

    return (
      <div style={{ marginTop: '16px', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
          <h6 style={{ margin: 0, fontWeight: 800, fontSize: '0.85rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            Questions in {targetSection.toUpperCase()} Module ({matchingQs.length})
          </h6>
          <button
            type="button"
            onClick={() => {
              setTestModuleForm(prev => ({
                ...prev,
                testQuestions: [
                  ...(prev.testQuestions || []),
                  {
                    section: targetSection,
                    questionType: targetSection === 'writing' ? 'writing' : targetSection === 'speaking' ? 'speaking' : 'mcq',
                    question: `New ${targetSection.toUpperCase()} Question Prompt`,
                    options: targetSection === 'writing' || targetSection === 'speaking' ? [] : ['A) Option 1', 'B) Option 2', 'C) Option 3', 'D) Option 4'],
                    correctIndex: 0,
                    correctAnswerText: '',
                    explanation: '',
                    maxMarks: targetSection === 'writing' || targetSection === 'speaking' ? 10 : 1
                  }
                ]
              }));
            }}
            className="btn btn-secondary" style={{ padding: '4px 10px', fontSize: '0.75rem', fontWeight: 700 }}
          >
            <Plus size={12} /> Add Manual {targetSection.toUpperCase()} Question
          </button>
        </div>

        {matchingQs.length === 0 ? (
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic', padding: '10px 0' }}>
            No questions added for this module yet. Click the AI generator button above or add a manual question.
          </div>
        ) : (
          matchingQs.map((q, sIdx) => {
            const qIdx = q.originalIndex;
            const qType = q.questionType || 'mcq';

            return (
              <div key={qIdx} style={{ marginBottom: '12px', padding: '12px', borderRadius: 'var(--radius-md)', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 800, fontSize: '0.8rem', color: 'var(--secondary-color)' }}>Q#{sIdx + 1}</span>
                    <select
                      value={qType}
                      onChange={e => {
                        const updated = [...testModuleForm.testQuestions];
                        const newType = e.target.value;
                        if (testModuleForm.kind === 'admission' && newType !== 'mcq') return;
                        updated[qIdx].questionType = newType;
                        if (newType === 'true_false') {
                          updated[qIdx].options = ['True', 'False', 'Not Given'];
                        } else if ((newType === 'mcq' || newType === 'list_of_headings') && (!updated[qIdx].options || updated[qIdx].options.length === 0)) {
                          updated[qIdx].options = newType === 'list_of_headings' 
                            ? ['i. Heading 1', 'ii. Heading 2', 'iii. Heading 3', 'iv. Heading 4']
                            : ['A) Option 1', 'B) Option 2', 'C) Option 3', 'D) Option 4'];
                        }
                        setTestModuleForm({ ...testModuleForm, testQuestions: updated });
                      }}
                      style={{ padding: '3px 6px', borderRadius: 'var(--radius-sm)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)', fontSize: '0.75rem', fontWeight: 700 }}
                    >
                      <option value="mcq">📌 MCQ</option>
                      <option value="true_false">⚖️ True / False / Not Given</option>
                      <option value="fill_in_the_blank">✏️ Fill in Blank</option>
                      <option value="direct_question">❓ Direct Short Answer</option>
                      <option value="list_of_headings">🏷️ List of Headings</option>
                      <option value="writing">📝 Essay Task</option>
                      <option value="speaking">🗣️ Speaking Cue Card Task</option>
                    </select>
                  </div>

                  <button 
                    type="button" 
                    onClick={() => {
                      const updated = [...testModuleForm.testQuestions];
                      updated.splice(qIdx, 1);
                      setTestModuleForm({ ...testModuleForm, testQuestions: updated });
                    }}
                    style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700 }}
                  >
                    Remove
                  </button>
                </div>

                {/* Question Text Prompt */}
                {qType === 'writing' || qType === 'speaking' ? (
                  <textarea
                    rows="2"
                    placeholder="Enter prompt instructions..."
                    value={q.question}
                    onChange={e => {
                      const updated = [...testModuleForm.testQuestions];
                      updated[qIdx].question = e.target.value;
                      setTestModuleForm({ ...testModuleForm, testQuestions: updated });
                    }}
                    style={{ width: '100%', boxSizing: 'border-box', padding: '6px 8px', marginBottom: '6px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.8)', color: 'var(--text-main)', fontSize: '0.8rem' }}
                  ></textarea>
                ) : (
                  <input 
                    type="text" placeholder="Enter question prompt..."
                    value={q.question}
                    onChange={e => {
                      const updated = [...testModuleForm.testQuestions];
                      updated[qIdx].question = e.target.value;
                      setTestModuleForm({ ...testModuleForm, testQuestions: updated });
                    }}
                    style={{ width: '100%', boxSizing: 'border-box', padding: '6px 8px', marginBottom: '6px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.8)', color: 'var(--text-main)', fontSize: '0.8rem' }}
                  />
                )}

                {/* Type specific fields */}
                {(qType === 'mcq' || qType === 'list_of_headings') && (
                  <div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '6px', marginBottom: '6px' }}>
                      {(q.options || ['Option 1', 'Option 2', 'Option 3', 'Option 4']).map((opt, optIdx) => (
                        <input 
                          key={optIdx}
                          type="text"
                          value={opt}
                          onChange={e => {
                            const updated = [...testModuleForm.testQuestions];
                            updated[qIdx].options[optIdx] = e.target.value;
                            setTestModuleForm({ ...testModuleForm, testQuestions: updated });
                          }}
                          style={{ width: '100%', boxSizing: 'border-box', padding: '6px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.8)', color: 'var(--text-main)', fontSize: '0.78rem' }}
                        />
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                      <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Correct Option:</label>
                      <select 
                        value={q.correctIndex || 0}
                        onChange={e => {
                          const updated = [...testModuleForm.testQuestions];
                          updated[qIdx].correctIndex = Number(e.target.value);
                          setTestModuleForm({ ...testModuleForm, testQuestions: updated });
                        }}
                        style={{ padding: '4px 8px', borderRadius: 'var(--radius-sm)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)', fontSize: '0.78rem', fontWeight: 700 }}
                      >
                        {(q.options || []).map((opt, optIdx) => (
                          <option key={optIdx} value={optIdx}>Option {optIdx + 1}: {opt}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {qType === 'true_false' && (
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', margin: '4px 0' }}>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Correct Value:</label>
                    <select 
                      value={q.correctIndex || 0}
                      onChange={e => {
                        const updated = [...testModuleForm.testQuestions];
                        updated[qIdx].correctIndex = Number(e.target.value);
                        setTestModuleForm({ ...testModuleForm, testQuestions: updated });
                      }}
                      style={{ padding: '4px 8px', borderRadius: 'var(--radius-sm)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)', fontSize: '0.78rem' }}
                    >
                      <option value={0}>True</option>
                      <option value={1}>False</option>
                      <option value={2}>Not Given</option>
                    </select>
                  </div>
                )}

                {(qType === 'fill_in_the_blank' || qType === 'direct_question') && (
                  <div style={{ margin: '4px 0' }}>
                    <input 
                      type="text" placeholder="Exact correct answer keyword..."
                      value={q.correctAnswerText || ''}
                      onChange={e => {
                        const updated = [...testModuleForm.testQuestions];
                        updated[qIdx].correctAnswerText = e.target.value;
                        setTestModuleForm({ ...testModuleForm, testQuestions: updated });
                      }}
                      style={{ width: '100%', padding: '6px 8px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.8)', color: 'var(--text-main)', fontSize: '0.78rem' }}
                    />
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    );
  };

  // Batch Management Modal & Process State
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [editingBatchId, setEditingBatchId] = useState(null);
  const [batchModalStep, setBatchModalStep] = useState(1);
  const [batchForm, setBatchForm] = useState({
    name: '',
    course: '',
    teacher: '',
    students: [],
    scheduleDate: new Date().toISOString().split('T')[0],
    startTime: '14:00',
    endTime: '16:00',
    scheduleTime: '02:00 PM - 04:00 PM',
    scheduleDays: 'Sat / Mon / Wed',
    liveClassUrl: 'https://zoom.us/j/novaeducationlive'
  });
  const [batchStudentSearch, setBatchStudentSearch] = useState('');
  const [showAllPlatformStudents, setShowAllPlatformStudents] = useState(false);
  const [studentCategoryFilter, setStudentCategoryFilter] = useState('All');
  const [studentCourseFilter, setStudentCourseFilter] = useState('All');
  const [studentBatchFilter, setStudentBatchFilter] = useState('All');
  const [teacherCourseFilter, setTeacherCourseFilter] = useState('All');
  const [teacherBatchFilter, setTeacherBatchFilter] = useState('All');
  const [batchRosterCategoryFilter, setBatchRosterCategoryFilter] = useState('All');
  const [batchMsg, setBatchMsg] = useState('');

  // Batch Analytics & Roster Report Modal State
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportActiveTab, setReportActiveTab] = useState('summary'); // 'summary' | 'roster' | 'sessions'
  const [reportSearchQuery, setReportSearchQuery] = useState('');

  // Live Class Link & Lecture Edit Modal State
  const [editingLiveLinkBatch, setEditingLiveLinkBatch] = useState(null);
  const [liveLinkInput, setLiveLinkInput] = useState('');
  const [lectureNumberInput, setLectureNumberInput] = useState(1);
  const [lectureTopicInput, setLectureTopicInput] = useState('');
  const [liveLinkMsg, setLiveLinkMsg] = useState('');

  const handleSaveLiveClassLink = async (e) => {
    e.preventDefault();
    if (!editingLiveLinkBatch) return;

    setLiveLinkMsg('Launching Live Class Session...');
    try {
      const res = await fetch(`${API_BASE_URL}/batches/${editingLiveLinkBatch._id}/start-class`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          liveClassUrl: liveLinkInput,
          currentLectureNumber: parseInt(lectureNumberInput, 10) || 1,
          currentLectureTopic: lectureTopicInput
        })
      });

      if (res.ok) {
        setLiveLinkMsg('Live Class session launched successfully!');
        await Promise.all([fetchBatches(), fetchSessionLogs()]);
        setTimeout(() => {
          setEditingLiveLinkBatch(null);
          setLiveLinkMsg('');
        }, 600);
      } else {
        const data = await res.json();
        setLiveLinkMsg(data.message || 'Failed to start live class session');
      }
    } catch (err) {
      setLiveLinkMsg('Server error starting live class session');
    }
  };

  const handleToggleLiveStudentStatus = (batchId, studentId, status) => {
    setLiveAttendanceMap(prev => ({
      ...prev,
      [batchId]: {
        ...(prev[batchId] || {}),
        [studentId]: status
      }
    }));
  };

  const handleSaveLiveAttendance = async (batch) => {
    const studentMap = liveAttendanceMap[batch._id] || {};
    const records = (batch.students || []).map(s => {
      const sId = s._id ? s._id : s;
      return {
        student: sId,
        status: studentMap[sId] || 'Present'
      };
    });

    setLiveAttendanceSaveMsg('Saving live attendance...');
    try {
      const res = await fetch(`${API_BASE_URL}/attendance`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          batch: batch._id,
          date: new Date(),
          records
        })
      });

      if (res.ok) {
        setLiveAttendanceSaveMsg('✅ Live class attendance committed!');
        await Promise.all([fetchBatches(), fetchAllAttendanceReports()]);
        setTimeout(() => setLiveAttendanceSaveMsg(''), 2500);
      } else {
        const data = await res.json();
        setLiveAttendanceSaveMsg(data.message || 'Failed to save live attendance');
      }
    } catch (err) {
      setLiveAttendanceSaveMsg('Server error saving live attendance');
    }
  };

  const handleEndLiveClassSession = (batch) => {
    triggerDeleteConfirm(
      `End Lecture #${batch.currentLectureNumber || 1}`,
      `Are you sure you want to end Lecture #${batch.currentLectureNumber || 1}? This will record the lecture as completed, finalize live attendance records, calculate class duration, and advance to the next lecture.`,
      async () => {
        try {
          const studentMap = liveAttendanceMap[batch._id] || {};
          const records = (batch.students || []).map(s => {
            const sId = s._id ? s._id : s;
            return {
              student: sId,
              status: studentMap[sId] || 'Present'
            };
          });

          const res = await fetch(`${API_BASE_URL}/batches/${batch._id}/end-class`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ records })
          });
          if (res.ok) {
            const data = await res.json();
            await Promise.all([fetchBatches(), fetchSessionLogs(), fetchAllAttendanceReports()]);
            
            const dur = data.sessionSummary?.durationMinutes || 0;
            const hours = Math.floor(dur / 60);
            const mins = dur % 60;
            const durationText = hours > 0 ? `${hours} hr ${mins} mins` : `${mins} mins`;
            
            alert(`✅ Lecture #${data.sessionSummary?.lectureNumber || batch.currentLectureNumber} ended successfully!\n⏱️ Duration Recorded: ${durationText}\n📋 Live Attendance Finalized for ${records.length} Enrolled Students\n🚀 Cohort auto-advanced to Lecture #${data.batch?.currentLectureNumber || (batch.currentLectureNumber + 1)}.`);
          } else {
            const data = await res.json();
            alert(data.message || 'Failed to end lecture session');
          }
        } catch (err) { console.error('Error ending class session:', err); }
      },
      'Yes, End'
    );
  };

  const fetchBatchReport = async (batchId) => {
    setReportLoading(true);
    setIsReportModalOpen(true);
    try {
      const res = await fetch(`${API_BASE_URL}/batches/${batchId}/report`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setReportData(data);
      } else {
        const err = await res.json();
        alert(err.message || 'Failed to load batch report');
      }
    } catch (err) {
      console.error('Error fetching batch report:', err);
    } finally {
      setReportLoading(false);
    }
  };

  // Delete Confirmation Modal State & Helper
  const [deleteConfirmModal, setDeleteConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmText: 'Yes, Delete',
    onConfirm: null
  });

  const triggerDeleteConfirm = (title, message, onConfirmCallback, confirmText = 'Yes, Delete') => {
    setDeleteConfirmModal({
      isOpen: true,
      title: title || 'Confirm Deletion',
      message: message || 'Are you sure you want to delete this item? This action cannot be undone.',
      confirmText: confirmText,
      onConfirm: () => {
        setDeleteConfirmModal(prev => ({ ...prev, isOpen: false }));
        onConfirmCallback();
      }
    });
  };

  // Sync profile details
  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        email: user.email || '',
        phoneNumber: user.phoneNumber || '',
        whatsappNumber: user.whatsappNumber || '',
        college: user.college || '',
        district: user.district || '',
        preferredUniversity: user.preferredUniversity || '',
        password: '',
        confirmPassword: '',
        profileImage: user.profileImage || ''
      });
    }
  }, [user]);

  // Image URL Helper (resolves relative backend uploads)
  const getImageUrl = (url) => {
    return resolveImageUrl(url);
  };

  // Date formatting safety helper
  const formatDateSafe = (dateVal) => {
    if (!dateVal) return new Date().toLocaleDateString();
    try {
      const d = new Date(dateVal);
      return isNaN(d.getTime()) ? 'N/A' : d.toLocaleDateString();
    } catch (e) {
      return 'N/A';
    }
  };
  const renderUserAvatar = (userObj, size = 36) => {
    const imgUrl = getImageUrl(userObj?.profileImage);
    if (userObj?.profileImage && imgUrl) {
      return (
        <img 
          src={imgUrl} 
          alt={userObj?.name || 'User'} 
          style={{ width: `${size}px`, height: `${size}px`, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} 
        />
      );
    }
    
    const initials = (userObj?.name || 'U').split(' ').filter(Boolean).map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'U';
    const bgGradient = userObj?.role === 'admin' 
      ? 'linear-gradient(135deg, #EF4444 0%, #B91C1C 100%)' 
      : userObj?.role === 'teacher'
      ? 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)'
      : 'linear-gradient(135deg, #22C55E 0%, #15803D 100%)';

    return (
      <div style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '50%',
        background: bgGradient,
        color: '#FFFFFF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 800,
        fontSize: `${Math.max(11, Math.floor(size * 0.38))}px`,
        flexShrink: 0,
        border: '1px solid rgba(255,255,255,0.2)',
        boxShadow: '0 2px 8px rgba(0,0,0,0.25)',
        letterSpacing: '0.5px'
      }}>
        {initials}
      </div>
    );
  };

  // Attendance Marking State (Teacher)
  const [selectedBatchForAttendance, setSelectedBatchForAttendance] = useState('');
  const [batchAttendanceLogs, setBatchAttendanceLogs] = useState([]);
  const [selectedLectureSessionId, setSelectedLectureSessionId] = useState(''); // '' (unselected), 'new', or log._id
  const [attendanceRecords, setAttendanceRecords] = useState({});
  const [attendanceMsg, setAttendanceMsg] = useState('');

  // Announcement Form State (Teacher / Admin)
  const [announcementForm, setAnnouncementForm] = useState({
    title: '',
    content: '',
    targetRole: 'all',
    scopeType: 'all',
    batch: '',
    course: ''
  });
  const [announcementMsg, setAnnouncementMsg] = useState('');
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);
  // AI Question Generator State
  const [isAiPromptModalOpen, setIsAiPromptModalOpen] = useState(false);
  const [aiPromptInput, setAiPromptInput] = useState('Create a diagnostic test with proper formatting: MCQs, True/False/Not Given, Fill in the blanks, and 1 broad essay writing prompt.');
  const [aiNumQuestions, setAiNumQuestions] = useState(6);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMsg, setAiMsg] = useState('');




  // Material Upload Form State (Teacher / Admin)
  const [materialForm, setMaterialForm] = useState({
    batch: '',
    course: '',
    lectureNumber: 1,
    topic: '',
    items: [
      { title: 'Lecture Slides', category: 'Lecture Slide', url: '' },
      { title: 'Handnote / Class Handout', category: 'Lecture Note', url: '' }
    ]
  });
  const [materialMsg, setMaterialMsg] = useState('');
  const [materialSearchQuery, setMaterialSearchQuery] = useState('');
  const [selectedMaterialBatchId, setSelectedMaterialBatchId] = useState('');
  const [editingMaterial, setEditingMaterial] = useState(null);
  const [editMaterialForm, setEditMaterialForm] = useState({
    title: '',
    category: 'PDF Worksheet',
    url: '',
    lectureNumber: 1,
    topic: ''
  });
  const [editMaterialMsg, setEditMaterialMsg] = useState('');

  // Data Fetching
  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchEnrollments = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/enroll/all`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setEnrollments(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchCourses = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/courses?all=true`);
      if (res.ok) {
        const data = await res.json();
        setCoursesList(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchFreeTests = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/free-tests?all=true`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setFreeTestsList(await res.json());
    } catch (err) { console.error(err); }
  };

  const fetchPendingUsers = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/pending-approvals`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPendingUsers(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchBatches = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/batches`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setBatches(data);
        if (data.length > 0) {
          setSelectedBatchForAttendance(prev => {
            if (!prev) return prev;
            const isValid = data.some(b => String(b._id) === String(prev));
            return isValid ? prev : '';
          });
        }
      }
    } catch (err) { console.error(err); }
  };

  const fetchAnnouncements = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/announcements`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAnnouncements(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchMaterials = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/materials`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMaterials(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchMyAttendance = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/attendance/my-attendance`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMyAttendance(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchPayouts = async () => {
    try {
      const url = user?.role === 'admin' ? `${API_BASE_URL}/payouts/admin` : `${API_BASE_URL}/payouts/my-payouts`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPayouts(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchAllAttendanceReports = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/attendance/all`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAllAttendanceLogs(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchSessionLogs = async () => {
    try {
      setSessionLogsLoading(true);
      const res = await fetch(`${API_BASE_URL}/batches/session-logs`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSessionLogs(data.logs || []);
        setSessionLogsSummary(data.summary || {
          totalSessions: 0,
          completedSessionsCount: 0,
          totalTeachingHours: 0,
          totalDurationMinutes: 0,
          avgDurationMinutes: 0,
          activeLiveCount: 0
        });
      }
    } catch (err) {
      console.error('Error fetching session logs:', err);
    } finally {
      setSessionLogsLoading(false);
    }
  };

  const fetchComplaints = async () => {
    try {
      const url = (user?.role === 'admin' || user?.role === 'coordinator') 
        ? `${API_BASE_URL}/complaints/admin` 
        : `${API_BASE_URL}/complaints/my-complaints`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setComplaints(data);
      }
    } catch (err) { console.error('Error fetching complaints:', err); }
  };

  const handleCreateComplaint = async (e) => {
    e.preventDefault();
    if (!complaintForm.title || !complaintForm.description) {
      setComplaintMsg('Please fill in both title and detailed explanation.');
      return;
    }
    setComplaintMsg('Filing complaint...');
    try {
      let uploadedImageUrl = complaintForm.proofImage;
      if (complaintImageFile) {
        setIsUploadingComplaintImage(true);
        const fd = new FormData();
        fd.append('image', complaintImageFile);
        const upRes = await fetch(`${API_BASE_URL}/upload`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: fd
        });
        if (upRes.ok) {
          const upData = await upRes.json();
          uploadedImageUrl = upData.url;
        }
        setIsUploadingComplaintImage(false);
      }

      const payload = {
        category: complaintForm.category,
        title: complaintForm.title,
        description: complaintForm.description,
        proofImage: uploadedImageUrl,
        externalLink: complaintForm.externalLink
      };

      const res = await fetch(`${API_BASE_URL}/complaints`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setComplaintMsg('Complaint filed successfully! Administration will review it shortly.');
        setComplaintForm({ category: 'Against Instructor', title: '', description: '', proofImage: '', externalLink: '' });
        setComplaintImageFile(null);
        await fetchComplaints();
      } else {
        const data = await res.json();
        setComplaintMsg(data.message || 'Failed to submit complaint');
      }
    } catch (err) {
      setComplaintMsg('Server error filing complaint.');
      setIsUploadingComplaintImage(false);
    }
  };

  const handleUpdateComplaintStatus = async (complaintId, newStatus) => {
    try {
      const res = await fetch(`${API_BASE_URL}/complaints/${complaintId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        const updatedObj = await res.json();
        setComplaints(prev => prev.map(c => c._id === complaintId ? updatedObj : c));
        if (selectedComplaintDetail && selectedComplaintDetail._id === complaintId) {
          setSelectedComplaintDetail(updatedObj);
        }
      }
    } catch (err) { console.error(err); }
  };

  const handleDeleteComplaint = async (complaintId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/complaints/${complaintId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setComplaints(prev => prev.filter(c => c._id !== complaintId));
        setSelectedComplaintDetail(null);
        setDeleteComplaintConfirmId(null);
      }
    } catch (err) { console.error(err); }
  };

  const handleWithdrawComplaint = async (complaintId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/complaints/my-complaints/${complaintId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setComplaints(prev => prev.filter(c => c._id !== complaintId));
        setWithdrawComplaintConfirmId(null);
      } else {
        const data = await res.json();
        alert(data.message || 'Failed to withdraw complaint');
      }
    } catch (err) { console.error(err); }
  };

  // Real-time polling effect (every 10 seconds) for status sync
  useEffect(() => {
    if (!token || !user) return;
    fetchSessionLogs();
    fetchNotifications();
    const pollTimer = setInterval(() => {
      fetchBatches();
      fetchNotifications();
      if (activeTab === 'session-logs') {
        fetchSessionLogs();
      }
    }, 10000);
    return () => clearInterval(pollTimer);
  }, [token, user, activeTab]);

  const fetchBatchLogs = async (batchId) => {
    if (!batchId) return;
    try {
      const res = await fetch(`${API_BASE_URL}/attendance/batch/${batchId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setBatchAttendanceLogs(Array.isArray(data) ? data : []);
      }
    } catch (err) { console.error('Error fetching batch logs:', err); }
  };

  useEffect(() => {
    if (selectedBatchForAttendance) {
      fetchBatchLogs(selectedBatchForAttendance);
      const curB = batches.find(b => String(b._id) === String(selectedBatchForAttendance));
      if (curB?.classStatus === 'Live') {
        handleSelectLectureSession('new');
      } else {
        setSelectedLectureSessionId('');
        setAttendanceRecords({});
        setAttendanceMsg('');
      }
    } else {
      setBatchAttendanceLogs([]);
      setSelectedLectureSessionId('');
      setAttendanceRecords({});
    }
  }, [selectedBatchForAttendance]);

  const handleSelectLectureSession = (sessionId) => {
    setSelectedLectureSessionId(sessionId);
    setAttendanceMsg('');

    if (!sessionId) {
      setAttendanceRecords({});
      return;
    }

    const curB = batches.find(b => b._id === selectedBatchForAttendance);
    const studentList = (curB?.students || []).filter(Boolean);

    if (sessionId === 'new') {
      // Default all enrolled batch students to 'Present' for active live lecture
      const defaultMap = {};
      studentList.forEach(st => {
        const stId = String(st._id || st);
        defaultMap[stId] = 'Present';
      });
      setAttendanceRecords(defaultMap);
    } else {
      const targetLog = (batchAttendanceLogs || []).find(l => l._id === sessionId);
      if (targetLog) {
        const initialMap = {};
        (targetLog.records || []).forEach(r => {
          const stId = String(r.student?._id || r.student || '');
          if (stId) {
            initialMap[stId] = r.status || 'Present';
          }
        });
        setAttendanceRecords(initialMap);
      }
    }
  };

  const handleMarkAttendanceSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!selectedBatchForAttendance) {
      setAttendanceMsg('Please select a batch cohort first.');
      return;
    }

    const curB = batches.find(b => String(b._id) === String(selectedBatchForAttendance));
    const studentList = (curB?.students || []).filter(Boolean);

    if (studentList.length === 0) {
      setAttendanceMsg('No enrolled students found in this batch cohort to mark attendance for.');
      return;
    }

    const isNew = selectedLectureSessionId === 'new';

    // Enforcement: Attendance for new lectures must be activated via a Live Class session
    if (isNew && curB?.classStatus !== 'Live') {
      setAttendanceMsg('⚠️ Attendance marking for a new lecture is activated when you start a Live Class session. Please start the live class first or select a previously recorded session below to edit.');
      return;
    }

    setAttendanceMsg('Saving attendance records...');

    const recordsArray = studentList.map(st => {
      const stId = String(st._id || st);
      return {
        student: stId,
        status: attendanceRecords[stId] || 'Present'
      };
    });

    const payload = {
      batch: selectedBatchForAttendance,
      records: recordsArray
    };

    if (!isNew && selectedLectureSessionId) {
      payload.attendanceId = selectedLectureSessionId;
    } else if (curB?.currentSessionLog) {
      payload.sessionLog = curB.currentSessionLog;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/attendance`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setAttendanceMsg('✅ Attendance records saved successfully!');
        await fetchBatchLogs(selectedBatchForAttendance);
        if (user.role === 'admin') await fetchAllAttendanceReports();
      } else {
        const data = await res.json();
        setAttendanceMsg(data.message || 'Failed to save attendance records.');
      }
    } catch (err) {
      console.error(err);
      setAttendanceMsg('Server error saving attendance records.');
    }
  };

  const loadData = async () => {
    if (!token || !user) return;
    setLoading(true);
    try {
      await Promise.all([
        fetchCourses(),
        fetchFreeTests(),
        fetchBatches(),
        fetchAnnouncements(),
        fetchMaterials(),
        fetchSessionLogs(),
        fetchComplaints(),
        fetchNotifications()
      ]);

      if (user.role === 'admin' || user.role === 'coordinator') {
        await Promise.all([
          fetchStats(),
          fetchUsers(),
          fetchEnrollments(),
          fetchPendingUsers(),
          ...(user.role === 'admin' ? [fetchPayouts()] : []),
          fetchAllAttendanceReports()
        ]);
      } else if (user.role === 'teacher') {
        await fetchPayouts();
      } else if (user.role === 'student') {
        await fetchMyAttendance();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [token, user?.role]);

  // Avatar Upload with 1MB File Size Limit Check
  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 1 * 1024 * 1024) {
      setProfileMsg('File size exceeds 1 MB limit! Please choose a smaller image.');
      return;
    }

    setUploadingAvatar(true);
    setProfileMsg('');

    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch(`${API_BASE_URL}/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        setProfileForm(prev => ({ ...prev, profileImage: data.url }));
        setProfileMsg('Avatar uploaded successfully!');
      } else {
        setProfileMsg(data.message || 'Avatar upload failed');
      }
    } catch (err) {
      console.error(err);
      setProfileMsg('Avatar upload failed');
    } finally {
      setUploadingAvatar(false);
    }
  };

  // Remove Avatar (Deletes image file from Cloudinary or local uploads)
  const handleRemoveAvatar = () => {
    if (!profileForm.profileImage) return;

    triggerDeleteConfirm(
      'Remove Profile Picture',
      'Are you sure you want to remove your profile picture? This will delete the image file from the server.',
      async () => {
        setUploadingAvatar(true);
        setProfileMsg('');

        try {
          // 1. Delete image file from server / Cloudinary
          await fetch(`${API_BASE_URL}/upload`, {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ imageUrl: profileForm.profileImage })
          });

          // 2. Update user profile in DB
          const response = await fetch(`${API_BASE_URL}/auth/profile`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
              ...profileForm,
              profileImage: ''
            })
          });

          if (response.ok) {
            setProfileForm(prev => ({ ...prev, profileImage: '' }));
            setProfileMsg('Profile picture deleted successfully!');
            await refreshUser();
          } else {
            setProfileMsg('Failed to update profile image setting');
          }
        } catch (err) {
          console.error(err);
          setProfileMsg('Error removing profile image');
        } finally {
          setUploadingAvatar(false);
        }
      }
    );
  };

  // Course Image Upload with 1MB Validation
  const handleCourseImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 1 * 1024 * 1024) {
      setCourseMsg('File size exceeds 1 MB limit! Please upload a smaller image.');
      return;
    }

    setCourseMsg('Uploading course image...');
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch(`${API_BASE_URL}/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        setCourseForm(prev => ({ ...prev, image: data.url }));
        setCourseMsg('Course image uploaded successfully!');
      } else {
        setCourseMsg(data.message || 'Image upload failed');
      }
    } catch (err) { setCourseMsg('Image upload failed'); }
  };

  // Paid Course Submit
  const handleCourseSubmit = async (e) => {
    e.preventDefault();
    setCourseMsg('Saving course...');

    const payload = {
      ...courseForm,
      price: Number(courseForm.price),
      discountPercent: courseForm.discountPercent ? Number(courseForm.discountPercent) : 0,
      lecturesCount: Number(courseForm.lecturesCount),
      teacherAttendanceThresholdMinutes: courseForm.teacherAttendanceThresholdMinutes ? Number(courseForm.teacherAttendanceThresholdMinutes) : 90,
      syllabus: typeof courseForm.syllabus === 'string' ? courseForm.syllabus.split('\n').map(s => s.trim()).filter(Boolean) : courseForm.syllabus,
      whoShouldJoin: typeof courseForm.whoShouldJoin === 'string' ? courseForm.whoShouldJoin.split('\n').map(s => s.trim()).filter(Boolean) : courseForm.whoShouldJoin,
      features: typeof courseForm.features === 'string' ? courseForm.features.split('\n').map(f => f.trim()).filter(Boolean) : courseForm.features,
      overview: courseForm.overview || '',
      isTestModule: false
    };

    try {
      const url = editingCourseId ? `${API_BASE_URL}/courses/${editingCourseId}` : `${API_BASE_URL}/courses`;
      const method = editingCourseId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setCourseMsg(editingCourseId ? 'Course updated successfully!' : 'Course program created!');
        setEditingCourseId(null);
        setCourseForm({ title: '', description: '', price: '', discountPercent: '', duration: '', lecturesCount: '', teacherAttendanceThresholdMinutes: 90, syllabus: '', whoShouldJoin: '', overview: '', features: '', image: '', segment: 'Academics' });
        setIsCourseModalOpen(false);
        await fetchCourses();
      } else {
        const data = await res.json();
        setCourseMsg(data.message || 'Failed to save course');
      }
    } catch (err) { setCourseMsg('Server error saving course'); }
  };

  // Free Evaluation Test Submit
  const handleTestModuleSubmit = async (e) => {
    e.preventDefault();
    setTestModuleMsg('Saving evaluation test module...');

    const syllabus = testModuleForm.syllabusInput
      ? testModuleForm.syllabusInput.split('\n').map(s => s.trim()).filter(Boolean)
      : [];

    const features = testModuleForm.featuresInput
      ? testModuleForm.featuresInput.split('\n').map(f => f.trim()).filter(Boolean)
      : [];

    const payload = {
      ...testModuleForm,
      kind: testModuleForm.kind || 'admission',
      questions: testModuleForm.testQuestions,
      price: 0,
      isTestModule: true,
      cooldownDays: testModuleForm.cooldownDays !== undefined ? Number(testModuleForm.cooldownDays) : 10,
      duration: `${testModuleForm.timeLimitMinutes} Mins`,
      timeLimitMinutes: Number(testModuleForm.timeLimitMinutes),
      passThresholdPercent: Number(testModuleForm.passThresholdPercent),
      syllabus,
      features,
      lecturesCount: testModuleForm.testQuestions?.length || 1
    };

    try {
      const url = `${API_BASE_URL}/free-tests/${payload.kind}`;
      const method = 'PUT';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setTestModuleMsg(editingTestId ? 'Evaluation test updated successfully!' : 'Evaluation test published!');
        setEditingTestId(null);
        setTestModuleForm({
          title: '',
          description: '',
          cooldownDays: 10,
          timeLimitMinutes: 15,
          passThresholdPercent: 50,
          syllabusInput: '',
          featuresInput: '',
          testQuestions: defaultIeltsQuestions
        });
        setIsTestModalOpen(false);
        await Promise.all([fetchCourses(), fetchFreeTests()]);
      } else {
        const data = await res.json();
        setTestModuleMsg(data.message || 'Failed to save evaluation test');
      }
    } catch (err) { setTestModuleMsg('Server error saving evaluation test'); }
  };

  const handleDeleteCourse = (courseId) => {
    triggerDeleteConfirm(
      'Delete Course / Test Module',
      'Are you sure you want to delete this course program or test module? This action cannot be undone.',
      async () => {
        try {
          const res = await fetch(`${API_BASE_URL}/courses/${courseId}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` }
          });
          if (res.ok) {
            await Promise.all([fetchCourses(), fetchStats()]);
          } else {
            const data = await res.json();
            alert(data.message || 'Failed to delete course');
          }
        } catch (err) { console.error(err); }
      }
    );
  };

  const handleDeleteFreeTest = (kind) => {
    triggerDeleteConfirm('Delete Free Test', 'This will remove the selected evaluation slot and its question bank.', async () => {
      const res = await fetch(`${API_BASE_URL}/free-tests/${kind}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) await fetchFreeTests();
    });
  };

  const handleToggleFreeTest = async test => {
    const res = await fetch(`${API_BASE_URL}/free-tests/${test.kind}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ ...test, isActive: !test.isActive, questions: test.questions || [] })
    });
    if (res.ok) await fetchFreeTests();
  };

  // Profile submit
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileMsg('');

    if (profileForm.password) {
      if (profileForm.password !== profileForm.confirmPassword) {
        setProfileMsg('New Password and Confirm Password do not match!');
        return;
      }
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...profileForm,
          password: profileForm.password || undefined
        })
      });

      if (response.ok) {
        setProfileMsg('Profile settings saved successfully!');
        setProfileForm(prev => ({ ...prev, password: '', confirmPassword: '' }));
        await refreshUser();
      } else {
        const data = await response.json();
        setProfileMsg(data.message || 'Failed to update profile');
      }
    } catch (err) { setProfileMsg('Server error updating profile'); }
  };

  // Admin User Modal Controls
  const handleOpenUserModal = (targetUser) => {
    setSelectedUserForEdit(targetUser);
    const existingCourseIds = (targetUser.enrolledCourses || []).map(c => String(typeof c === 'object' && c ? c._id : c));
    setUserModalForm({
      name: targetUser.name || '',
      email: targetUser.email || '',
      password: '',
      confirmPassword: '',
      phoneNumber: targetUser.phoneNumber || '',
      guardianPhone: targetUser.guardianPhone || '',
      whatsappNumber: targetUser.whatsappNumber || '',
      college: targetUser.college || '',
      district: targetUser.district || '',
      preferredUniversity: targetUser.preferredUniversity || '',
      rollNumber: targetUser.rollNumber || '',
      academicCategory: targetUser.academicCategory || 'SSC/HSC',
      enrolledCourses: existingCourseIds,
      isApproved: targetUser.isApproved,
      role: targetUser.role,
      attendanceScore: targetUser.attendanceScore || 0,
      weeklyProgress: targetUser.weeklyProgress || 0,
      predictedIeltsBand: targetUser.predictedIeltsBand || 0,
      missedClassesCount: targetUser.missedClassesCount || 0,
      followUpStatus: targetUser.followUpStatus || 'No Action',
      followUpNotes: targetUser.followUpNotes || '',
      address: targetUser.address || '',
      institute: targetUser.institute || '',
      paymentType: targetUser.paymentType || 'None',
      paymentAmount: targetUser.paymentAmount || 0,
      adminPermissions: targetUser.adminPermissions || []
    });
    setUserModalMsg('');
  };

  const handleSaveUserModal = async (e) => {
    e.preventDefault();
    if (!selectedUserForEdit) return;

    if (userModalForm.password && userModalForm.password !== userModalForm.confirmPassword) {
      setUserModalMsg('Passwords do not match');
      return;
    }

    setUserModalMsg('Saving changes...');
    try {
      const res = await fetch(`${API_BASE_URL}/admin/users/${selectedUserForEdit._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(userModalForm)
      });

      if (res.ok) {
        const data = await res.json();
        setUserModalMsg('User updated successfully!');
        setSelectedUserForEdit(null);
        if (selectedUserForView && data.user && selectedUserForView._id === data.user._id) {
          setSelectedUserForView(data.user);
        }
        await Promise.all([fetchUsers(), fetchStats()]);
      } else {
        const data = await res.json();
        setUserModalMsg(data.message || 'Failed to update user');
      }
    } catch (err) { setUserModalMsg('Server error updating user'); }
  };

  const handleToggleUserStatus = async (userId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/users/${userId}/toggle-status`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        if (selectedUserForEdit && selectedUserForEdit._id === userId) {
          setUserModalForm(prev => ({ ...prev, isApproved: !prev.isApproved }));
        }
        await Promise.all([fetchUsers(), fetchStats()]);
      }
    } catch (err) { console.error(err); }
  };

  const handleDeleteUser = (userId) => {
    triggerDeleteConfirm(
      'Delete User Account',
      'Are you sure you want to permanently delete this account? This action cannot be undone.',
      async () => {
        try {
          const res = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` }
          });
          if (res.ok) {
            setSelectedUserForEdit(null);
            await Promise.all([fetchUsers(), fetchStats()]);
          } else {
            const data = await res.json();
            alert(data.message || 'Failed to delete user');
          }
        } catch (err) { console.error(err); }
      }
    );
  };

  const handleCreateTeacher = async (e) => {
    e.preventDefault();
    if (newTeacherForm.password !== newTeacherForm.confirmPassword) {
      setCreateTeacherMsg('Passwords do not match');
      return;
    }
    setCreateTeacherMsg('Creating instructor account...');
    try {
      const res = await fetch(`${API_BASE_URL}/admin/create-teacher`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(newTeacherForm)
      });

      if (res.ok) {
        setCreateTeacherMsg('Teacher account created successfully!');
        setNewTeacherForm({ 
          name: '', email: '', password: '', confirmPassword: '', phoneNumber: '',
          address: '', institute: '', paymentType: 'Monthly', paymentAmount: ''
        });
        setIsCreateTeacherOpen(false);
        await Promise.all([fetchUsers(), fetchStats()]);
      } else {
        const data = await res.json();
        setCreateTeacherMsg(data.message || 'Failed to create teacher');
      }
    } catch (err) { setCreateTeacherMsg('Server error creating teacher'); }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    if (newAdminForm.password !== newAdminForm.confirmPassword) {
      setCreateAdminMsg('Passwords do not match');
      return;
    }
    setCreateAdminMsg('Creating admin account...');
    try {
      const res = await fetch(`${API_BASE_URL}/admin/create-admin`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(newAdminForm)
      });

      if (res.ok) {
        setCreateAdminMsg('Admin account created successfully!');
        setNewAdminForm({ 
          name: '', email: '', password: '', confirmPassword: '', phoneNumber: '', adminPermissions: []
        });
        setIsCreateAdminOpen(false);
        await Promise.all([fetchUsers(), fetchStats()]);
      } else {
        const data = await res.json();
        setCreateAdminMsg(data.message || 'Failed to create admin');
      }
    } catch (err) { setCreateAdminMsg('Server error creating admin'); }
  };

  const handleCreateCoordinator = async (e) => {
    e.preventDefault();
    if (newCoordinatorForm.password !== newCoordinatorForm.confirmPassword) {
      setCreateCoordinatorMsg('Passwords do not match');
      return;
    }
    setCreateCoordinatorMsg('Creating coordinator profile...');
    try {
      const res = await fetch(`${API_BASE_URL}/admin/create-coordinator`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(newCoordinatorForm)
      });

      if (res.ok) {
        setCreateCoordinatorMsg('Coordinator profile created successfully!');
        setNewCoordinatorForm({ 
          name: '', email: '', password: '', confirmPassword: '', phoneNumber: ''
        });
        setIsCreateCoordinatorOpen(false);
        await Promise.all([fetchUsers(), fetchStats()]);
      } else {
        const data = await res.json();
        setCreateCoordinatorMsg(data.message || 'Failed to create coordinator');
      }
    } catch (err) { setCreateCoordinatorMsg('Server error creating coordinator'); }
  };

  const handleCreateStudent = async (e) => {
    e.preventDefault();
    if (newStudentForm.password !== newStudentForm.confirmPassword) {
      setCreateStudentMsg('Passwords do not match');
      return;
    }
    if (!newStudentForm.guardianPhone || !newStudentForm.whatsappNumber) {
      setCreateStudentMsg('Guardian Phone Number and WhatsApp Number are mandatory!');
      return;
    }
    setCreateStudentMsg('Creating student account...');
    try {
      const res = await fetch(`${API_BASE_URL}/admin/create-student`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(newStudentForm)
      });

      if (res.ok) {
        setCreateStudentMsg('Student account created successfully!');
        setNewStudentForm({
          name: '', email: '', password: '', confirmPassword: '', phoneNumber: '',
          guardianPhone: '', whatsappNumber: '',
          college: '', district: '', preferredUniversity: '', rollNumber: '',
          academicCategory: 'SSC/HSC',
          courseIds: [], paymentAmount: ''
        });
        setIsCreateStudentOpen(false);
        await Promise.all([fetchUsers(), fetchStats()]);
      } else {
        const data = await res.json();
        setCreateStudentMsg(data.message || 'Failed to create student');
      }
    } catch (err) { setCreateStudentMsg('Server error creating student'); }
  };

  // Batch Schedule Helpers
  const WEEK_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const formatTimeTo12Hr = (timeStr) => {
    if (!timeStr) return '';
    if (timeStr.includes('AM') || timeStr.includes('PM')) return timeStr;
    const [hStr, mStr] = timeStr.split(':');
    let hours = parseInt(hStr, 10);
    if (isNaN(hours)) return timeStr;
    const minutes = mStr || '00';
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    return `${hours}:${minutes} ${ampm}`;
  };

  const calculateBatchDuration = (fromTime, toTime) => {
    if (!fromTime || !toTime) return '';
    const [fH, fM] = fromTime.split(':').map(Number);
    const [tH, tM] = toTime.split(':').map(Number);
    if (isNaN(fH) || isNaN(tH)) return '';
    let startMins = fH * 60 + (fM || 0);
    let endMins = tH * 60 + (tM || 0);
    if (endMins <= startMins) {
      endMins += 24 * 60;
    }
    const diffMins = endMins - startMins;
    const hours = Math.floor(diffMins / 60);
    const mins = diffMins % 60;
    if (hours > 0 && mins > 0) return `${hours} Hr ${mins} Mins`;
    if (hours > 0) return `${hours} ${hours === 1 ? 'Hour' : 'Hours'}`;
    return `${mins} Mins`;
  };

  const getSelectedDaysArray = (daysStr) => {
    if (!daysStr) return [];
    return WEEK_DAYS.filter(day => {
      const lowerStr = daysStr.toLowerCase();
      return lowerStr.includes(day.toLowerCase()) || 
             (day === 'Sun' && lowerStr.includes('sunday')) ||
             (day === 'Mon' && lowerStr.includes('monday')) ||
             (day === 'Tue' && lowerStr.includes('tuesday')) ||
             (day === 'Wed' && lowerStr.includes('wednesday')) ||
             (day === 'Thu' && lowerStr.includes('thursday')) ||
             (day === 'Fri' && lowerStr.includes('friday')) ||
             (day === 'Sat' && lowerStr.includes('saturday'));
    });
  };

  const handleToggleScheduleDay = (day) => {
    const currentDays = getSelectedDaysArray(batchForm.scheduleDays);
    let updatedDays;
    if (currentDays.includes(day)) {
      updatedDays = currentDays.filter(d => d !== day);
    } else {
      updatedDays = WEEK_DAYS.filter(d => currentDays.includes(d) || d === day);
    }
    setBatchForm(prev => ({
      ...prev,
      scheduleDays: updatedDays.join(' / ')
    }));
  };

  const getStudentCourseAndBatchShort = (student) => {
    if (!student || !student._id) return <span style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: '0.8rem' }}>Unassigned</span>;
    try {
      const studentIdStr = String(student._id);

      // Collect all enrolled course objects
      const enrolledRefs = Array.isArray(student.enrolledCourses) ? student.enrolledCourses : [];
      let studentCourseObjs = enrolledRefs.map(cRef => {
        if (!cRef) return null;
        if (typeof cRef === 'object' && cRef.title) return cRef;
        const cId = typeof cRef === 'object' && cRef._id ? String(cRef._id) : String(cRef);
        return (coursesList || []).find(c => c && String(c._id) === cId) || { _id: cId, title: 'Enrolled Course' };
      }).filter(Boolean);

      // Find all batches where this student is enrolled
      const studentBatches = (batches || []).filter(b => {
        if (!b) return false;
        const studentList = b.students || [];
        return studentList.some(s => s && String(typeof s === 'object' && s !== null ? s._id : s) === studentIdStr);
      });

      // If no enrolledCourses array present, fallback to courses of assigned batches
      if (studentCourseObjs.length === 0 && studentBatches.length > 0) {
        studentBatches.forEach(b => {
          if (b.course) {
            const bCourse = typeof b.course === 'object' ? b.course : (coursesList || []).find(c => c && String(c._id) === String(b.course));
            if (bCourse && !studentCourseObjs.some(sc => String(sc._id) === String(bCourse._id))) {
              studentCourseObjs.push(bCourse);
            }
          }
        });
      }

      if (studentCourseObjs.length === 0) {
        return <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontStyle: 'italic' }}>Unassigned</span>;
      }

      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {studentCourseObjs.map((course, idx) => {
            const courseIdStr = String(course._id || course);
            // Find batch assigned for THIS specific course
            const matchingBatch = studentBatches.find(b => {
              const bCourseId = typeof b.course === 'object' ? String(b.course?._id) : String(b.course);
              return bCourseId === courseIdStr;
            }) || (studentBatches.length > 0 && idx === 0 ? studentBatches[0] : null);

            const batchName = matchingBatch ? matchingBatch.name : null;

            return (
              <div 
                key={course._id || idx}
                style={{ 
                  background: 'rgba(255, 255, 255, 0.03)', 
                  border: '1px solid rgba(255, 255, 255, 0.07)', 
                  borderRadius: 'var(--radius-md)', 
                  padding: '8px 12px'
                }}
              >
                <div style={{ fontWeight: 800, fontSize: '0.84rem', color: 'var(--text-main)', marginBottom: '4px' }}>
                  {course.title || 'Course Program'}
                </div>
                <div>
                  {batchName ? (
                    <span style={{ 
                      fontSize: '0.73rem', 
                      fontWeight: 800, 
                      color: '#F59E0B', 
                      background: 'rgba(245, 158, 11, 0.15)', 
                      border: '1px solid rgba(245, 158, 11, 0.3)', 
                      padding: '3px 10px', 
                      borderRadius: 'var(--radius-full)', 
                      display: 'inline-block' 
                    }}>
                      {batchName}
                    </span>
                  ) : (
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.73rem', fontStyle: 'italic' }}>No Batch Assigned</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      );
    } catch (err) {
      console.error('Error in getStudentCourseAndBatchShort:', err);
      return <span style={{ color: 'var(--text-muted)' }}>Unassigned</span>;
    }
  };

  const getTeacherCourseAndBatchShort = (teacher) => {
    if (!teacher || !teacher._id) return <span style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: '0.8rem' }}>Unassigned</span>;
    try {
      const teacherIdStr = String(teacher._id);

      // Find all batches assigned to this teacher across all schema fields
      const assignedBatchesList = (batches || []).filter(b => {
        if (!b) return false;

        // Check b.teachers array
        if (Array.isArray(b.teachers) && b.teachers.some(t => String(typeof t === 'object' && t !== null ? (t._id || t) : t) === teacherIdStr)) {
          return true;
        }
        // Check b.teacher
        if (b.teacher && String(typeof b.teacher === 'object' && b.teacher !== null ? (b.teacher._id || b.teacher) : b.teacher) === teacherIdStr) {
          return true;
        }
        // Check b.teacherId / b.assignedTeacher
        if (b.teacherId && String(typeof b.teacherId === 'object' && b.teacherId !== null ? (b.teacherId._id || b.teacherId) : b.teacherId) === teacherIdStr) {
          return true;
        }
        if (b.assignedTeacher && String(typeof b.assignedTeacher === 'object' && b.assignedTeacher !== null ? (b.assignedTeacher._id || b.assignedTeacher) : b.assignedTeacher) === teacherIdStr) {
          return true;
        }
        // Check teacher's assignedBatches or enrolledBatches
        if (Array.isArray(teacher.assignedBatches) && teacher.assignedBatches.some(ab => String(typeof ab === 'object' && ab !== null ? (ab._id || ab) : ab) === String(b._id))) {
          return true;
        }
        if (Array.isArray(teacher.enrolledBatches) && teacher.enrolledBatches.some(eb => String(typeof eb === 'object' && eb !== null ? (eb._id || eb) : eb) === String(b._id))) {
          return true;
        }
        return false;
      });

      // Find direct courses assigned on teacher object (enrolledCourses, assignedCourses, courses, courseId)
      const directCourses = [];
      const checkAndAddCourse = (cRef) => {
        if (!cRef) return;
        const cId = String(typeof cRef === 'object' && cRef !== null ? cRef._id : cRef);
        const cObj = (coursesList || []).find(c => c && String(c._id) === cId);
        if (cObj && !directCourses.some(dc => String(dc._id) === String(cObj._id))) {
          directCourses.push(cObj);
        }
      };

      if (Array.isArray(teacher.enrolledCourses)) teacher.enrolledCourses.forEach(checkAndAddCourse);
      if (Array.isArray(teacher.assignedCourses)) teacher.assignedCourses.forEach(checkAndAddCourse);
      if (Array.isArray(teacher.courses)) teacher.courses.forEach(checkAndAddCourse);
      if (teacher.courseId) checkAndAddCourse(teacher.courseId);

      if (assignedBatchesList.length === 0 && directCourses.length === 0) {
        return <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontStyle: 'italic' }}>Unassigned</span>;
      }

      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {assignedBatchesList.map(b => {
            let cTitle = (typeof b.course === 'object' && b.course) ? b.course.title : null;
            if (!cTitle && coursesList) {
              const cObj = coursesList.find(c => c && String(c._id) === String(b.course));
              if (cObj) cTitle = cObj.title;
            }

            return (
              <div 
                key={b._id} 
                style={{ 
                  background: 'rgba(255, 255, 255, 0.03)', 
                  border: '1px solid rgba(255, 255, 255, 0.07)', 
                  borderRadius: 'var(--radius-md)', 
                  padding: '8px 12px'
                }}
              >
                <div style={{ fontWeight: 800, fontSize: '0.84rem', color: 'var(--text-main)', marginBottom: '4px' }}>
                  {cTitle || 'Assigned Course'}
                </div>
                <div>
                  <span style={{ 
                    fontSize: '0.73rem', 
                    fontWeight: 800, 
                    color: '#F59E0B', 
                    background: 'rgba(245, 158, 11, 0.15)', 
                    border: '1px solid rgba(245, 158, 11, 0.3)', 
                    padding: '3px 10px', 
                    borderRadius: 'var(--radius-full)', 
                    display: 'inline-block' 
                  }}>
                    {b.name}
                  </span>
                </div>
              </div>
            );
          })}

          {directCourses.filter(dc => !assignedBatchesList.some(b => String(typeof b.course === 'object' ? b.course?._id : b.course) === String(dc._id))).map(dc => (
            <div 
              key={dc._id} 
              style={{ 
                background: 'rgba(34, 197, 94, 0.04)', 
                border: '1px solid rgba(34, 197, 94, 0.2)', 
                borderRadius: 'var(--radius-md)', 
                padding: '8px 12px' 
              }}
            >
              <div style={{ fontWeight: 800, fontSize: '0.84rem', color: 'var(--secondary-color)', marginBottom: '2px' }}>
                {dc.title}
              </div>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem', fontStyle: 'italic' }}>
                Direct Assigned Course
              </span>
            </div>
          ))}
        </div>
      );
    } catch (err) {
      console.error('Error in getTeacherCourseAndBatchShort:', err);
      return <span style={{ color: 'var(--text-muted)' }}>Unassigned</span>;
    }
  };

  // Batch Management Modal & Process Handlers
  const handleOpenCreateBatchModal = () => {
    setEditingBatchId(null);
    setBatchModalStep(1);
    setBatchForm({
      name: '',
      course: '',
      teacher: '',
      students: [],
      scheduleDate: new Date().toISOString().split('T')[0],
      startTime: '14:00',
      endTime: '16:00',
      scheduleTime: '02:00 PM - 04:00 PM',
      scheduleDays: 'Sat / Mon / Wed',
      liveClassUrl: ''
    });
    setBatchStudentSearch('');
    setShowAllPlatformStudents(false);
    setBatchRosterCategoryFilter('All');
    setBatchMsg('');
    setIsBatchModalOpen(true);
  };

  const handleOpenEditBatchModal = (batch) => {
    setEditingBatchId(batch._id);
    setBatchModalStep(1);
    const studentIds = (batch.students || []).map(s => String(typeof s === 'object' ? s._id : s));

    let days = 'Sat / Mon / Wed';
    let sDate = new Date().toISOString().split('T')[0];
    let sTime = '02:00 PM - 04:00 PM';
    let sStart = '14:00';
    let sEnd = '16:00';

    if (batch.schedule && batch.schedule.includes(' (Starts ')) {
      const parts = batch.schedule.split(' (Starts ');
      const daysAndTime = parts[0];
      sDate = parts[1] ? parts[1].replace(')', '').trim() : sDate;
      if (daysAndTime.includes(' @ ')) {
        const dtParts = daysAndTime.split(' @ ');
        days = dtParts[0];
        sTime = dtParts[1];
      } else {
        days = daysAndTime;
      }
    } else if (batch.schedule && batch.schedule.includes(' starting ')) {
      const parts = batch.schedule.split(' starting ');
      days = parts[0];
      if (parts[1] && parts[1].includes(' @ ')) {
        const dateTimeParts = parts[1].split(' @ ');
        sDate = dateTimeParts[0];
        sTime = dateTimeParts[1];
      }
    } else if (batch.schedule) {
      days = batch.schedule;
    }

    const courseId = typeof batch.course === 'object' ? (batch.course?._id || '') : (batch.course || '');
    const teacherId = typeof batch.teacher === 'object' ? (batch.teacher?._id || '') : (batch.teacher || '');
    const initialTeachers = Array.isArray(batch.teachers) && batch.teachers.length > 0
      ? batch.teachers.map(t => typeof t === 'object' ? String(t._id || t) : String(t))
      : (teacherId ? [String(teacherId)] : []);

    setBatchForm({
      name: batch.name || '',
      course: String(courseId),
      teacher: String(teacherId),
      teachers: initialTeachers,
      students: studentIds,
      scheduleDate: sDate,
      startTime: sStart,
      endTime: sEnd,
      scheduleTime: sTime,
      scheduleDays: days,
      liveClassUrl: batch.liveClassUrl || ''
    });
    setBatchStudentSearch('');
    setShowAllPlatformStudents(false);
    setBatchRosterCategoryFilter('All');
    setBatchMsg('');
    setIsBatchModalOpen(true);
  };

  const handleSaveBatchModal = async (e) => {
    if (e) e.preventDefault();
    const courseId = String(typeof batchForm.course === 'object' ? batchForm.course?._id : (batchForm.course || ''));
    
    let teacherList = Array.isArray(batchForm.teachers) ? batchForm.teachers : [];
    if (teacherList.length === 0 && batchForm.teacher) {
      const fallbackId = String(typeof batchForm.teacher === 'object' ? batchForm.teacher?._id : batchForm.teacher);
      if (fallbackId) teacherList = [fallbackId];
    }

    if (!batchForm.name || !courseId || teacherList.length === 0) {
      setBatchMsg('Please fill in Batch Name, Course, and select at least one Assigned Instructor.');
      return;
    }

    setBatchMsg(editingBatchId ? 'Saving batch updates...' : 'Publishing batch...');

    const durationText = calculateBatchDuration(batchForm.startTime, batchForm.endTime);
    const formattedFrom = formatTimeTo12Hr(batchForm.startTime);
    const formattedTo = formatTimeTo12Hr(batchForm.endTime);
    const formattedTimeRange = `${formattedFrom} - ${formattedTo}${durationText ? ` (${durationText})` : ''}`;
    const combinedSchedule = `${batchForm.scheduleDays || 'Sun / Thu'} @ ${formattedTimeRange}${batchForm.scheduleDate ? ` (Starts ${batchForm.scheduleDate})` : ''}`;
    const payload = {
      name: batchForm.name,
      course: courseId,
      teachers: teacherList,
      teacher: teacherList[0],
      students: batchForm.students,
      schedule: combinedSchedule,
      liveClassUrl: batchForm.liveClassUrl || ''
    };

    try {
      const url = editingBatchId 
        ? `${API_BASE_URL}/batches/${editingBatchId}` 
        : `${API_BASE_URL}/batches`;
      const method = editingBatchId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setBatchMsg(editingBatchId ? 'Batch updated successfully!' : 'Batch created & published successfully!');
        setIsBatchModalOpen(false);
        await fetchBatches();
      } else {
        const data = await res.json();
        setBatchMsg(data.message || 'Failed to save batch');
      }
    } catch (err) {
      setBatchMsg('Server error saving batch');
    }
  };

  const handleDeleteBatch = (batchId) => {
    triggerDeleteConfirm(
      'Delete Batch Cohort',
      'Are you sure you want to delete this batch cohort? This action cannot be undone.',
      async () => {
        try {
          const res = await fetch(`${API_BASE_URL}/batches/${batchId}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` }
          });

          if (res.ok) {
            await fetchBatches();
          } else {
            const data = await res.json();
            alert(data.message || 'Failed to delete batch');
          }
        } catch (err) {
          console.error('Error deleting batch:', err);
        }
      }
    );
  };

  const filteredCourseStudents = (users || []).filter(u => {
    if (u.role !== 'student') return false;

    const matchesCategory = batchRosterCategoryFilter === 'All' || (u.academicCategory || 'SSC/HSC') === batchRosterCategoryFilter;
    if (!matchesCategory) return false;

    const query = (batchStudentSearch || '').toLowerCase().trim();
    const matchesSearch = !query || 
      (u.name && u.name.toLowerCase().includes(query)) ||
      (u.rollNumber && u.rollNumber.toLowerCase().includes(query)) ||
      (u.email && u.email.toLowerCase().includes(query)) ||
      (u.phoneNumber && u.phoneNumber.toLowerCase().includes(query));

    if (!matchesSearch) return false;

    if (showAllPlatformStudents) return true;

    if (!batchForm.course) return true;
    const selectedCourseId = String(typeof batchForm.course === 'object' ? batchForm.course?._id : batchForm.course);

    const enrolled = (u.enrolledCourses || []).some(c => {
      const cId = String(typeof c === 'object' ? c._id : c);
      return cId === selectedCourseId;
    });

    return enrolled;
  });

  const isAllFilteredSelected = filteredCourseStudents.length > 0 && 
    filteredCourseStudents.every(s => batchForm.students.includes(s._id));

  const handleToggleSelectAllStudents = () => {
    const filteredIds = filteredCourseStudents.map(s => s._id);
    if (isAllFilteredSelected) {
      setBatchForm(prev => ({
        ...prev,
        students: prev.students.filter(id => !filteredIds.includes(id))
      }));
    } else {
      const merged = Array.from(new Set([...batchForm.students, ...filteredIds]));
      setBatchForm(prev => ({ ...prev, students: merged }));
    }
  };

  const handleToggleStudentSelection = (studentId) => {
    setBatchForm(prev => {
      const exists = prev.students.includes(studentId);
      const updated = exists 
        ? prev.students.filter(id => id !== studentId) 
        : [...prev.students, studentId];
      return { ...prev, students: updated };
    });
  };



  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    if (user.role === 'teacher' && announcementForm.scopeType === 'batch' && !announcementForm.batch) {
      setAnnouncementMsg('Please select one of your assigned batches to post an announcement.');
      return;
    }
    setAnnouncementMsg('Posting notice...');
    try {
      const payload = {
        title: announcementForm.title,
        content: announcementForm.content,
        targetRole: user.role === 'teacher' ? 'student' : announcementForm.targetRole,
        course: announcementForm.scopeType === 'course' ? announcementForm.course : null,
        batch: announcementForm.scopeType === 'batch' ? announcementForm.batch : null
      };

      const res = await fetch(`${API_BASE_URL}/announcements`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setAnnouncementMsg('Announcement posted successfully!');
        setAnnouncementForm({ title: '', content: '', targetRole: 'all', scopeType: 'all', batch: '', course: '' });
        await fetchAnnouncements();
      } else {
        const data = await res.json();
        setAnnouncementMsg(data.message || 'Failed to post announcement');
      }
    } catch (err) { setAnnouncementMsg('Server error posting announcement'); }
  };

  const handleEditAnnouncementClick = (notice) => {
    setEditingAnnouncement({
      _id: notice._id,
      title: notice.title || '',
      content: notice.content || '',
      targetRole: notice.targetRole || 'all',
      batch: notice.batch?._id || notice.batch || ''
    });
    setEditAnnouncementMsg('');
  };

  const handleUpdateAnnouncement = async (e) => {
    e.preventDefault();
    if (!editingAnnouncement) return;

    setEditAnnouncementMsg('Updating notice...');
    try {
      const res = await fetch(`${API_BASE_URL}/announcements/${editingAnnouncement._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: editingAnnouncement.title,
          content: editingAnnouncement.content,
          targetRole: editingAnnouncement.targetRole,
          batch: editingAnnouncement.batch || null
        })
      });

      if (res.ok) {
        setEditAnnouncementMsg('Announcement updated successfully!');
        setEditingAnnouncement(null);
        await fetchAnnouncements();
      } else {
        const data = await res.json();
        setEditAnnouncementMsg(data.message || 'Failed to update announcement');
      }
    } catch (err) {
      console.error(err);
      setEditAnnouncementMsg('Server error updating announcement');
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    if (!window.confirm('Are you sure you want to delete this announcement?')) return;

    try {
      const res = await fetch(`${API_BASE_URL}/announcements/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (res.ok) {
        setAnnouncements(prev => prev.filter(a => a._id !== id));
      } else {
        const data = await res.json();
        alert(data.message || 'Failed to delete announcement');
      }
    } catch (err) {
      console.error(err);
      alert('Server error deleting announcement');
    }
  };

  const handleGenerateAiQuestions = async (e) => {
    e.preventDefault();

    setAiLoading(true);
    setAiMsg('AI is designing your diagnostic test questions...');
    try {
      const res = await fetch(`${API_BASE_URL}/ai/generate-questions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          promptInput: aiPromptInput,
          testTitle: testModuleForm.title || 'Diagnostic Placement Test',
          numQuestions: Number(aiNumQuestions)
        })
      });

      const data = await res.json();
      if (res.ok && data.questions) {
        setTestModuleForm(prev => ({
          ...prev,
          listeningAudioUrl: data.listeningAudioUrl || prev.listeningAudioUrl || '',
          readingPassage: data.readingPassage || prev.readingPassage || '',
          speakingPrompt: data.speakingPrompt || prev.speakingPrompt || '',
          testQuestions: data.questions
        }));
        setAiMsg('✨ 4-Module Test & Questions successfully generated by AI!');
        setTimeout(() => {
          setIsAiPromptModalOpen(false);
          setAiMsg('');
        }, 1200);
      } else {
        setAiMsg(data.message || 'Failed to generate questions');
      }
    } catch (err) {
      console.error(err);
      setAiMsg('Server error generating AI questions');
    } finally {
      setAiLoading(false);
    }
  };



  const handleCreateMaterial = async (e) => {
    e.preventDefault();
    if (!materialForm.batch) {
      setMaterialMsg('Please select a target batch cohort.');
      return;
    }
    const validItems = (materialForm.items || []).filter(it => it.title.trim() && it.url.trim());
    if (validItems.length === 0) {
      setMaterialMsg('Please add at least one resource link with a valid title & URL.');
      return;
    }

    setMaterialMsg('Publishing lecture resources...');
    try {
      const res = await fetch(`${API_BASE_URL}/materials`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          batch: materialForm.batch,
          course: materialForm.course,
          lectureNumber: materialForm.lectureNumber,
          topic: materialForm.topic,
          items: validItems
        })
      });
      const data = await res.json();
      if (res.ok) {
        setMaterialMsg(data.message || 'Lecture resources published successfully!');
        setMaterialForm(prev => ({
          ...prev,
          topic: '',
          items: [
            { title: 'Lecture Slides', category: 'Lecture Slide', url: '' },
            { title: 'Handnote / Class Handout', category: 'Lecture Note', url: '' }
          ]
        }));
        await fetchMaterials();
      } else {
        setMaterialMsg(data.message || 'Failed to publish materials');
      }
    } catch (err) { setMaterialMsg('Server error publishing materials'); }
  };

  const handleDeleteMaterial = async (materialId) => {
    if (!window.confirm('Are you sure you want to delete this study resource?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/materials/${materialId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        await fetchMaterials();
      } else {
        const data = await res.json();
        alert(data.message || 'Failed to delete material');
      }
    } catch (err) {
      alert('Server error deleting material');
    }
  };

  const handleUpdateMaterial = async (e) => {
    e.preventDefault();
    if (!editingMaterial) return;
    setEditMaterialMsg('Updating resource link...');
    try {
      const res = await fetch(`${API_BASE_URL}/materials/${editingMaterial._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(editMaterialForm)
      });
      const data = await res.json();
      if (res.ok) {
        setEditMaterialMsg('Resource updated successfully!');
        setEditingMaterial(null);
        await fetchMaterials();
      } else {
        setEditMaterialMsg(data.message || 'Failed to update material');
      }
    } catch (err) { setEditMaterialMsg('Server error updating material'); }
  };

  const handleCreatePayout = async (e) => {
    e.preventDefault();
    setPayoutMsg('Processing payout entry...');
    try {
      const res = await fetch(`${API_BASE_URL}/payouts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payoutForm)
      });
      if (res.ok) {
        setPayoutMsg('Payout entry created!');
        await fetchPayouts();
      } else {
        const data = await res.json();
        setPayoutMsg(data.message || 'Failed to create payout entry');
      }
    } catch (err) { setPayoutMsg('Server error creating payout entry'); }
  };

  // Open Issue Payment Modal for Teacher
  const handleOpenIssuePayoutModal = (teacher) => {
    setSelectedTeacherForPayout(teacher);
    setPayoutModalMsg('');

    // Find teacher's assigned batches
    const teacherBatches = (batches || []).filter(b => {
      if (!b) return false;
      const tList = b.teachers || (b.teacher ? [b.teacher] : []);
      return tList.some(t => String(typeof t === 'object' && t ? t._id : t) === String(teacher._id));
    });

    const defaultBatchId = teacherBatches.length > 0 ? teacherBatches[0]._id : '';
    const initialAmount = teacher.paymentAmount ? Number(teacher.paymentAmount) : 0;

    setPayoutForm({
      payoutType: teacher.paymentType === 'Monthly' ? 'Monthly' : 'Per Class',
      batchId: defaultBatchId,
      month: '',
      year: '',
      monthYear: '',
      selectedLectureId: '',
      lectureNumber: 1,
      lectureTopic: '',
      lectureDate: new Date().toISOString().substring(0, 10),
      amount: initialAmount,
      adminNotes: 'Teacher payout issued by Nova Administration.'
    });
  };

  // Review Payout Form before showing confirmation modal
  const handleReviewPayoutForm = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setPayoutModalMsg('');

    if (payoutForm.payoutType === 'Monthly') {
      if (!payoutForm.month || !payoutForm.year || !payoutForm.monthYear) {
        setPayoutModalMsg('Please select both a month and a year from the dropdown menus before issuing payment.');
        return;
      }
    }

    if (payoutForm.payoutType === 'Per Class') {
      if (!payoutForm.lectureNumber || Number(payoutForm.lectureNumber) < 1) {
        setPayoutModalMsg('Please enter or select a valid conducted lecture number.');
        return;
      }
    }

    if (!payoutForm.amount || Number(payoutForm.amount) <= 0) {
      setPayoutModalMsg('Please input a valid payout amount in BDT.');
      return;
    }

    setShowPayoutConfirmModal(true);
  };

  // Submit Issue Payment after confirmation
  const handleConfirmIssuePayout = async () => {
    if (!selectedTeacherForPayout) return;
    try {
      setIsSubmittingPayout(true);
      setPayoutModalMsg('');

      const targetBatchObj = (batches || []).find(b => String(b._id) === String(payoutForm.batchId));
      const targetCourseId = targetBatchObj ? (typeof targetBatchObj.course === 'object' ? targetBatchObj.course?._id : targetBatchObj.course) : undefined;

      let formattedMonthYear = payoutForm.monthYear;
      if (payoutForm.payoutType === 'Monthly' && payoutForm.month && payoutForm.year) {
        formattedMonthYear = `${payoutForm.month} ${payoutForm.year}`;
      }

      const res = await fetch(`${API_BASE_URL}/payouts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          teacher: selectedTeacherForPayout._id,
          batch: payoutForm.batchId || undefined,
          course: targetCourseId,
          payoutType: payoutForm.payoutType,
          lectureNumber: payoutForm.payoutType === 'Per Class' ? payoutForm.lectureNumber : undefined,
          lectureTopic: payoutForm.payoutType === 'Per Class' ? payoutForm.lectureTopic : undefined,
          lectureDate: payoutForm.payoutType === 'Per Class' ? payoutForm.lectureDate : undefined,
          monthYear: payoutForm.payoutType === 'Monthly' ? formattedMonthYear : undefined,
          amount: Number(payoutForm.amount),
          adminNotes: payoutForm.adminNotes
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to issue teacher payout');
      }

      setShowPayoutConfirmModal(false);
      setSelectedTeacherForPayout(null);
      await fetchPayouts();
      alert(`Success! Payment of ৳${Number(payoutForm.amount).toLocaleString()} issued to ${selectedTeacherForPayout.name}.`);
    } catch (err) {
      setPayoutModalMsg(err.message || 'Error issuing payout');
      setShowPayoutConfirmModal(false);
    } finally {
      setIsSubmittingPayout(false);
    }
  };

  const handleMarkPayoutPaid = async (payoutId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/payouts/${payoutId}/pay`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        await fetchPayouts();
      }
    } catch (err) { console.error(err); }
  };

  // PDF Tuition Receipt Generator for Student View Receipt
  const handleDownloadPdfReceipt = (courseToPrint) => {
    if (!user || !courseToPrint) return;
    const cObj = courseToPrint;

    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const feeAmount = cObj.discountPercent > 0 
      ? Math.round(cObj.price * (1 - cObj.discountPercent / 100)) 
      : cObj.price;
    const isFree = feeAmount === 0;
    const issueDate = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    const receiptNo = `NOVA-REC-${String(cObj._id || '001').slice(-6).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

    // Top Dark Brand Header Bar
    doc.setFillColor(7, 10, 19);
    doc.rect(0, 0, 210, 42, 'F');

    // Title / Brand Name
    doc.setTextColor(34, 197, 94); // Emerald green
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.text('NOVA EDUCATION', 16, 20);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Official Academic & Admission Fee Receipt', 16, 28);

    doc.setTextColor(148, 163, 184);
    doc.setFontSize(9);
    doc.text(`Receipt No: ${receiptNo}`, 138, 20);
    doc.text(`Issue Date: ${issueDate}`, 138, 28);

    // Green Accent Line below Header Bar
    doc.setFillColor(34, 197, 94);
    doc.rect(0, 42, 210, 2, 'F');

    // Status Banner Box
    doc.setFillColor(240, 253, 244);
    doc.setDrawColor(34, 197, 94);
    doc.roundedRect(16, 48, 178, 16, 2, 2, 'FD');

    doc.setTextColor(22, 101, 52);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('STATUS: VERIFIED & ENROLLED (OFFICIAL DESK)', 22, 58);

    // Section 1: Student Profile & Credentials
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('1. STUDENT PROFILE & PORTAL CREDENTIALS', 16, 75);

    doc.setDrawColor(226, 232, 240);
    doc.line(16, 78, 194, 78);

    const drawRow = (label, value, y) => {
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(100, 116, 139);
      doc.setFontSize(9);
      doc.text(label, 20, y);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(15, 23, 42);
      doc.text(String(value || 'N/A'), 75, y);
    };

    drawRow('Student Full Name:', user.name, 85);
    drawRow('Portal Login Email:', user.email, 91);
    drawRow('Portal Password:', user.rawPassword || user.plainPassword || (user.phoneNumber ? `Phone Default (${user.phoneNumber})` : 'Registered Account Password'), 97);
    drawRow('Primary Phone:', user.phoneNumber, 103);
    drawRow('WhatsApp Phone:', user.whatsappNumber || user.phoneNumber, 109);
    drawRow('Guardian Phone:', user.guardianPhone, 115);
    drawRow('Academic Level:', user.academicCategory || 'SSC/HSC', 121);
    drawRow('College / Institution:', user.college, 127);
    drawRow('District / City:', user.district, 133);
    drawRow('Student Roll / ID:', user.rollNumber || `STU-${String(user._id || '').slice(-6).toUpperCase()}`, 139);

    // Section 2: Enrolled Course Program & Fee Breakdown
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(12);
    doc.text('2. ENROLLED COURSE PROGRAM & FEE BREAKDOWN', 16, 156);

    doc.setDrawColor(226, 232, 240);
    doc.line(16, 159, 194, 159);

    drawRow('Course Program Title:', cObj.title, 167);
    drawRow('Academic Segment:', cObj.segment || 'Academics', 174);
    drawRow('Course Duration:', cObj.duration || 'Full Course Program', 181);
    drawRow('Tuition Fee Payable:', isFree ? 'FREE ASSESSMENT' : `${(cObj.price || 0).toLocaleString()} BDT`, 188);
    drawRow('Discount Applied:', cObj.discountPercent > 0 ? `${cObj.discountPercent}% OFF` : 'None', 195);
    drawRow('Net Amount Paid:', isFree ? '0 BDT (FREE)' : `${feeAmount.toLocaleString()} BDT`, 202);
    drawRow('Payment Method:', 'Direct Desk / Online Portal', 209);

    // Net Paid Highlight Box
    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(16, 216, 178, 18, 2, 2, 'FD');

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('TOTAL NET FEE CLEARED:', 22, 227);

    doc.setTextColor(22, 163, 74);
    doc.setFontSize(13);
    doc.text(isFree ? '0 BDT (FREE EVALUATION)' : `${feeAmount.toLocaleString()} BDT`, 135, 227);

    // Official Verification Seal Footer
    doc.setDrawColor(226, 232, 240);
    doc.line(16, 248, 194, 248);

    doc.setTextColor(148, 163, 184);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.text('This is a system-generated official tuition payment receipt issued by Nova Education Authority.', 16, 255);
    doc.text('For queries or support, contact Nova Education Desk or WhatsApp.', 16, 260);

    // Download File
    const safeTitle = (cObj.title || 'Course').replace(/[^a-zA-Z0-9]/g, '_');
    const safeName = (user.name || 'Student').replace(/[^a-zA-Z0-9]/g, '_');
    doc.save(`Nova_Education_Receipt_${safeTitle}_${safeName}.pdf`);
  };

  // Dynamic Sidebar Navigation Config according to User Role (Prioritized Serial)
  const getSidebarItems = () => {
    if (!user) return [];
    if (user.role === 'admin') {
      const items = [
        { id: 'overview', label: 'Overview', icon: <BarChart3 size={18} /> },
        { id: 'courses', label: 'Courses & Tests', icon: <BookOpen size={18} /> },
        { id: 'batches', label: 'Batches', icon: <Layers size={18} /> },
        { id: 'attendance', label: 'Attendance Tracker', icon: <CheckSquare size={18} /> },
        { id: 'session-logs', label: 'Teachers Log', icon: <Clock size={18} /> },
        { id: 'students', label: 'Students List', icon: <Users size={18} /> },
        { id: 'teachers', label: 'Teachers List', icon: <UserCheck size={18} /> },
        { id: 'announcements', label: 'Announcements', icon: <Bell size={18} /> },
        { id: 'profile', label: 'Account Profile', icon: <UserIcon size={18} /> },
      ];
      items.splice(1, 0, { id: 'coordinators', label: 'Coordinators', icon: <Shield size={18} /> });
      if (user.role === 'admin') {
        const annIndex = items.findIndex(item => item.id === 'announcements');
        items.splice(annIndex, 0, { id: 'payments', label: 'Sales', icon: <CreditCard size={18} /> });
      }
      const profileIdx = items.findIndex(item => item.id === 'profile');
      items.splice(profileIdx, 0, { id: 'complaints', label: 'Complaints', icon: <AlertTriangle size={18} /> });
      items.splice(profileIdx + 1, 0, { id: 'admins', label: 'Admins', icon: <ShieldCheck size={18} /> });
      return items;
    } else if (user.role === 'coordinator') {
      return [
        { id: 'courses', label: 'Courses & Tests', icon: <BookOpen size={18} /> },
        { id: 'batches', label: 'Batches', icon: <Layers size={18} /> },
        { id: 'students', label: 'Students List', icon: <Users size={18} /> },
        { id: 'teachers', label: 'Teachers List', icon: <UserCheck size={18} /> },
        { id: 'announcements', label: 'Announcements', icon: <Bell size={18} /> },
        { id: 'profile', label: 'Account Profile', icon: <UserIcon size={18} /> },
      ];
    } else if (user.role === 'teacher') {
      return [
        { id: 'batches', label: 'My Batches', icon: <Layers size={18} /> },
        { id: 'attendance', label: 'Mark Attendance', icon: <CheckSquare size={18} /> },
        { id: 'materials', label: 'Study Materials', icon: <FileText size={18} /> },
        { id: 'announcements', label: 'Announcements', icon: <Bell size={18} /> },
        { id: 'payments', label: 'Class Payments', icon: <CreditCard size={18} /> },
        { id: 'profile', label: 'Account Profile', icon: <UserIcon size={18} /> },
      ];
    } else {
      return [
        { id: 'batches', label: 'My Batches', icon: <Layers size={18} /> },
        { id: 'courses', label: 'Courses', icon: <BookOpen size={18} /> },
        { id: 'materials', label: 'Study Materials', icon: <Download size={18} /> },
        { id: 'attendance', label: 'My Attendance', icon: <CheckSquare size={18} /> },
        { id: 'announcements', label: 'Announcements', icon: <Bell size={18} /> },
        { id: 'complaints', label: 'Complaints', icon: <AlertTriangle size={18} /> },
        { id: 'payments', label: 'My Payments', icon: <CreditCard size={18} /> },
        { id: 'profile', label: 'Account Profile', icon: <UserIcon size={18} /> },
      ];
    }
  };

  // Filter students by Category, Course, Batch, Name, Phone Number, or Roll Number
  const filteredStudents = users.filter(u => {
    if (u.role !== 'student') return false;

    // Academic Category Filter
    if (studentCategoryFilter !== 'All' && (u.academicCategory || 'SSC/HSC') !== studentCategoryFilter) {
      return false;
    }

    // Course Filter
    if (studentCourseFilter === 'Unassigned') {
      const hasEnrolledCourse = Array.isArray(u.enrolledCourses) && u.enrolledCourses.length > 0;
      const hasCourseId = Boolean(u.courseId);
      const hasBatchInCourse = (batches || []).some(b => {
        if (!b || !b.course) return false;
        return (b.students || []).some(s => String(typeof s === 'object' && s ? s._id : s) === String(u._id));
      });
      if (hasEnrolledCourse || hasCourseId || hasBatchInCourse) return false;
    } else if (studentCourseFilter !== 'All') {
      const cId = String(studentCourseFilter);
      const hasEnrolledCourse = Array.isArray(u.enrolledCourses) && u.enrolledCourses.some(c => String(typeof c === 'object' && c ? c._id : c) === cId);
      const hasCourseId = u.courseId && String(u.courseId) === cId;
      const hasBatchInCourse = (batches || []).some(b => {
        if (!b) return false;
        const bCourseId = String(typeof b.course === 'object' && b.course ? b.course._id : b.course);
        if (bCourseId !== cId) return false;
        return (b.students || []).some(s => String(typeof s === 'object' && s ? s._id : s) === String(u._id));
      });
      if (!hasEnrolledCourse && !hasCourseId && !hasBatchInCourse) return false;
    }

    // Batch Filter
    if (studentBatchFilter === 'Unassigned') {
      const hasEnrolledBatch = Array.isArray(u.enrolledBatches) && u.enrolledBatches.length > 0;
      const hasBatchId = Boolean(u.batchId);
      const isInAnyBatch = (batches || []).some(b => {
        if (!b) return false;
        return (b.students || []).some(s => String(typeof s === 'object' && s ? s._id : s) === String(u._id));
      });
      if (hasEnrolledBatch || hasBatchId || isInAnyBatch) return false;
    } else if (studentBatchFilter !== 'All') {
      const bId = String(studentBatchFilter);
      const bObj = (batches || []).find(b => b && String(b._id) === bId);
      const isInBatchStudents = bObj && (bObj.students || []).some(s => String(typeof s === 'object' && s ? s._id : s) === String(u._id));
      const hasEnrolledBatch = Array.isArray(u.enrolledBatches) && u.enrolledBatches.some(b => String(typeof b === 'object' && b ? b._id : b) === bId);
      const hasBatchId = u.batchId && String(u.batchId) === bId;
      if (!isInBatchStudents && !hasEnrolledBatch && !hasBatchId) return false;
    }

    // Search Query
    if (studentSearchQuery.trim()) {
      const q = studentSearchQuery.toLowerCase();
      const nameMatch = u.name && u.name.toLowerCase().includes(q);
      const phoneMatch = u.phoneNumber && u.phoneNumber.toLowerCase().includes(q);
      const rollMatch = u.rollNumber && u.rollNumber.toLowerCase().includes(q);
      const emailMatch = u.email && u.email.toLowerCase().includes(q);
      if (!nameMatch && !phoneMatch && !rollMatch && !emailMatch) return false;
    }

    return true;
  });

  // Filter teachers by Course, Batch, Name, Phone Number, or Email
  const filteredTeachers = users.filter(u => {
    if (u.role !== 'teacher') return false;
    const teacherIdStr = String(u._id);

    // Batch Filter
    if (teacherBatchFilter === 'Unassigned') {
      const hasBatchArr = (Array.isArray(u.assignedBatches) && u.assignedBatches.length > 0) || (Array.isArray(u.enrolledBatches) && u.enrolledBatches.length > 0);
      const isAssignedToAnyBatch = (batches || []).some(b => {
        if (!b) return false;
        if (Array.isArray(b.teachers) && b.teachers.some(t => String(typeof t === 'object' && t !== null ? t._id : t) === teacherIdStr)) return true;
        if (b.teacher && String(typeof b.teacher === 'object' && b.teacher !== null ? b.teacher._id : b.teacher) === teacherIdStr) return true;
        if (b.teacherId && String(typeof b.teacherId === 'object' && b.teacherId !== null ? b.teacherId._id : b.teacherId) === teacherIdStr) return true;
        if (b.assignedTeacher && String(typeof b.assignedTeacher === 'object' && b.assignedTeacher !== null ? b.assignedTeacher._id : b.assignedTeacher) === teacherIdStr) return true;
        return false;
      });
      if (hasBatchArr || isAssignedToAnyBatch) return false;
    } else if (teacherBatchFilter !== 'All') {
      const bId = String(teacherBatchFilter);
      const bObj = (batches || []).find(b => b && String(b._id) === bId);
      const isAssignedInBatch = bObj && (
        (Array.isArray(bObj.teachers) && bObj.teachers.some(t => String(typeof t === 'object' && t !== null ? t._id : t) === teacherIdStr)) ||
        (bObj.teacher && String(typeof bObj.teacher === 'object' && bObj.teacher !== null ? bObj.teacher._id : bObj.teacher) === teacherIdStr) ||
        (bObj.teacherId && String(typeof bObj.teacherId === 'object' && bObj.teacherId !== null ? bObj.teacherId._id : bObj.teacherId) === teacherIdStr) ||
        (bObj.assignedTeacher && String(typeof bObj.assignedTeacher === 'object' && bObj.assignedTeacher !== null ? bObj.assignedTeacher._id : bObj.assignedTeacher) === teacherIdStr)
      );
      const hasBatchArr = (Array.isArray(u.assignedBatches) && u.assignedBatches.some(b => String(typeof b === 'object' && b ? b._id : b) === bId)) ||
                          (Array.isArray(u.enrolledBatches) && u.enrolledBatches.some(b => String(typeof b === 'object' && b ? b._id : b) === bId));
      if (!isAssignedInBatch && !hasBatchArr) return false;
    }

    // Course Filter
    if (teacherCourseFilter === 'Unassigned') {
      const hasDirectCourses = (Array.isArray(u.enrolledCourses) && u.enrolledCourses.length > 0) ||
                               (Array.isArray(u.assignedCourses) && u.assignedCourses.length > 0) ||
                               (Array.isArray(u.courses) && u.courses.length > 0) ||
                               Boolean(u.courseId);
      const teachesAnyCourseBatch = (batches || []).some(b => {
        if (!b || !b.course) return false;
        return (Array.isArray(b.teachers) && b.teachers.some(t => String(typeof t === 'object' && t !== null ? t._id : t) === teacherIdStr)) ||
               (b.teacher && String(typeof b.teacher === 'object' && b.teacher !== null ? b.teacher._id : b.teacher) === teacherIdStr) ||
               (b.teacherId && String(typeof b.teacherId === 'object' && b.teacherId !== null ? b.teacherId._id : b.teacherId) === teacherIdStr) ||
               (b.assignedTeacher && String(typeof b.assignedTeacher === 'object' && b.assignedTeacher !== null ? b.assignedTeacher._id : b.assignedTeacher) === teacherIdStr);
      });
      if (hasDirectCourses || teachesAnyCourseBatch) return false;
    } else if (teacherCourseFilter !== 'All') {
      const cId = String(teacherCourseFilter);
      const teachesCourseBatch = (batches || []).some(b => {
        if (!b) return false;
        const bCourseId = String(typeof b.course === 'object' && b.course ? b.course._id : b.course);
        if (bCourseId !== cId) return false;
        return (Array.isArray(b.teachers) && b.teachers.some(t => String(typeof t === 'object' && t !== null ? t._id : t) === teacherIdStr)) ||
               (b.teacher && String(typeof b.teacher === 'object' && b.teacher !== null ? b.teacher._id : b.teacher) === teacherIdStr) ||
               (b.teacherId && String(typeof b.teacherId === 'object' && b.teacherId !== null ? b.teacherId._id : b.teacherId) === teacherIdStr) ||
               (b.assignedTeacher && String(typeof b.assignedTeacher === 'object' && b.assignedTeacher !== null ? b.assignedTeacher._id : b.assignedTeacher) === teacherIdStr);
      });
      const hasDirectCourse = (Array.isArray(u.enrolledCourses) && u.enrolledCourses.some(c => String(typeof c === 'object' && c ? c._id : c) === cId)) ||
                              (Array.isArray(u.assignedCourses) && u.assignedCourses.some(c => String(typeof c === 'object' && c ? c._id : c) === cId)) ||
                              (Array.isArray(u.courses) && u.courses.some(c => String(typeof c === 'object' && c ? c._id : c) === cId)) ||
                              (u.courseId && String(u.courseId) === cId);
      if (!teachesCourseBatch && !hasDirectCourse) return false;
    }

    // Search Query
    if (teacherSearchQuery.trim()) {
      const q = teacherSearchQuery.toLowerCase();
      const nameMatch = u.name && u.name.toLowerCase().includes(q);
      const phoneMatch = u.phoneNumber && u.phoneNumber.toLowerCase().includes(q);
      const emailMatch = u.email && u.email.toLowerCase().includes(q);
      if (!nameMatch && !phoneMatch && !emailMatch) return false;
    }

    return true;
  });

  // Segment Courses into Free Evaluation Tests vs Paid Courses Catalog
  const freeTestModules = freeTestsList;
  const paidCoursesCatalog = coursesList.filter(c => c.price > 0 && !c.isTestModule);

  if (authLoading) {
    return (
      <main style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: '36px', height: '36px', border: '3px solid rgba(255,255,255,0.1)', borderTopColor: 'var(--secondary-color)', borderRadius: '50%', margin: '0 auto 16px auto', animation: 'spin 1s linear infinite' }} />
          <div style={{ fontSize: '0.95rem', fontWeight: 600 }}>Loading portal session...</div>
        </div>
      </main>
    );
  }

  if (!user) return null;

  return (
    <div className="dashboard-layout-container">

      {/* ==========================================
          LEFT VERTICAL SIDEBAR PANEL
         ========================================== */}
      <aside className="dashboard-sidebar-panel">
        <div>
          <div className="sidebar-header-badge">
            <span className="sidebar-role-title">Nova Portal</span>
            <span className="sidebar-role-tag">{user.role}</span>
          </div>

          <div className="sidebar-nav-group">
            {getSidebarItems().map(item => (
              <button
                key={item.id}
                className={`sidebar-nav-btn ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab(item.id);
                  if (item.id === 'announcements') {
                    markAllAnnouncementsRead();
                  }
                }}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.id === 'announcements' && unreadCount > 0 && (
                  <span style={{
                    marginLeft: 'auto',
                    background: '#EF4444',
                    color: '#FFFFFF',
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    padding: '2px 7px',
                    borderRadius: 'var(--radius-full)',
                    boxShadow: '0 0 8px rgba(239, 68, 68, 0.6)'
                  }}>
                    {unreadCount}
                  </span>
                )}

                {item.id === 'complaints' && user.role === 'admin' && complaints.filter(c => c.status === 'Pending').length > 0 && (
                  <span style={{
                    marginLeft: 'auto',
                    background: '#F59E0B',
                    color: '#070A13',
                    fontSize: '0.72rem',
                    fontWeight: 900,
                    padding: '2px 7px',
                    borderRadius: 'var(--radius-full)',
                    boxShadow: '0 0 8px rgba(245, 158, 11, 0.6)'
                  }}>
                    {complaints.filter(c => c.status === 'Pending').length}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="sidebar-promo-card">
          <Sparkles size={24} style={{ color: 'var(--secondary-color)', marginBottom: '8px' }} />
          <h4>Nova AI Predictor</h4>
          <p>Evaluate your IELTS band readiness and mock performance</p>
          <button onClick={() => setActiveTab(user.role === 'admin' ? 'overview' : 'batches')} className="btn btn-secondary" style={{ width: '100%', fontSize: '0.78rem', padding: '6px' }}>
            View Analytics
          </button>
        </div>
      </aside>

      {/* ==========================================
          MAIN DASHBOARD WORKSPACE
         ========================================== */}
      <main className="dashboard-workspace-main">

        {/* Welcoming Top Banner */}
        <div className="welcome-top-banner-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
            <div 
              onClick={() => setActiveTab('profile')}
              title="Click to view Account Profile"
              className="welcome-avatar-wrapper"
            >
              <div className="welcome-avatar-ring">
                {renderUserAvatar(user, 50)}
              </div>
              <span className="welcome-status-dot" title="Online"></span>
            </div>

            <div>
              <h2 
                onClick={() => setActiveTab('profile')}
                title="Click to view Account Profile"
                className="welcome-title-link"
                style={{
                  margin: 0,
                  fontSize: '1.2rem',
                  fontWeight: 800,
                  color: 'var(--text-main)',
                  letterSpacing: '-0.3px',
                  cursor: 'pointer',
                  lineHeight: 1.3
                }}
              >
                Welcome back, <span style={{ color: 'var(--secondary-color)', fontWeight: 800 }}>{user.name}</span>!
              </h2>
              <p style={{
                margin: '4px 0 0 0',
                fontSize: '0.86rem',
                color: 'var(--text-muted)',
                fontWeight: 500
              }}>
                Here is your portal workspace.
              </p>
            </div>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
            <Loader2 className="animate-spin" size={36} style={{ color: 'var(--secondary-color)', margin: '0 auto 12px' }} />
            <p>Loading portal workspace...</p>
          </div>
        ) : (
          <div>

            {/* ==========================================
                1. ADMIN OVERVIEW TAB (EXCLUSIVE TO ADMIN)
               ========================================== */}
            {activeTab === 'overview' && user?.role === 'admin' && (() => {
              // Real data calculations with defensive null-safety
              const safeUsers = users || [];
              const safeBatches = batches || [];
              const safeLogs = allAttendanceLogs || [];
              const safeCourses = coursesList || [];
              const safeAnnouncements = announcements || [];

              const allStudents = safeUsers.filter(u => u && u.role === 'student');
              const approvedStudents = allStudents.filter(u => u && u.isApproved !== false);
              const pendingStudents = allStudents.filter(u => u && u.isApproved === false);
              const allTeachers = safeUsers.filter(u => u && u.role === 'teacher');

              const activeBatches = safeBatches.filter(b => b && b.classStatus !== 'Completed');
              const completedBatches = safeBatches.filter(b => b && b.classStatus === 'Completed');
              const liveBatches = safeBatches.filter(b => b && b.classStatus === 'Live');
              const completionRatePct = safeBatches.length > 0 ? Math.round((completedBatches.length / safeBatches.length) * 100) : 0;

              const totalSessionsRecorded = safeLogs.length;
              const totalPresentRecords = safeLogs.reduce((a, l) => a + ((l && l.records) ? l.records.filter(r => r && r.status === 'Present').length : 0), 0);
              const totalRecords = safeLogs.reduce((a, l) => a + ((l && l.records) ? l.records.length : 0), 0);
              const overallAttendancePct = totalRecords > 0 ? Math.round((totalPresentRecords / totalRecords) * 100) : 100;

              const totalCourses = safeCourses.length;
              const approvedPct = allStudents.length > 0 ? Math.round((approvedStudents.length / allStudents.length) * 100) : 100;
              const pendingPct = 100 - approvedPct;

              return (
                <div>
                  {/* Real Data Stat Cards Grid */}
                  <div className="stat-cards-grid-4" style={{ marginBottom: '28px' }}>
                    
                    {/* Stat Card 1: Students & Admissions */}
                    <div className="stat-widget-card" style={{ borderTop: '3px solid #3B82F6' }}>
                      <div className="stat-icon-badge" style={{ background: 'rgba(59, 130, 246, 0.12)', color: '#3B82F6' }}>
                        <Users size={20} />
                      </div>
                      <div className="stat-val">{allStudents.length} <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Students</span></div>
                      <div className="stat-lbl">Registered Admissions</div>
                      <div className="stat-trend" style={{ color: '#3B82F6' }}>
                        <CheckSquare size={13} /> {approvedStudents.length} Approved • {pendingStudents.length} Pending
                      </div>
                    </div>

                    {/* Stat Card 2: Batches & Cohorts */}
                    <div className="stat-widget-card" style={{ borderTop: '3px solid #22C55E' }}>
                      <div className="stat-icon-badge" style={{ background: 'rgba(34, 197, 94, 0.12)', color: '#22C55E' }}>
                        <Layers size={20} />
                      </div>
                      <div className="stat-val">{batches.length} <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Batches</span></div>
                      <div className="stat-lbl">Course Cohorts</div>
                      <div className="stat-trend" style={{ color: liveBatches.length > 0 ? '#EF4444' : '#22C55E' }}>
                        {liveBatches.length > 0 ? `🔴 ${liveBatches.length} Live Class Progressing` : `🟢 ${activeBatches.length} Active Cohorts`}
                      </div>
                    </div>

                    {/* Stat Card 3: Class Sessions Conducted */}
                    <div className="stat-widget-card" style={{ borderTop: '3px solid #A855F7' }}>
                      <div className="stat-icon-badge" style={{ background: 'rgba(168, 85, 247, 0.12)', color: '#A855F7' }}>
                        <Clock size={20} />
                      </div>
                      <div className="stat-val">{totalSessionsRecorded} <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Sessions</span></div>
                      <div className="stat-lbl">Lectures Logged</div>
                      <div className="stat-trend" style={{ color: '#A855F7' }}>
                        <TrendingUp size={13} /> {completedBatches.length} Batches Finished
                      </div>
                    </div>

                    {/* Stat Card 4: Platform Attendance Health */}
                    <div className="stat-widget-card" style={{ borderTop: '3px solid #EAB308' }}>
                      <div className="stat-icon-badge" style={{ background: 'rgba(234, 179, 8, 0.12)', color: '#EAB308' }}>
                        <Activity size={20} />
                      </div>
                      <div className="stat-val">{overallAttendancePct}%</div>
                      <div className="stat-lbl">Platform Attendance Health</div>
                      <div className="stat-trend" style={{ color: '#EAB308' }}>
                        <Zap size={13} /> {totalPresentRecords} Student Presences
                      </div>
                    </div>
                  </div>

                  {/* Main Analytics Row 1 */}
                  <div className="widgets-grid-3" style={{ marginBottom: '28px' }}>
                    
                    {/* Widget 1: Student Verification Status Donut */}
                    <div className="widget-box" style={{ borderRadius: 'var(--radius-xl)', padding: '24px' }}>
                      <div className="widget-header" style={{ marginBottom: '16px' }}>
                        <span className="widget-title" style={{ fontSize: '0.95rem', fontWeight: 800 }}>Student Verification &amp; Ratio</span>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '8px 0' }}>
                        <div style={{ position: 'relative', width: '140px', height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <svg width="140" height="140" viewBox="0 0 42 42" style={{ transform: 'rotate(-90deg)' }}>
                            <circle cx="21" cy="21" r="15.91549430918954" fill="transparent" stroke="rgba(255,255,255,0.06)" strokeWidth="4"></circle>
                            <circle cx="21" cy="21" r="15.91549430918954" fill="transparent" stroke="#22C55E" strokeWidth="4" strokeDasharray={`${approvedPct} ${pendingPct}`} strokeDashoffset="0"></circle>
                            {pendingPct > 0 && (
                              <circle cx="21" cy="21" r="15.91549430918954" fill="transparent" stroke="#F59E0B" strokeWidth="4" strokeDasharray={`${pendingPct} ${approvedPct}`} strokeDashoffset={`-${approvedPct}`}></circle>
                            )}
                          </svg>
                          <div style={{ position: 'absolute', textAlign: 'center' }}>
                            <div style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--text-main)' }}>{approvedPct}%</div>
                            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Approved</div>
                          </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 14px', width: '100%', marginTop: '18px', fontSize: '0.8rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', background: 'rgba(34,197,94,0.08)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(34,197,94,0.2)' }}>
                            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#22C55E' }}></span>
                            <div>
                              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Approved</div>
                              <div style={{ fontWeight: 800, color: '#22C55E' }}>{approvedStudents.length}</div>
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', background: 'rgba(245,158,11,0.08)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(245,158,11,0.2)' }}>
                            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#F59E0B' }}></span>
                            <div>
                              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Pending</div>
                              <div style={{ fontWeight: 800, color: '#F59E0B' }}>{pendingStudents.length}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Widget 2: Cohort Execution & Batch Health */}
                    <div className="widget-box" style={{ borderRadius: 'var(--radius-xl)', padding: '24px' }}>
                      <div className="widget-header" style={{ marginBottom: '16px' }}>
                        <span className="widget-title" style={{ fontSize: '0.95rem', fontWeight: 800 }}>Cohort Completion &amp; Status</span>
                      </div>
                      
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '6px' }}>
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '6px' }}>
                            <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Batch Completion Rate</span>
                            <span style={{ color: '#3B82F6', fontWeight: 800 }}>{completionRatePct}%</span>
                          </div>
                          <div style={{ height: '8px', background: 'rgba(255,255,255,0.06)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                            <div style={{ width: `${completionRatePct}%`, height: '100%', background: 'linear-gradient(90deg, #3B82F6, #1D4ED8)', borderRadius: 'var(--radius-full)' }} />
                          </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                          <div style={{ padding: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 'var(--radius-md)' }}>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>ACTIVE COHORTS</div>
                            <div style={{ fontSize: '1.2rem', fontWeight: 900, color: '#22C55E', marginTop: '2px' }}>{activeBatches.length}</div>
                          </div>

                          <div style={{ padding: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 'var(--radius-md)' }}>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>COMPLETED</div>
                            <div style={{ fontSize: '1.2rem', fontWeight: 900, color: '#EAB308', marginTop: '2px' }}>{completedBatches.length}</div>
                          </div>

                          <div style={{ padding: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 'var(--radius-md)' }}>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>COURSES OFFERED</div>
                            <div style={{ fontSize: '1.2rem', fontWeight: 900, color: '#A855F7', marginTop: '2px' }}>{totalCourses}</div>
                          </div>

                          <div style={{ padding: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 'var(--radius-md)' }}>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>INSTRUCTORS</div>
                            <div style={{ fontSize: '1.2rem', fontWeight: 900, color: '#3B82F6', marginTop: '2px' }}>{allTeachers.length}</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Widget 3: Quick Admin Shortcuts & Platform Health */}
                    <div className="widget-box" style={{ background: 'linear-gradient(145deg, rgba(30, 41, 59, 0.6) 0%, rgba(15, 23, 42, 0.95) 100%)', borderRadius: 'var(--radius-xl)', padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', border: '1px solid rgba(59, 130, 246, 0.25)' }}>
                      <div>
                        <span style={{ fontSize: '0.72rem', background: 'rgba(59, 130, 246, 0.15)', color: '#3B82F6', padding: '3px 10px', borderRadius: 'var(--radius-full)', fontWeight: 800, letterSpacing: '0.5px' }}>
                          PORTAL OPERATIONS
                        </span>
                        <h3 style={{ fontSize: '1.35rem', fontWeight: 900, color: 'var(--text-main)', margin: '10px 0 6px 0' }}>
                          Nova Platform Health
                        </h3>
                        <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                          Monitor live classes, verify pending student admissions, and track teacher attendance logs.
                        </p>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '18px' }}>
                        <button 
                          onClick={() => setActiveTab('batches')} 
                          className="btn btn-primary" 
                          style={{ width: '100%', padding: '10px', fontSize: '0.84rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                        >
                          <Layers size={15} /> Manage Course Batches
                        </button>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                          <button 
                            onClick={() => setActiveTab('session-logs')} 
                            className="btn btn-secondary" 
                            style={{ padding: '8px', fontSize: '0.78rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                          >
                            <Clock size={14} /> Teachers Log
                          </button>
                          
                          <button 
                            onClick={() => setActiveTab('attendance')} 
                            className="btn btn-secondary" 
                            style={{ padding: '8px', fontSize: '0.78rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                          >
                            <CheckSquare size={14} /> Attendance
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Main Analytics Row 2: Live Batches & Platform Bulletins */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
                    
                    {/* Live & Active Batches Card */}
                    <div className="glass-panel" style={{ padding: '24px', borderRadius: 'var(--radius-xl)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h4 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Radio size={18} style={{ color: '#EF4444' }} /> Live &amp; Ongoing Cohorts ({safeBatches.length})
                        </h4>
                        <button onClick={() => setActiveTab('batches')} style={{ background: 'none', border: 'none', color: '#3B82F6', fontSize: '0.78rem', fontWeight: 800, cursor: 'pointer' }}>
                          View All →
                        </button>
                      </div>

                      {safeBatches.length === 0 ? (
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No active cohorts currently configured.</p>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          {safeBatches.slice(0, 4).map(b => (
                            <div key={b._id} style={{ padding: '12px 14px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 'var(--radius-lg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <div>
                                <div style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text-main)' }}>{b.name}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Instructor: {b.teacher?.name || 'Unassigned'}</div>
                              </div>
                              <span style={{
                                fontSize: '0.7rem', fontWeight: 800, padding: '3px 9px', borderRadius: 'var(--radius-full)',
                                background: b.classStatus === 'Live' ? 'rgba(239, 68, 68, 0.18)' : 'rgba(34, 197, 94, 0.15)',
                                color: b.classStatus === 'Live' ? '#EF4444' : '#22C55E'
                              }}>
                                {b.classStatus === 'Live' ? '🔴 LIVE NOW' : `Lecture #${b.currentLectureNumber || 1}`}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Platform Announcements Feed */}
                    <div className="glass-panel" style={{ padding: '24px', borderRadius: 'var(--radius-xl)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h4 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Bell size={18} style={{ color: 'var(--cta-color)' }} /> Recent Announcements ({safeAnnouncements.length})
                        </h4>
                        <button onClick={() => setActiveTab('announcements')} style={{ background: 'none', border: 'none', color: '#3B82F6', fontSize: '0.78rem', fontWeight: 800, cursor: 'pointer' }}>
                          Post Notice →
                        </button>
                      </div>

                      {safeAnnouncements.length === 0 ? (
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No recent announcements posted.</p>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          {safeAnnouncements.slice(0, 3).map(notice => (
                            <div key={notice._id} style={{ padding: '12px 14px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 'var(--radius-lg)' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--text-main)' }}>{notice.title}</span>
                                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{formatDateSafe(notice.createdAt)}</span>
                              </div>
                              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {notice.content}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                  </div>
                </div>
              );
            })()}

            {/* ==========================================
                1B. ADMINS DIRECTORY TAB (READ-ONLY)
               ========================================== */}
            {activeTab === 'admins' && user.role === 'admin' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '16px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0 }}>Admins Directory</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>Registered system administrators (Read-Only Roster).</p>
                  </div>
                </div>

                <div className="glass-panel" style={{ padding: '20px', borderRadius: 'var(--radius-xl)' }}>
                  <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
                    <table style={{ width: '100%', minWidth: '700px', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-light)', textTransform: 'uppercase', fontSize: '0.75rem' }}>
                          <th style={{ padding: '14px 12px', whiteSpace: 'nowrap' }}>Admin Profile</th>
                          <th style={{ padding: '14px 12px', whiteSpace: 'nowrap' }}>Contact Email</th>
                          <th style={{ padding: '14px 12px', whiteSpace: 'nowrap' }}>Assigned Access & Permissions</th>
                          <th style={{ padding: '14px 12px', whiteSpace: 'nowrap' }}>Account Status</th>
                          <th style={{ padding: '14px 12px', whiteSpace: 'nowrap' }}>Access Control</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.filter(u => u.role === 'admin').map((admin) => {
                          const isSuper = !admin.adminPermissions || admin.adminPermissions.length === 0 || admin.adminPermissions.includes('super_admin');
                          return (
                            <tr key={admin._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                              <td style={{ padding: '14px 12px', whiteSpace: 'nowrap' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                  {renderUserAvatar(admin, 38)}
                                  <div>
                                    <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{admin.name}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{admin.phoneNumber || 'No Phone'}</div>
                                  </div>
                                </div>
                              </td>
                              <td style={{ padding: '14px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{admin.email}</td>
                              <td style={{ padding: '14px 12px', whiteSpace: 'nowrap' }}>
                                <div style={{ display: 'flex', gap: '6px', flexWrap: 'nowrap', alignItems: 'center' }}>
                                  {isSuper ? (
                                    <span style={{ fontSize: '0.72rem', padding: '4px 10px', background: 'rgba(34, 197, 94, 0.15)', color: 'var(--secondary-color)', border: '1px solid rgba(34, 197, 94, 0.3)', borderRadius: 'var(--radius-full)', fontWeight: 800, whiteSpace: 'nowrap', display: 'inline-block' }}>
                                      SUPER ADMIN (FULL CONTROL)
                                    </span>
                                  ) : (
                                    (admin.adminPermissions || []).map(p => (
                                      <span key={p} style={{ fontSize: '0.72rem', padding: '3px 8px', background: 'rgba(255,255,255,0.07)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', textTransform: 'uppercase', fontWeight: 600, whiteSpace: 'nowrap', display: 'inline-block' }}>
                                        {p.replace('_', ' ')}
                                      </span>
                                    ))
                                  )}
                                </div>
                              </td>
                              <td style={{ padding: '14px 12px', whiteSpace: 'nowrap' }}>
                                <span style={{
                                  padding: '4px 10px', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 800,
                                  background: admin.isApproved ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                                  color: admin.isApproved ? 'var(--secondary-color)' : '#EF4444',
                                  whiteSpace: 'nowrap', display: 'inline-block'
                                }}>
                                  {admin.isApproved ? 'Active' : 'Inactive'}
                                </span>
                              </td>
                              <td style={{ padding: '14px 12px', whiteSpace: 'nowrap' }}>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic', padding: '4px 10px', background: 'rgba(255,255,255,0.04)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', whiteSpace: 'nowrap', display: 'inline-block' }}>
                                  Protected Roster
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ==========================================
                1C. COORDINATORS MANAGEMENT TAB
               ========================================== */}
            {activeTab === 'coordinators' && user.role === 'admin' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '16px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0 }}>Coordinators Directory</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>Manage system coordinators and operational permissions.</p>
                  </div>
                  <button onClick={() => setIsCreateCoordinatorOpen(true)} className="btn btn-primary" style={{ padding: '10px 18px', fontWeight: 700, fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <UserPlus size={16} /> Add New Coordinator
                  </button>
                </div>

                {isCreateCoordinatorOpen && (
                  <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
                    background: 'rgba(5, 7, 14, 0.88)', backdropFilter: 'blur(10px)',
                    zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
                  }}>
                    <div className="glass-panel" style={{ width: '100%', maxWidth: '640px', maxHeight: '90vh', overflowY: 'auto', padding: '32px', borderRadius: 'var(--radius-xl)', position: 'relative' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                        <h4 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Shield style={{ color: 'var(--secondary-color)' }} /> Create Coordinator Profile
                        </h4>
                        <button onClick={() => setIsCreateCoordinatorOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-light)', cursor: 'pointer', position: 'absolute', top: '20px', right: '20px' }}>
                          <X size={24} />
                        </button>
                      </div>

                      {createCoordinatorMsg && <p style={{ color: 'var(--secondary-color)', fontSize: '0.9rem', marginBottom: '16px', padding: '12px', background: 'rgba(34, 197, 94, 0.1)', border: '1px solid var(--secondary-color)', borderRadius: 'var(--radius-sm)' }}>{createCoordinatorMsg}</p>}

                      <form onSubmit={handleCreateCoordinator} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div style={{ gridColumn: 'span 2' }}>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Coordinator Full Name *</label>
                          <input type="text" required placeholder="Full Name" value={newCoordinatorForm.name} onChange={e => setNewCoordinatorForm({ ...newCoordinatorForm, name: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none' }} />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Email Address *</label>
                          <input type="email" required placeholder="coordinator@nova.edu" value={newCoordinatorForm.email} onChange={e => setNewCoordinatorForm({ ...newCoordinatorForm, email: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none' }} />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Phone Number</label>
                          <input type="text" placeholder="017..." value={newCoordinatorForm.phoneNumber} onChange={e => setNewCoordinatorForm({ ...newCoordinatorForm, phoneNumber: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none' }} />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Password *</label>
                          <input type="password" required placeholder="Set Password" value={newCoordinatorForm.password} onChange={e => setNewCoordinatorForm({ ...newCoordinatorForm, password: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none' }} />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Confirm Password *</label>
                          <input type="password" required placeholder="Confirm Password" value={newCoordinatorForm.confirmPassword} onChange={e => setNewCoordinatorForm({ ...newCoordinatorForm, confirmPassword: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none' }} />
                        </div>

                        <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
                          <button type="submit" className="btn btn-cta" style={{ padding: '12px 28px', fontWeight: 800, fontSize: '0.95rem' }}>Save & Create Coordinator</button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}

                <div className="glass-panel" style={{ padding: '20px', borderRadius: 'var(--radius-xl)' }}>
                  <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
                    <table style={{ width: '100%', minWidth: '700px', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-light)', textTransform: 'uppercase', fontSize: '0.75rem' }}>
                          <th style={{ padding: '14px 12px', whiteSpace: 'nowrap' }}>Coordinator Profile</th>
                          <th style={{ padding: '14px 12px', whiteSpace: 'nowrap' }}>Contact Email</th>
                          <th style={{ padding: '14px 12px', whiteSpace: 'nowrap' }}>Roll / ID</th>
                          <th style={{ padding: '14px 12px', whiteSpace: 'nowrap' }}>Account Status</th>
                          <th style={{ padding: '14px 12px', whiteSpace: 'nowrap' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.filter(u => u.role === 'coordinator').length === 0 ? (
                          <tr>
                            <td colSpan="5" style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
                              No coordinator accounts registered yet. Click "+ Add New Coordinator" to create one.
                            </td>
                          </tr>
                        ) : (
                          users.filter(u => u.role === 'coordinator').map((coord) => (
                            <tr key={coord._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                              <td style={{ padding: '14px 12px', whiteSpace: 'nowrap' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                  {renderUserAvatar(coord, 38)}
                                  <div>
                                    <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{coord.name}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{coord.phoneNumber || 'No Phone'}</div>
                                  </div>
                                </div>
                              </td>
                              <td style={{ padding: '14px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{coord.email}</td>
                              <td style={{ padding: '14px 12px', fontWeight: 600, whiteSpace: 'nowrap' }}>{coord.rollNumber || 'CORD'}</td>
                              <td style={{ padding: '14px 12px', whiteSpace: 'nowrap' }}>
                                <span style={{
                                  padding: '4px 10px', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 800,
                                  background: coord.isApproved ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                                  color: coord.isApproved ? 'var(--secondary-color)' : '#EF4444',
                                  whiteSpace: 'nowrap', display: 'inline-block'
                                }}>
                                  {coord.isApproved ? 'Active' : 'Inactive'}
                                </span>
                              </td>
                              <td style={{ padding: '14px 12px', whiteSpace: 'nowrap' }}>
                                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                  <button onClick={() => handleOpenUserModal(coord)} className="action-btn" style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.08)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', color: 'var(--text-main)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600, fontSize: '0.8rem' }}>
                                    <Edit size={14} /> Edit
                                  </button>

                                  <button onClick={() => handleToggleUserStatus(coord._id)} style={{ padding: '6px 10px', fontSize: '0.8rem', background: coord.isApproved ? 'rgba(245, 158, 11, 0.15)' : 'rgba(34, 197, 94, 0.15)', color: coord.isApproved ? 'var(--cta-color)' : 'var(--secondary-color)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600 }}>
                                    {coord.isApproved ? 'Deactivate' : 'Activate'}
                                  </button>

                                  <button onClick={() => handleDeleteUser(coord._id)} style={{ padding: '6px 10px', fontSize: '0.8rem', background: 'rgba(239, 68, 68, 0.12)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
                                    <Trash2 size={14} /> Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ==========================================
                2. ADMIN / COORDINATOR STUDENTS LIST TAB (WITH SEARCH + CREATE STUDENT BUTTON)
               ========================================== */}
            {activeTab === 'students' && (user.role === 'admin' || user.role === 'coordinator') && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '16px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0 }}>Registered Students Directory</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>Search and manage student accounts or add a new student directly.</p>
                  </div>

                  {hasPermission('manage_students') && (
                    <button 
                      onClick={() => setIsCreateStudentOpen(true)} 
                      className="btn btn-primary"
                      style={{ padding: '10px 18px', fontWeight: 700, fontSize: '0.88rem' }}
                    >
                      <UserPlus size={16} /> Add New Student
                    </button>
                  )}
                </div>

                {/* Create Student Drawer/Form Modal */}
                {isCreateStudentOpen && (
                  <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
                    background: 'rgba(5, 7, 14, 0.88)', backdropFilter: 'blur(10px)',
                    zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
                  }}>
                    <div className="glass-panel" style={{ width: '100%', maxWidth: '720px', maxHeight: '90vh', overflowY: 'auto', padding: '32px', borderRadius: 'var(--radius-xl)', position: 'relative' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                        <h4 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <UserPlus style={{ color: 'var(--secondary-color)' }} /> Create New Student Account
                        </h4>
                        <button onClick={() => setIsCreateStudentOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-light)', cursor: 'pointer', position: 'absolute', top: '20px', right: '20px' }}>
                          <X size={24} />
                        </button>
                      </div>
                      
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
                        Enter the new student's personal information and academic details to register them on the platform.
                      </p>

                      {createStudentMsg && <p style={{ color: 'var(--secondary-color)', fontSize: '0.9rem', marginBottom: '16px', padding: '12px', background: 'rgba(34, 197, 94, 0.1)', border: '1px solid var(--secondary-color)', borderRadius: 'var(--radius-sm)' }}>{createStudentMsg}</p>}

                      <form onSubmit={handleCreateStudent} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div style={{ gridColumn: 'span 2' }}>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Full Name *</label>
                          <input 
                            type="text" required placeholder="Student Full Name"
                            value={newStudentForm.name} onChange={e => setNewStudentForm({ ...newStudentForm, name: e.target.value })}
                            style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none' }}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Email Address *</label>
                          <input 
                            type="email" required placeholder="student@gmail.com"
                            value={newStudentForm.email} onChange={e => setNewStudentForm({ ...newStudentForm, email: e.target.value })}
                            style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none' }}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Password *</label>
                          <input 
                            type="password" required placeholder="Set Password"
                            value={newStudentForm.password} onChange={e => setNewStudentForm({ ...newStudentForm, password: e.target.value })}
                            style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none' }}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Confirm Password *</label>
                          <input 
                            type="password" required placeholder="Confirm Password"
                            value={newStudentForm.confirmPassword} onChange={e => setNewStudentForm({ ...newStudentForm, confirmPassword: e.target.value })}
                            style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none' }}
                          />
                        </div>

                        <div style={{ gridColumn: 'span 2' }}>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px', color: 'var(--text-main)' }}>
                            Assign Enrolled Courses (Multiple Selection)
                          </label>
                          <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                            gap: '10px',
                            maxHeight: '180px',
                            overflowY: 'auto',
                            padding: '12px',
                            background: 'rgba(255,255,255,0.02)',
                            border: '1px solid var(--border-color)',
                            borderRadius: 'var(--radius-md)'
                          }}>
                            {(coursesList || []).filter(c => c.price > 0 && !c.isTestModule).map(c => {
                              const isSelected = (newStudentForm.courseIds || []).includes(c._id);
                              return (
                                <label 
                                  key={c._id} 
                                  style={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: '10px', 
                                    fontSize: '0.85rem', 
                                    padding: '8px 12px', 
                                    borderRadius: 'var(--radius-sm)', 
                                    background: isSelected ? 'rgba(34, 197, 94, 0.12)' : 'rgba(255,255,255,0.03)', 
                                    border: isSelected ? '1px solid var(--secondary-color)' : '1px solid rgba(255,255,255,0.08)',
                                    cursor: 'pointer',
                                    transition: 'all 0.15s ease'
                                  }}
                                >
                                  <input 
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={(e) => {
                                      const currentIds = newStudentForm.courseIds || [];
                                      let updatedIds = [];
                                      if (e.target.checked) {
                                        updatedIds = [...currentIds, c._id];
                                      } else {
                                        updatedIds = currentIds.filter(id => id !== c._id);
                                      }
                                      const totalFee = (coursesList || [])
                                        .filter(course => updatedIds.includes(course._id))
                                        .reduce((sum, course) => sum + Number(course.price || 0), 0);
                                      
                                      setNewStudentForm({
                                        ...newStudentForm,
                                        courseIds: updatedIds,
                                        paymentAmount: totalFee > 0 ? String(totalFee) : ''
                                      });
                                    }}
                                  />
                                  <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-main)' }}>{c.title}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--secondary-color)', fontWeight: 700 }}>৳ {c.price ? c.price.toLocaleString() : '0'}</div>
                                  </div>
                                </label>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Academic Category *</label>
                          <select 
                            value={newStudentForm.academicCategory || 'SSC/HSC'} onChange={e => setNewStudentForm({ ...newStudentForm, academicCategory: e.target.value })}
                            style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)', outline: 'none' }}
                          >
                            <option value="SSC/HSC">SSC / HSC (General Board)</option>
                            <option value="O-Level/A-Level">O-Level / A-Level (English Medium)</option>
                          </select>
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Course Payment Amount (BDT)</label>
                          <input 
                            type="number" placeholder="Amount Paid" min="0"
                            value={newStudentForm.paymentAmount} onChange={e => setNewStudentForm({ ...newStudentForm, paymentAmount: e.target.value })}
                            style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none' }}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Student Phone Number</label>
                          <input 
                            type="text" placeholder="017..."
                            value={newStudentForm.phoneNumber} onChange={e => setNewStudentForm({ ...newStudentForm, phoneNumber: e.target.value })}
                            style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none' }}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Guardian Phone Number *</label>
                          <input 
                            type="text" required placeholder="017... (Guardian Phone)"
                            value={newStudentForm.guardianPhone} onChange={e => setNewStudentForm({ ...newStudentForm, guardianPhone: e.target.value })}
                            style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none' }}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>WhatsApp Number *</label>
                          <input 
                            type="text" required placeholder="017... (WhatsApp)"
                            value={newStudentForm.whatsappNumber} onChange={e => setNewStudentForm({ ...newStudentForm, whatsappNumber: e.target.value })}
                            style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none' }}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>District</label>
                          <input 
                            type="text" placeholder="e.g. Dhaka"
                            value={newStudentForm.district} onChange={e => setNewStudentForm({ ...newStudentForm, district: e.target.value })}
                            style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none' }}
                          />
                        </div>

                        <div style={{ gridColumn: 'span 2' }}>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>College / Institution</label>
                          <input 
                            type="text" placeholder="e.g. Notre Dame College"
                            value={newStudentForm.college} onChange={e => setNewStudentForm({ ...newStudentForm, college: e.target.value })}
                            style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none' }}
                          />
                        </div>

                        <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
                          <button type="submit" className="btn btn-cta" style={{ padding: '12px 28px', fontWeight: 800, fontSize: '0.95rem' }}>
                            Save & Create Student
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}

                <div className="glass-panel" style={{ padding: '24px', borderRadius: 'var(--radius-xl)' }}>
                  
                  {/* Student Search Header & Category Filters */}
                  <div className="directory-filter-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
                    <div>
                      <h4 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                        Registered Students <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600 }}>({filteredStudents.length})</span>
                      </h4>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      {/* Academic Category Filter Pills */}
                      <div style={{ display: 'flex', gap: '4px', background: 'rgba(255,255,255,0.03)', padding: '4px', borderRadius: 'var(--radius-full)', border: '1px solid var(--border-color)' }}>
                        {[
                          { id: 'All', label: 'All Students' },
                          { id: 'SSC/HSC', label: 'SSC / HSC' },
                          { id: 'O-Level/A-Level', label: 'O-Level / A-Level' }
                        ].map(cat => (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setStudentCategoryFilter(cat.id)}
                            style={{
                              padding: '6px 14px',
                              borderRadius: 'var(--radius-full)',
                              fontSize: '0.78rem',
                              fontWeight: 800,
                              border: 'none',
                              background: studentCategoryFilter === cat.id ? 'var(--secondary-color)' : 'transparent',
                              color: studentCategoryFilter === cat.id ? '#070A13' : 'var(--text-muted)',
                              cursor: 'pointer',
                              transition: 'all 0.2s ease',
                              whiteSpace: 'nowrap'
                            }}
                          >
                            {cat.label}
                          </button>
                        ))}
                      </div>

                      {/* Filter by Course Dropdown */}
                      <select
                        value={studentCourseFilter}
                        onChange={e => setStudentCourseFilter(e.target.value)}
                        style={{
                          padding: '7px 12px',
                          borderRadius: 'var(--radius-full)',
                          border: '1px solid var(--border-color)',
                          background: 'rgba(7,10,19,0.95)',
                          color: studentCourseFilter !== 'All' ? 'var(--secondary-color)' : 'var(--text-main)',
                          fontSize: '0.8rem',
                          fontWeight: 700,
                          outline: 'none',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="All">All Courses</option>
                        <option value="Unassigned">⚠️ Unassigned (No Course)</option>
                        {(coursesList || []).map(c => (
                          <option key={c._id} value={c._id}>{c.title}</option>
                        ))}
                      </select>

                      {/* Filter by Batch Dropdown */}
                      <select
                        value={studentBatchFilter}
                        onChange={e => setStudentBatchFilter(e.target.value)}
                        style={{
                          padding: '7px 12px',
                          borderRadius: 'var(--radius-full)',
                          border: '1px solid var(--border-color)',
                          background: 'rgba(7,10,19,0.95)',
                          color: studentBatchFilter !== 'All' ? '#F59E0B' : 'var(--text-main)',
                          fontSize: '0.8rem',
                          fontWeight: 700,
                          outline: 'none',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="All">All Batches</option>
                        <option value="Unassigned">⚠️ Unassigned (No Batch)</option>
                        {(batches || []).map(b => (
                          <option key={b._id} value={b._id}>{b.name}</option>
                        ))}
                      </select>

                      <div style={{ position: 'relative', minWidth: '220px' }}>
                        <Search size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input 
                          type="text"
                          placeholder="Search Name / Phone / Roll No..."
                          value={studentSearchQuery}
                          onChange={e => setStudentSearchQuery(e.target.value)}
                          style={{ width: '100%', padding: '8px 14px 8px 40px', borderRadius: 'var(--radius-full)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', fontSize: '0.85rem', outline: 'none' }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Desktop Table View */}
                  <div className="directory-desktop-table" style={{ overflowX: 'auto', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
                    <table style={{ width: '100%', minWidth: '780px', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
                      <thead>
                        <tr style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', textTransform: 'uppercase', fontSize: '0.72rem', letterSpacing: '0.5px', fontWeight: 800 }}>
                          <th style={{ padding: '14px 16px', verticalAlign: 'middle' }}>Student Profile</th>
                          <th style={{ padding: '14px 16px', verticalAlign: 'middle' }}>Category</th>
                          <th style={{ padding: '14px 16px', verticalAlign: 'middle' }}>Contact Email</th>
                          <th style={{ padding: '14px 16px', verticalAlign: 'middle' }}>Roll / ID</th>
                          <th style={{ padding: '14px 16px', verticalAlign: 'middle' }}>Enrolled Course & Batch</th>
                          <th style={{ padding: '14px 16px', verticalAlign: 'middle' }}>Status</th>
                          <th style={{ padding: '14px 16px', verticalAlign: 'middle', textAlign: 'center' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredStudents.length === 0 ? (
                          <tr>
                            <td colSpan="7" style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)', fontSize: '0.88rem' }}>No student records found matching your search and category filter.</td>
                          </tr>
                        ) : (
                          filteredStudents.map(st => (
                            <tr 
                              key={st._id} 
                              style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.15s ease' }}
                            >
                              <td style={{ padding: '14px 16px', verticalAlign: 'middle' }} onClick={() => setSelectedUserForView(st)}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                  {renderUserAvatar(st, 40)}
                                  <div>
                                    <div style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '0.92rem' }}>{st.name}</div>
                                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>{st.phoneNumber || 'No phone'}</div>
                                  </div>
                                </div>
                              </td>
                              <td style={{ padding: '14px 16px', verticalAlign: 'middle' }} onClick={() => setSelectedUserForView(st)}>
                                <span style={{
                                  display: 'inline-block',
                                  whiteSpace: 'nowrap',
                                  padding: '4px 12px',
                                  borderRadius: 'var(--radius-full)',
                                  fontSize: '0.75rem',
                                  fontWeight: 800,
                                  background: (st.academicCategory === 'O-Level/A-Level') ? 'rgba(168, 85, 247, 0.12)' : 'rgba(59, 130, 246, 0.12)',
                                  color: (st.academicCategory === 'O-Level/A-Level') ? '#C084FC' : '#60A5FA',
                                  border: (st.academicCategory === 'O-Level/A-Level') ? '1px solid rgba(168, 85, 247, 0.25)' : '1px solid rgba(59, 130, 246, 0.25)'
                                }}>
                                  {st.academicCategory === 'O-Level/A-Level' ? 'O / A-Level' : 'SSC / HSC'}
                                </span>
                              </td>
                              <td style={{ padding: '14px 16px', verticalAlign: 'middle', color: 'var(--text-muted)' }} onClick={() => setSelectedUserForView(st)}>
                                {st.email}
                              </td>
                              <td style={{ padding: '14px 16px', verticalAlign: 'middle' }} onClick={() => setSelectedUserForView(st)}>
                                {st.rollNumber ? (
                                  <span style={{ fontFamily: 'monospace', fontWeight: 800, color: 'var(--secondary-color)', fontSize: '0.85rem', letterSpacing: '0.5px' }}>
                                    {st.rollNumber}
                                  </span>
                                ) : (
                                  <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontStyle: 'italic' }}>N/A</span>
                                )}
                              </td>
                              <td style={{ padding: '14px 16px', verticalAlign: 'middle' }} onClick={() => setSelectedUserForView(st)}>
                                {getStudentCourseAndBatchShort(st)}
                              </td>
                              <td style={{ padding: '14px 16px', verticalAlign: 'middle' }}>
                                <span style={{
                                  display: 'inline-block',
                                  whiteSpace: 'nowrap',
                                  padding: '4px 12px',
                                  borderRadius: 'var(--radius-full)',
                                  fontSize: '0.75rem',
                                  fontWeight: 800,
                                  background: st.isApproved ? 'rgba(34, 197, 94, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                                  color: st.isApproved ? '#22C55E' : '#F87171',
                                  border: st.isApproved ? '1px solid rgba(34, 197, 94, 0.25)' : '1px solid rgba(239, 68, 68, 0.25)'
                                }}>
                                  {st.isApproved ? 'Active' : 'Deactivated'}
                                </span>
                              </td>
                              <td style={{ padding: '14px 16px', verticalAlign: 'middle' }}>
                                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', justifyContent: 'center' }}>
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); setSelectedUserForView(st); }} 
                                    className="btn btn-secondary" 
                                    style={{
                                      padding: '6px 12px',
                                      fontSize: '0.78rem',
                                      fontWeight: 700,
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '6px',
                                      whiteSpace: 'nowrap',
                                      borderRadius: 'var(--radius-md)'
                                    }}
                                    title="View Full Profile Details"
                                  >
                                    <Eye size={14} /> View Details
                                  </button>
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); handleToggleUserStatus(st._id); }} 
                                    style={{
                                      width: '32px',
                                      height: '32px',
                                      borderRadius: 'var(--radius-md)',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      background: st.isApproved ? 'rgba(239, 68, 68, 0.12)' : 'rgba(34, 197, 94, 0.12)',
                                      color: st.isApproved ? '#EF4444' : '#22C55E',
                                      border: st.isApproved ? '1px solid rgba(239, 68, 68, 0.25)' : '1px solid rgba(34, 197, 94, 0.25)',
                                      cursor: 'pointer',
                                      transition: 'all 0.15s ease'
                                    }}
                                    title={st.isApproved ? 'Deactivate Student' : 'Reactivate Student'}
                                  >
                                    <Power size={14} />
                                  </button>
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); handleDeleteUser(st._id); }} 
                                    style={{
                                      width: '32px',
                                      height: '32px',
                                      borderRadius: 'var(--radius-md)',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      background: 'rgba(239, 68, 68, 0.12)',
                                      color: '#EF4444',
                                      border: '1px solid rgba(239, 68, 68, 0.25)',
                                      cursor: 'pointer',
                                      transition: 'all 0.15s ease'
                                    }}
                                    title="Delete Account"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Cards View */}
                  <div className="directory-mobile-cards">
                    {filteredStudents.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--text-muted)', fontSize: '0.88rem', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-lg)', border: '1px dashed var(--border-color)' }}>
                        No student records found matching your search and category filter.
                      </div>
                    ) : (
                      filteredStudents.map(st => (
                        <div 
                          key={st._id} 
                          style={{ 
                            background: 'rgba(13, 20, 38, 0.75)', 
                            border: '1px solid var(--border-color)', 
                            borderRadius: 'var(--radius-lg)', 
                            padding: '16px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '14px',
                            backdropFilter: 'blur(10px)'
                          }}
                        >
                          {/* Card Header: Profile + Status */}
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }} onClick={() => setSelectedUserForView(st)}>
                              {renderUserAvatar(st, 44)}
                              <div>
                                <div style={{ fontWeight: 800, color: 'var(--text-main)', fontSize: '0.98rem', lineHeight: 1.3 }}>{st.name}</div>
                                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>{st.phoneNumber || 'No phone'}</div>
                              </div>
                            </div>

                            <span style={{
                              display: 'inline-block',
                              whiteSpace: 'nowrap',
                              padding: '4px 10px',
                              borderRadius: 'var(--radius-full)',
                              fontSize: '0.72rem',
                              fontWeight: 800,
                              background: st.isApproved ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                              color: st.isApproved ? '#22C55E' : '#F87171',
                              border: st.isApproved ? '1px solid rgba(34, 197, 94, 0.3)' : '1px solid rgba(239, 68, 68, 0.3)',
                              flexShrink: 0
                            }}>
                              {st.isApproved ? 'Active' : 'Deactivated'}
                            </span>
                          </div>

                          {/* Meta Info */}
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.8rem', background: 'rgba(255,255,255,0.02)', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.05)' }}>
                            <div>
                              <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem', display: 'block' }}>Academic Category:</span>
                              <span style={{
                                display: 'inline-block',
                                padding: '2px 8px',
                                borderRadius: 'var(--radius-full)',
                                fontSize: '0.72rem',
                                fontWeight: 800,
                                background: (st.academicCategory === 'O-Level/A-Level') ? 'rgba(168, 85, 247, 0.12)' : 'rgba(59, 130, 246, 0.12)',
                                color: (st.academicCategory === 'O-Level/A-Level') ? '#C084FC' : '#60A5FA',
                                border: (st.academicCategory === 'O-Level/A-Level') ? '1px solid rgba(168, 85, 247, 0.25)' : '1px solid rgba(59, 130, 246, 0.25)',
                                marginTop: '2px'
                              }}>
                                {st.academicCategory === 'O-Level/A-Level' ? 'O / A-Level' : 'SSC / HSC'}
                              </span>
                            </div>

                            <div>
                              <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem', display: 'block' }}>Roll / ID No:</span>
                              {st.rollNumber ? (
                                <span style={{ fontFamily: 'monospace', fontWeight: 800, color: 'var(--secondary-color)', fontSize: '0.85rem' }}>
                                  {st.rollNumber}
                                </span>
                              ) : (
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem', fontStyle: 'italic' }}>N/A</span>
                              )}
                            </div>

                            <div style={{ gridColumn: 'span 2' }}>
                              <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem', display: 'block' }}>Email Address:</span>
                              <span style={{ color: 'var(--text-light)', fontWeight: 600, wordBreak: 'break-all' }}>{st.email}</span>
                            </div>
                          </div>

                          {/* Enrolled Course & Batch Section */}
                          <div>
                            <span style={{ fontSize: '0.74rem', textTransform: 'uppercase', fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '0.5px', display: 'block', marginBottom: '6px' }}>
                              🎓 Enrolled Course & Cohort Batch:
                            </span>
                            {getStudentCourseAndBatchShort(st)}
                          </div>

                          {/* Action Buttons */}
                          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                            <button 
                              onClick={() => setSelectedUserForView(st)} 
                              className="btn btn-secondary" 
                              style={{ flex: 1, padding: '8px 12px', fontSize: '0.8rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', borderRadius: 'var(--radius-md)' }}
                            >
                              <Eye size={14} /> View Details
                            </button>
                            <button 
                              onClick={() => handleToggleUserStatus(st._id)} 
                              style={{
                                padding: '8px 12px',
                                borderRadius: 'var(--radius-md)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: st.isApproved ? 'rgba(239, 68, 68, 0.12)' : 'rgba(34, 197, 94, 0.12)',
                                color: st.isApproved ? '#EF4444' : '#22C55E',
                                border: st.isApproved ? '1px solid rgba(239, 68, 68, 0.25)' : '1px solid rgba(34, 197, 94, 0.25)',
                                cursor: 'pointer',
                                fontWeight: 700,
                                fontSize: '0.8rem'
                              }}
                            >
                              <Power size={14} /> {st.isApproved ? 'Deactivate' : 'Activate'}
                            </button>
                            <button 
                              onClick={() => handleDeleteUser(st._id)} 
                              style={{
                                padding: '8px 12px',
                                borderRadius: 'var(--radius-md)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: 'rgba(239, 68, 68, 0.12)',
                                color: '#EF4444',
                                border: '1px solid rgba(239, 68, 68, 0.25)',
                                cursor: 'pointer'
                              }}
                              title="Delete Account"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ==========================================
                3. ADMIN / COORDINATOR TEACHERS LIST TAB (WITH SEARCH + CREATE TEACHER BUTTON)
               ========================================== */}
            {activeTab === 'teachers' && (user.role === 'admin' || user.role === 'coordinator') && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '16px' }}>
                  <h3 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0 }}>Instructors & Teachers Directory</h3>
                  {hasPermission('manage_teachers') && (
                    <button 
                      onClick={() => setIsCreateTeacherOpen(true)} 
                      className="btn btn-primary"
                      style={{ padding: '10px 18px', fontWeight: 700, fontSize: '0.88rem' }}
                    >
                      <UserPlus size={16} /> Add New Instructor
                    </button>
                  )}
                </div>

                {isCreateTeacherOpen && (
                  <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
                    background: 'rgba(5, 7, 14, 0.88)', backdropFilter: 'blur(10px)',
                    zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
                  }}>
                    <div className="glass-panel" style={{ width: '100%', maxWidth: '720px', maxHeight: '90vh', overflowY: 'auto', padding: '32px', borderRadius: 'var(--radius-xl)', position: 'relative' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                        <h4 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <UserPlus style={{ color: 'var(--secondary-color)' }} /> Create New Instructor Account
                        </h4>
                        <button onClick={() => setIsCreateTeacherOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-light)', cursor: 'pointer', position: 'absolute', top: '20px', right: '20px' }}>
                          <X size={24} />
                        </button>
                      </div>
                      
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
                        Enter the new instructor's personal information, location, academic background, and payment details.
                      </p>

                      {createTeacherMsg && <p style={{ color: 'var(--secondary-color)', fontSize: '0.9rem', marginBottom: '16px', padding: '12px', background: 'rgba(34, 197, 94, 0.1)', border: '1px solid var(--secondary-color)', borderRadius: 'var(--radius-sm)' }}>{createTeacherMsg}</p>}

                      <form onSubmit={handleCreateTeacher} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div style={{ gridColumn: 'span 2' }}>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Instructor Full Name *</label>
                          <input 
                            type="text" required placeholder="Full Name"
                            value={newTeacherForm.name} onChange={e => setNewTeacherForm({ ...newTeacherForm, name: e.target.value })}
                            style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none' }}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Email Address *</label>
                          <input 
                            type="email" required placeholder="instructor@nova.edu"
                            value={newTeacherForm.email} onChange={e => setNewTeacherForm({ ...newTeacherForm, email: e.target.value })}
                            style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none' }}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Password *</label>
                          <input 
                            type="password" required placeholder="Set Password"
                            value={newTeacherForm.password} onChange={e => setNewTeacherForm({ ...newTeacherForm, password: e.target.value })}
                            style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none' }}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Confirm Password *</label>
                          <input 
                            type="password" required placeholder="Confirm Password"
                            value={newTeacherForm.confirmPassword} onChange={e => setNewTeacherForm({ ...newTeacherForm, confirmPassword: e.target.value })}
                            style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none' }}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Phone Number</label>
                          <input 
                            type="text" placeholder="017..."
                            value={newTeacherForm.phoneNumber} onChange={e => setNewTeacherForm({ ...newTeacherForm, phoneNumber: e.target.value })}
                            style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none' }}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Address / Location</label>
                          <input 
                            type="text" placeholder="Where is he/she from?"
                            value={newTeacherForm.address} onChange={e => setNewTeacherForm({ ...newTeacherForm, address: e.target.value })}
                            style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none' }}
                          />
                        </div>

                        <div style={{ gridColumn: 'span 2' }}>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Institute (Currently Studying / Graduated)</label>
                          <input 
                            type="text" placeholder="e.g. Dhaka University"
                            value={newTeacherForm.institute} onChange={e => setNewTeacherForm({ ...newTeacherForm, institute: e.target.value })}
                            style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none' }}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Payment Type</label>
                          <select 
                            value={newTeacherForm.paymentType} onChange={e => setNewTeacherForm({ ...newTeacherForm, paymentType: e.target.value })}
                            style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)', outline: 'none' }}
                          >
                            <option value="Monthly">Monthly</option>
                            <option value="Per Class">Per Class</option>
                            <option value="None">None</option>
                          </select>
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Payment Amount (BDT)</label>
                          <input 
                            type="number" placeholder="e.g. 5000" min="0"
                            value={newTeacherForm.paymentAmount} onChange={e => setNewTeacherForm({ ...newTeacherForm, paymentAmount: e.target.value })}
                            style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none' }}
                          />
                        </div>

                        <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
                          <button type="submit" className="btn btn-cta" style={{ padding: '12px 28px', fontWeight: 800, fontSize: '0.95rem' }}>
                            Save & Create Instructor
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}

                <div className="glass-panel" style={{ padding: '28px', borderRadius: 'var(--radius-xl)' }}>
                  
                  {/* Teacher Search Header & Input */}
                  <div className="directory-filter-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '16px' }}>
                    <div>
                      <h4 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>Active Instructors ({filteredTeachers.length})</h4>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      {/* Filter by Course Dropdown */}
                      <select
                        value={teacherCourseFilter}
                        onChange={e => setTeacherCourseFilter(e.target.value)}
                        style={{
                          padding: '7px 12px',
                          borderRadius: 'var(--radius-full)',
                          border: '1px solid var(--border-color)',
                          background: 'rgba(7,10,19,0.95)',
                          color: teacherCourseFilter !== 'All' ? 'var(--secondary-color)' : 'var(--text-main)',
                          fontSize: '0.8rem',
                          fontWeight: 700,
                          outline: 'none',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="All">All Courses</option>
                        <option value="Unassigned">⚠️ Unassigned (No Course)</option>
                        {(coursesList || []).map(c => (
                          <option key={c._id} value={c._id}>{c.title}</option>
                        ))}
                      </select>

                      {/* Filter by Batch Dropdown */}
                      <select
                        value={teacherBatchFilter}
                        onChange={e => setTeacherBatchFilter(e.target.value)}
                        style={{
                          padding: '7px 12px',
                          borderRadius: 'var(--radius-full)',
                          border: '1px solid var(--border-color)',
                          background: 'rgba(7,10,19,0.95)',
                          color: teacherBatchFilter !== 'All' ? '#F59E0B' : 'var(--text-main)',
                          fontSize: '0.8rem',
                          fontWeight: 700,
                          outline: 'none',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="All">All Batches</option>
                        <option value="Unassigned">⚠️ Unassigned (No Batch)</option>
                        {(batches || []).map(b => (
                          <option key={b._id} value={b._id}>{b.name}</option>
                        ))}
                      </select>

                      <div style={{ position: 'relative', minWidth: '220px' }}>
                        <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)' }} />
                        <input 
                          type="text"
                          placeholder="Search Name / Phone / Email..."
                          value={teacherSearchQuery}
                          onChange={e => setTeacherSearchQuery(e.target.value)}
                          style={{ width: '100%', padding: '8px 14px 8px 38px', borderRadius: 'var(--radius-full)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', fontSize: '0.85rem' }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Desktop Table View */}
                  <div className="directory-desktop-table" style={{ overflowX: 'auto', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
                    <table style={{ width: '100%', minWidth: '780px', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
                      <thead>
                        <tr style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', textTransform: 'uppercase', fontSize: '0.72rem', letterSpacing: '0.5px', fontWeight: 800 }}>
                          <th style={{ padding: '14px 16px', verticalAlign: 'middle', width: '25%' }}>Instructor Profile</th>
                          <th style={{ padding: '14px 16px', verticalAlign: 'middle', width: '18%' }}>Email</th>
                          <th style={{ padding: '14px 16px', verticalAlign: 'middle', width: '14%' }}>Phone</th>
                          <th style={{ padding: '14px 16px', verticalAlign: 'middle', width: '25%' }}>Assigned Course & Batch</th>
                          <th style={{ padding: '14px 16px', verticalAlign: 'middle', width: '8%' }}>Status</th>
                          <th style={{ padding: '14px 16px', verticalAlign: 'middle', width: '10%', textAlign: 'center' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredTeachers.length === 0 ? (
                          <tr>
                            <td colSpan="6" style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)', fontSize: '0.88rem' }}>No instructor records found matching your search and filter criteria.</td>
                          </tr>
                        ) : (
                          filteredTeachers.map(tc => (
                            <tr key={tc._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.15s ease' }}>
                              <td style={{ padding: '14px 16px', verticalAlign: 'middle' }} onClick={() => setSelectedUserForView(tc)}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                  {renderUserAvatar(tc, 40)}
                                  <div>
                                    <div style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '0.92rem' }}>{tc.name}</div>
                                    <div style={{ fontSize: '0.78rem', color: 'var(--secondary-color)', fontWeight: 600 }}>Instructor</div>
                                  </div>
                                </div>
                              </td>
                              <td style={{ padding: '14px 16px', verticalAlign: 'middle', color: 'var(--text-muted)' }} onClick={() => setSelectedUserForView(tc)}>{tc.email}</td>
                              <td style={{ padding: '14px 16px', verticalAlign: 'middle', color: 'var(--text-muted)' }} onClick={() => setSelectedUserForView(tc)}>{tc.phoneNumber || 'N/A'}</td>
                              <td style={{ padding: '14px 16px', verticalAlign: 'middle' }} onClick={() => setSelectedUserForView(tc)}>
                                {getTeacherCourseAndBatchShort(tc)}
                              </td>
                              <td style={{ padding: '14px 16px', verticalAlign: 'middle' }}>
                                <span style={{
                                  display: 'inline-block',
                                  whiteSpace: 'nowrap',
                                  padding: '4px 12px',
                                  borderRadius: 'var(--radius-full)',
                                  fontSize: '0.75rem',
                                  fontWeight: 800,
                                  background: tc.isApproved ? 'rgba(34, 197, 94, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                                  color: tc.isApproved ? '#22C55E' : '#F87171',
                                  border: tc.isApproved ? '1px solid rgba(34, 197, 94, 0.25)' : '1px solid rgba(239, 68, 68, 0.25)'
                                }}>
                                  {tc.isApproved ? 'Active' : 'Deactivated'}
                                </span>
                              </td>
                              <td style={{ padding: '12px' }}>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); setSelectedUserForView(tc); }} 
                                    className="btn btn-secondary" 
                                    style={{ padding: '6px 10px', fontSize: '0.78rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}
                                    title="View Full Profile Details"
                                  >
                                    <Eye size={14} /> View Details
                                  </button>
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); handleToggleUserStatus(tc._id); }} 
                                    style={{
                                      padding: '6px 10px', fontSize: '0.78rem', borderRadius: 'var(--radius-sm)',
                                      background: tc.isApproved ? 'rgba(239, 68, 68, 0.15)' : 'rgba(34, 197, 94, 0.15)',
                                      color: tc.isApproved ? '#EF4444' : 'var(--secondary-color)',
                                      border: 'none', cursor: 'pointer', fontWeight: 700
                                    }}
                                  >
                                    <Power size={14} />
                                  </button>
                                  <button onClick={(e) => { e.stopPropagation(); handleDeleteUser(tc._id); }} style={{ padding: '6px 10px', fontSize: '0.78rem', background: 'rgba(239, 68, 68, 0.1)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}>
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Cards View */}
                  <div className="directory-mobile-cards">
                    {filteredTeachers.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--text-muted)', fontSize: '0.88rem', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-lg)', border: '1px dashed var(--border-color)' }}>
                        No instructor records found matching your search and filter criteria.
                      </div>
                    ) : (
                      filteredTeachers.map(tc => (
                        <div 
                          key={tc._id} 
                          style={{ 
                            background: 'rgba(13, 20, 38, 0.75)', 
                            border: '1px solid var(--border-color)', 
                            borderRadius: 'var(--radius-lg)', 
                            padding: '16px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '14px',
                            backdropFilter: 'blur(10px)'
                          }}
                        >
                          {/* Card Header: Profile + Status */}
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }} onClick={() => setSelectedUserForView(tc)}>
                              {renderUserAvatar(tc, 44)}
                              <div>
                                <div style={{ fontWeight: 800, color: 'var(--text-main)', fontSize: '0.98rem', lineHeight: 1.3 }}>{tc.name}</div>
                                <div style={{ fontSize: '0.78rem', color: 'var(--secondary-color)', fontWeight: 700, marginTop: '2px' }}>Instructor</div>
                              </div>
                            </div>

                            <span style={{
                              display: 'inline-block',
                              whiteSpace: 'nowrap',
                              padding: '4px 10px',
                              borderRadius: 'var(--radius-full)',
                              fontSize: '0.72rem',
                              fontWeight: 800,
                              background: tc.isApproved ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                              color: tc.isApproved ? '#22C55E' : '#F87171',
                              border: tc.isApproved ? '1px solid rgba(34, 197, 94, 0.3)' : '1px solid rgba(239, 68, 68, 0.3)',
                              flexShrink: 0
                            }}>
                              {tc.isApproved ? 'Active' : 'Deactivated'}
                            </span>
                          </div>

                          {/* Contact Meta */}
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.8rem', background: 'rgba(255,255,255,0.02)', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.05)' }}>
                            <div>
                              <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem', display: 'block' }}>Email Address:</span>
                              <span style={{ color: 'var(--text-light)', fontWeight: 600, wordBreak: 'break-all' }}>{tc.email}</span>
                            </div>
                            <div>
                              <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem', display: 'block' }}>Phone Number:</span>
                              <span style={{ color: 'var(--text-light)', fontWeight: 600 }}>{tc.phoneNumber || 'N/A'}</span>
                            </div>
                          </div>

                          {/* Assigned Courses & Batches Section */}
                          <div>
                            <span style={{ fontSize: '0.74rem', textTransform: 'uppercase', fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '0.5px', display: 'block', marginBottom: '6px' }}>
                              👨‍🏫 Assigned Course & Batch:
                            </span>
                            {getTeacherCourseAndBatchShort(tc)}
                          </div>

                          {/* Action Buttons */}
                          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                            <button 
                              onClick={() => setSelectedUserForView(tc)} 
                              className="btn btn-secondary" 
                              style={{ flex: 1, padding: '8px 12px', fontSize: '0.8rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', borderRadius: 'var(--radius-md)' }}
                            >
                              <Eye size={14} /> View Details
                            </button>
                            <button 
                              onClick={() => handleToggleUserStatus(tc._id)} 
                              style={{
                                padding: '8px 12px',
                                borderRadius: 'var(--radius-md)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: tc.isApproved ? 'rgba(239, 68, 68, 0.12)' : 'rgba(34, 197, 94, 0.12)',
                                color: tc.isApproved ? '#EF4444' : '#22C55E',
                                border: tc.isApproved ? '1px solid rgba(239, 68, 68, 0.25)' : '1px solid rgba(34, 197, 94, 0.25)',
                                cursor: 'pointer',
                                fontWeight: 700,
                                fontSize: '0.8rem'
                              }}
                            >
                              <Power size={14} /> {tc.isApproved ? 'Deactivate' : 'Activate'}
                            </button>
                            <button 
                              onClick={() => handleDeleteUser(tc._id)} 
                              style={{
                                padding: '8px 12px',
                                borderRadius: 'var(--radius-md)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: 'rgba(239, 68, 68, 0.12)',
                                color: '#EF4444',
                                border: '1px solid rgba(239, 68, 68, 0.25)',
                                cursor: 'pointer'
                              }}
                              title="Delete Account"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ==========================================
                4. COURSES & TESTS MANAGEMENT TAB
               ========================================== */}
            {activeTab === 'courses' && (user.role === 'admin' || user.role === 'coordinator') && (
              <div>
                {/* 2 Segment Sub-Tabs Bar */}
                <div style={{ display: 'flex', gap: '12px', marginBottom: '28px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                  <button
                    onClick={() => setCourseSegment('free-tests')}
                    style={{
                      padding: '10px 20px',
                      background: courseSegment === 'free-tests' ? 'var(--secondary-color)' : 'rgba(255,255,255,0.03)',
                      color: courseSegment === 'free-tests' ? '#070A13' : 'var(--text-main)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-full)',
                      fontWeight: 800,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      fontSize: '0.9rem'
                    }}
                  >
                    <Zap size={18} /> Segment 1: Free Evaluation & Mock Tests ({freeTestModules.length})
                  </button>

                  <button
                    onClick={() => setCourseSegment('paid-courses')}
                    style={{
                      padding: '10px 20px',
                      background: courseSegment === 'paid-courses' ? 'var(--secondary-color)' : 'rgba(255,255,255,0.03)',
                      color: courseSegment === 'paid-courses' ? '#070A13' : 'var(--text-main)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-full)',
                      fontWeight: 800,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      fontSize: '0.9rem'
                    }}
                  >
                    <BookOpen size={18} /> Segment 2: Paid Courses Catalog ({paidCoursesCatalog.length})
                  </button>
                </div>

                {/* ====================================================
                    SEGMENT 1: FREE EVALUATION & MOCK TESTS MANAGER
                   ==================================================== */}
                {courseSegment === 'free-tests' && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '16px' }}>
                      <div>
                        <h3 style={{ fontSize: '1.3rem', fontWeight: 900, margin: 0 }}>Free Evaluation Tests & Diagnostic Modules</h3>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>Manage zero-cost diagnostic tests, exam timer limits, passing thresholds, and question banks.</p>
                      </div>

                      {hasPermission('manage_courses') && (
                        <button 
                          onClick={() => {
                            setEditingTestId(null);
                            setTestModuleForm({
                              kind: 'admission',
                              title: '',
                              description: '',
                              timeLimitMinutes: 15,
                              passThresholdPercent: 50,
                              testQuestions: defaultIeltsQuestions.map(question => ({ ...question, section: 'general', questionType: 'mcq', maxMarks: 1 }))
                            });
                            setTestModuleMsg('');
                            setIsTestModalOpen(true);
                          }} 
                          className="btn btn-primary"
                          style={{ padding: '10px 18px', fontWeight: 700, fontSize: '0.88rem' }}
                        >
                          <Plus size={16} /> Publish New Free Evaluation Test
                        </button>
                      )}
                    </div>

                    {/* Free Test Creation / Editing Pop-up Window Modal */}
                    {isTestModalOpen && (
                      <div style={{
                        position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
                        background: 'rgba(5, 7, 14, 0.88)', backdropFilter: 'blur(10px)',
                        zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
                      }}>
                        <div className="glass-panel" style={{ width: '100%', maxWidth: '840px', maxHeight: '90vh', overflowY: 'auto', padding: '32px', borderRadius: 'var(--radius-xl)', position: 'relative' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                            <h4 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <Zap style={{ color: 'var(--secondary-color)' }} /> {editingTestId ? 'Edit Free Evaluation Test Module' : 'Create & Publish New Free Evaluation Test'}
                            </h4>
                            <button onClick={() => setIsTestModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-light)', cursor: 'pointer', position: 'absolute', top: '20px', right: '20px' }}>
                              <X size={24} />
                            </button>
                          </div>

                          {testModuleMsg && <p style={{ color: 'var(--secondary-color)', fontSize: '0.9rem', marginBottom: '16px', padding: '12px', background: 'rgba(34, 197, 94, 0.1)', border: '1px solid var(--secondary-color)', borderRadius: 'var(--radius-sm)' }}>{testModuleMsg}</p>}

                          <form onSubmit={handleTestModuleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <div>
                              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Assessment slot *</label>
                              <select value={testModuleForm.kind || 'admission'} onChange={e => setTestModuleForm({ ...testModuleForm, kind: e.target.value })} style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}>
                                <option value="admission">Private University Admission (MCQs & Analytical Essay)</option>
                                <option value="ielts">IELTS (Listening, Reading, Writing, Speaking)</option>
                              </select>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                              <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Test Module Title *</label>
                                <input 
                                  type="text" required placeholder="e.g. Pre-IELTS Diagnostic Test"
                                  value={testModuleForm.title} onChange={e => setTestModuleForm({ ...testModuleForm, title: e.target.value })}
                                  style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                                />
                              </div>

                              <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px', color: '#F59E0B' }}>⏱️ Cooldown Period (Days) *</label>
                                <input 
                                  type="number" required placeholder="10" min="0"
                                  value={testModuleForm.cooldownDays} onChange={e => setTestModuleForm({ ...testModuleForm, cooldownDays: e.target.value })}
                                  style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(245,158,11,0.5)', background: 'rgba(245,158,11,0.05)', color: 'var(--text-main)', fontWeight: 700 }}
                                />
                              </div>

                              <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Time Limit (Minutes)</label>
                                <input 
                                  type="number" required placeholder="15"
                                  value={testModuleForm.timeLimitMinutes} onChange={e => setTestModuleForm({ ...testModuleForm, timeLimitMinutes: e.target.value })}
                                  style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                                />
                              </div>

                              <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Passing / Recommendation Threshold (%)</label>
                                <input 
                                  type="number" required placeholder="50"
                                  value={testModuleForm.passThresholdPercent} onChange={e => setTestModuleForm({ ...testModuleForm, passThresholdPercent: e.target.value })}
                                  style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                                />
                              </div>
                            </div>

                            <div>
                              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Test Description *</label>
                              <textarea 
                                required rows="2" placeholder="Describe what this evaluation test assesses..."
                                value={testModuleForm.description} onChange={e => setTestModuleForm({ ...testModuleForm, description: e.target.value })}
                                style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                              ></textarea>
                            </div>

                             <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                              <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Test Modules & Format (1 item per line)</label>
                                <textarea 
                                  rows="3" placeholder="Mathematics Section&#10;English Correction Section&#10;Analytical Reasoning"
                                  value={testModuleForm.syllabusInput} onChange={e => setTestModuleForm({ ...testModuleForm, syllabusInput: e.target.value })}
                                  style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', fontSize: '0.85rem' }}
                                ></textarea>
                              </div>

                              <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Key Highlights & Badges (1 item per line)</label>
                                <textarea 
                                  rows="3" placeholder="Duration: 20 Mins&#10;Classes: 1 Mock Exam&#10;Instant Diagnostic Report"
                                  value={testModuleForm.featuresInput} onChange={e => setTestModuleForm({ ...testModuleForm, featuresInput: e.target.value })}
                                  style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', fontSize: '0.85rem' }}
                                ></textarea>
                              </div>
                            </div>

                            {testModuleForm.kind === 'ielts' ? (
                            <>
                            {/* IELTS Segmented Module Configs & Dedicated AI Designers */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                              {/* MODULE 1: LISTENING CARD */}
                              <div style={{ background: 'rgba(34,197,94,0.03)', border: '1px solid rgba(34,197,94,0.25)', padding: '20px', borderRadius: 'var(--radius-lg)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
                                  <h5 style={{ margin: 0, fontWeight: 800, fontSize: '0.98rem', color: 'var(--secondary-color)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    🎧 1. Listening Module Designer (10 Fixed Questions)
                                  </h5>
                                  <button
                                    type="button"
                                    disabled={aiModuleLoading.listening}
                                    onClick={() => handleGenerateModuleAiQuestions('listening')}
                                    className="btn btn-primary"
                                    style={{ padding: '7px 16px', fontSize: '0.8rem', fontWeight: 800, background: 'linear-gradient(135deg, rgba(34,197,94,0.25) 0%, rgba(16,185,129,0.4) 100%)', border: '1px solid var(--secondary-color)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                                  >
                                    {aiModuleLoading.listening ? <Loader2 size={14} className="spin" /> : <Sparkles size={14} style={{ color: 'var(--secondary-color)' }} />}
                                    {aiModuleLoading.listening ? 'Generating 10 Questions...' : '✨ AI Generate 10 Listening Questions'}
                                  </button>
                                </div>

                                {aiModuleMsg.listening && (
                                  <div style={{ fontSize: '0.8rem', color: 'var(--secondary-color)', fontWeight: 700, marginBottom: '10px' }}>
                                    {aiModuleMsg.listening}
                                  </div>
                                )}

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                                  <div>
                                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px', color: 'var(--text-muted)' }}>YouTube Audio/Video URL</label>
                                    <input 
                                      type="text" placeholder="e.g. https://www.youtube.com/watch?v=dQw4w9WgXcQ"
                                      value={testModuleForm.listeningAudioUrl || ''} onChange={e => setTestModuleForm({ ...testModuleForm, listeningAudioUrl: e.target.value })}
                                      style={{ width: '100%', padding: '8px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)', fontSize: '0.82rem' }}
                                    />
                                  </div>
                                  <div>
                                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px', color: 'var(--text-muted)' }}>Raw Audio Notes / Transcript Input for AI (Optional)</label>
                                    <input 
                                      type="text" placeholder="Paste rough audio transcript or topic notes..."
                                      value={aiModulePromptInput.listening || ''} onChange={e => setAiModulePromptInput({ ...aiModulePromptInput, listening: e.target.value })}
                                      style={{ width: '100%', padding: '8px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)', fontSize: '0.82rem' }}
                                    />
                                  </div>
                                </div>

                                {renderModuleQuestionsBlock('listening')}
                              </div>

                              {/* MODULE 2: READING CARD */}
                              <div style={{ background: 'rgba(59,130,246,0.03)', border: '1px solid rgba(59,130,246,0.25)', padding: '20px', borderRadius: 'var(--radius-lg)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
                                  <h5 style={{ margin: 0, fontWeight: 800, fontSize: '0.98rem', color: '#60a5fa', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    📖 2. Reading Module Designer (Passage + 10 Fixed Questions)
                                  </h5>
                                  <button
                                    type="button"
                                    disabled={aiModuleLoading.reading}
                                    onClick={() => handleGenerateModuleAiQuestions('reading')}
                                    className="btn btn-primary"
                                    style={{ padding: '7px 16px', fontSize: '0.8rem', fontWeight: 800, background: 'linear-gradient(135deg, rgba(59,130,246,0.25) 0%, rgba(37,99,235,0.4) 100%)', border: '1px solid #60a5fa', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                                  >
                                    {aiModuleLoading.reading ? <Loader2 size={14} className="spin" /> : <Sparkles size={14} style={{ color: '#60a5fa' }} />}
                                    {aiModuleLoading.reading ? 'Generating Passage & Questions...' : '✨ AI Generate Passage & 10 Reading Qs'}
                                  </button>
                                </div>

                                {aiModuleMsg.reading && (
                                  <div style={{ fontSize: '0.8rem', color: '#60a5fa', fontWeight: 700, marginBottom: '10px' }}>
                                    {aiModuleMsg.reading}
                                  </div>
                                )}

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
                                  <div>
                                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px', color: 'var(--text-muted)' }}>AI Topic / Subject Prompt (e.g. Climate Change, Renewable Energy)</label>
                                    <input 
                                      type="text" placeholder="Enter topic for AI passage generation..."
                                      value={aiModulePromptInput.reading || ''} onChange={e => setAiModulePromptInput({ ...aiModulePromptInput, reading: e.target.value })}
                                      style={{ width: '100%', padding: '8px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)', fontSize: '0.82rem' }}
                                    />
                                  </div>

                                  <div>
                                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px', color: 'var(--text-muted)' }}>Reading Section Passage Text (Editable)</label>
                                    <textarea 
                                      rows="4" placeholder="Enter full reading passage (Paragraph A, Paragraph B, Paragraph C)..."
                                      value={testModuleForm.readingPassage || ''} onChange={e => setTestModuleForm({ ...testModuleForm, readingPassage: e.target.value })}
                                      style={{ width: '100%', padding: '8px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)', fontSize: '0.82rem' }}
                                    ></textarea>
                                  </div>
                                </div>

                                {renderModuleQuestionsBlock('reading')}
                              </div>

                              {/* MODULE 3: WRITING CARD */}
                              <div style={{ background: 'rgba(245,158,11,0.03)', border: '1px solid rgba(245,158,11,0.25)', padding: '20px', borderRadius: 'var(--radius-lg)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
                                  <h5 style={{ margin: 0, fontWeight: 800, fontSize: '0.98rem', color: '#F59E0B', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    ✍️ 3. Writing Module Designer (1 Essay Task Prompt)
                                  </h5>
                                  <button
                                    type="button"
                                    disabled={aiModuleLoading.writing}
                                    onClick={() => handleGenerateModuleAiQuestions('writing')}
                                    className="btn btn-primary"
                                    style={{ padding: '7px 16px', fontSize: '0.8rem', fontWeight: 800, background: 'linear-gradient(135deg, rgba(245,158,11,0.25) 0%, rgba(217,119,6,0.4) 100%)', border: '1px solid #F59E0B', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                                  >
                                    {aiModuleLoading.writing ? <Loader2 size={14} className="spin" /> : <Sparkles size={14} style={{ color: '#F59E0B' }} />}
                                    {aiModuleLoading.writing ? 'Generating Essay Prompt...' : '✨ AI Generate Writing Task 2 Essay'}
                                  </button>
                                </div>

                                {aiModuleMsg.writing && (
                                  <div style={{ fontSize: '0.8rem', color: '#F59E0B', fontWeight: 700, marginBottom: '10px' }}>
                                    {aiModuleMsg.writing}
                                  </div>
                                )}

                                <div style={{ marginBottom: '16px' }}>
                                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px', color: 'var(--text-muted)' }}>Writing Essay Topic / Instruction Prompt for AI</label>
                                  <input 
                                    type="text" placeholder="e.g. Technology in education, environmental protection vs economic growth..."
                                    value={aiModulePromptInput.writing || ''} onChange={e => setAiModulePromptInput({ ...aiModulePromptInput, writing: e.target.value })}
                                    style={{ width: '100%', padding: '8px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)', fontSize: '0.82rem' }}
                                  />
                                </div>

                                {renderModuleQuestionsBlock('writing')}
                              </div>

                              {/* MODULE 4: SPEAKING CARD */}
                              <div style={{ background: 'rgba(168,85,247,0.03)', border: '1px solid rgba(168,85,247,0.25)', padding: '20px', borderRadius: 'var(--radius-lg)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
                                  <h5 style={{ margin: 0, fontWeight: 800, fontSize: '0.98rem', color: '#c084fc', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    🗣️ 4. Speaking Module Designer (1 Cue Card Task Prompt)
                                  </h5>
                                  <button
                                    type="button"
                                    disabled={aiModuleLoading.speaking}
                                    onClick={() => handleGenerateModuleAiQuestions('speaking')}
                                    className="btn btn-primary"
                                    style={{ padding: '7px 16px', fontSize: '0.8rem', fontWeight: 800, background: 'linear-gradient(135deg, rgba(168,85,247,0.25) 0%, rgba(147,51,234,0.4) 100%)', border: '1px solid #c084fc', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                                  >
                                    {aiModuleLoading.speaking ? <Loader2 size={14} className="spin" /> : <Sparkles size={14} style={{ color: '#c084fc' }} />}
                                    {aiModuleLoading.speaking ? 'Generating Cue Card...' : '✨ AI Generate Speaking Cue Card'}
                                  </button>
                                </div>

                                {aiModuleMsg.speaking && (
                                  <div style={{ fontSize: '0.8rem', color: '#c084fc', fontWeight: 700, marginBottom: '10px' }}>
                                    {aiModuleMsg.speaking}
                                  </div>
                                )}

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
                                  <div>
                                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px', color: 'var(--text-muted)' }}>Speaking Topic Prompt for AI</label>
                                    <input 
                                      type="text" placeholder="e.g. Describe a memorable journey, an influential teacher, a major life decision..."
                                      value={aiModulePromptInput.speaking || ''} onChange={e => setAiModulePromptInput({ ...aiModulePromptInput, speaking: e.target.value })}
                                      style={{ width: '100%', padding: '8px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)', fontSize: '0.82rem' }}
                                    />
                                  </div>

                                  <div>
                                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px', color: 'var(--text-muted)' }}>Speaking Section Cue Card Instructions (Editable)</label>
                                    <textarea 
                                      rows="3" placeholder="Enter IELTS Speaking Part 2 Cue Card topic instructions..."
                                      value={testModuleForm.speakingPrompt || ''} onChange={e => setTestModuleForm({ ...testModuleForm, speakingPrompt: e.target.value })}
                                      style={{ width: '100%', padding: '8px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)', fontSize: '0.82rem' }}
                                    ></textarea>
                                  </div>
                                </div>

                                {renderModuleQuestionsBlock('speaking')}
                              </div>

                            </div>
                            </>
                            ) : (
                              <div style={{ border: '1.5px solid rgba(245,158,11,0.3)', padding: '22px', borderRadius: 'var(--radius-lg)', background: 'rgba(245,158,11,0.04)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', gap: '12px', flexWrap: 'wrap' }}>
                                  <div>
                                    <h5 style={{ margin: 0, color: '#F59E0B', fontSize: '1.05rem', fontWeight: 800 }}>Admission Assessment Question Bank</h5>
                                    <p style={{ margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '.82rem' }}>Add multiple-choice questions (MCQs) and AI-evaluated Essay / Writing prompts.</p>
                                  </div>
                                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                    <button 
                                      type="button" 
                                      className="btn btn-secondary" 
                                      onClick={() => setTestModuleForm(prev => ({ 
                                        ...prev, 
                                        testQuestions: [...(prev.testQuestions || []), { section: 'general', questionType: 'mcq', question: '', options: ['', '', '', ''], correctIndex: 0, explanation: '', maxMarks: 1 }] 
                                      }))} 
                                      style={{ padding: '7px 14px', fontSize: '.8rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                                    >
                                      <Plus size={14} /> Add MCQ
                                    </button>
                                    <button 
                                      type="button" 
                                      className="btn btn-primary" 
                                      onClick={() => setTestModuleForm(prev => ({ 
                                        ...prev, 
                                        testQuestions: [...(prev.testQuestions || []), { 
                                          section: 'writing', 
                                          questionType: 'writing', 
                                          question: "University Admission Analytical Writing Prompt: 'Explain why you wish to pursue your chosen academic degree and how your leadership skills will contribute to campus life.' (Write at least 80 words)", 
                                          explanation: 'Evaluated by AI on clarity of purpose, vocabulary, structure, and persuasive impact.', 
                                          maxMarks: 10 
                                        }] 
                                      }))} 
                                      style={{ padding: '7px 14px', fontSize: '.8rem', background: '#F59E0B', borderColor: '#F59E0B', color: '#070A13', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                                    >
                                      <Plus size={14} /> ✍️ Add Essay / Writing Question
                                    </button>
                                  </div>
                                </div>

                                {(testModuleForm.testQuestions || []).length === 0 && (
                                  <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', textAlign: 'center', padding: '16px' }}>No questions added yet. Click "Add MCQ" or "Add Essay / Writing Question" above.</p>
                                )}

                                {(testModuleForm.testQuestions || []).map((question, index) => {
                                  const isEssay = question.questionType === 'writing' || question.section === 'writing';

                                  if (isEssay) {
                                    return (
                                      <div key={index} style={{ padding: '16px', marginTop: '12px', border: '1.5px solid rgba(245,158,11,0.4)', borderRadius: 'var(--radius-md)', background: 'rgba(7,10,19,0.7)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                                          <span style={{ fontSize: '0.78rem', background: 'rgba(245,158,11,0.2)', color: '#F59E0B', padding: '3px 10px', borderRadius: 'var(--radius-full)', fontWeight: 800, border: '1px solid rgba(245,158,11,0.5)' }}>
                                            ✍️ Q{index + 1}: Essay / Analytical Writing Task (AI Evaluated)
                                          </span>
                                          <button 
                                            type="button" 
                                            onClick={() => setTestModuleForm({ ...testModuleForm, testQuestions: testModuleForm.testQuestions.filter((_, qIdx) => qIdx !== index) })} 
                                            style={{ color: '#EF4444', background: 'none', border: 0, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700 }}
                                          >
                                            Remove
                                          </button>
                                        </div>

                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                          <div>
                                            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px', color: 'var(--text-muted)' }}>Essay / Writing Topic Prompt *</label>
                                            <textarea
                                              rows="3"
                                              value={question.question || ''}
                                              placeholder="Enter the essay prompt or analytical question for students..."
                                              onChange={e => {
                                                const questions = [...testModuleForm.testQuestions];
                                                questions[index] = { ...questions[index], question: e.target.value };
                                                setTestModuleForm({ ...testModuleForm, testQuestions: questions });
                                              }}
                                              style={{ width: '100%', padding: '8px 12px', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem' }}
                                            />
                                          </div>

                                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px', gap: '12px' }}>
                                            <div>
                                              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px', color: 'var(--text-muted)' }}>AI Evaluation Rubric / Criteria</label>
                                              <input
                                                type="text"
                                                value={question.explanation || ''}
                                                placeholder="e.g. Evaluated on structure, arguments, vocabulary..."
                                                onChange={e => {
                                                  const questions = [...testModuleForm.testQuestions];
                                                  questions[index] = { ...questions[index], explanation: e.target.value };
                                                  setTestModuleForm({ ...testModuleForm, testQuestions: questions });
                                                }}
                                                style={{ width: '100%', padding: '7px 10px', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', fontSize: '0.82rem' }}
                                              />
                                            </div>

                                            <div>
                                              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px', color: 'var(--text-muted)' }}>Max Marks</label>
                                              <input
                                                type="number"
                                                min="1"
                                                value={question.maxMarks || 10}
                                                onChange={e => {
                                                  const questions = [...testModuleForm.testQuestions];
                                                  questions[index] = { ...questions[index], maxMarks: Number(e.target.value) || 10 };
                                                  setTestModuleForm({ ...testModuleForm, testQuestions: questions });
                                                }}
                                                style={{ width: '100%', padding: '7px 10px', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', fontSize: '0.82rem', fontWeight: 700 }}
                                              />
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  }

                                  return (
                                    <div key={index} style={{ padding: '16px', marginTop: '12px', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', background: 'rgba(7,10,19,0.7)' }}>
                                      <div style={{ display: 'flex', gap: '8px', marginBottom: '8px', alignItems: 'center' }}>
                                        <strong style={{ color: '#F59E0B' }}>Q{index + 1} (MCQ)</strong>
                                        <input 
                                          value={question.question || ''} 
                                          placeholder="Question prompt" 
                                          onChange={e => { const questions = [...testModuleForm.testQuestions]; questions[index] = { ...questions[index], question: e.target.value }; setTestModuleForm({ ...testModuleForm, testQuestions: questions }); }} 
                                          style={{ flex: 1, padding: '7px 10px', background: 'rgba(7,10,19,.8)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }} 
                                        />
                                        <button 
                                          type="button" 
                                          onClick={() => setTestModuleForm({ ...testModuleForm, testQuestions: testModuleForm.testQuestions.filter((_, questionIndex) => questionIndex !== index) })} 
                                          style={{ color: '#EF4444', background: 'none', border: 0, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700 }}
                                        >
                                          Remove
                                        </button>
                                      </div>
                                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                                        {(question.options || ['', '', '', '']).map((option, optionIndex) => (
                                          <input 
                                            key={optionIndex} 
                                            value={option} 
                                            placeholder={`Option ${optionIndex + 1}`} 
                                            onChange={e => { 
                                              const questions = [...testModuleForm.testQuestions]; 
                                              const options = [...(questions[index].options || ['', '', '', ''])]; 
                                              options[optionIndex] = e.target.value; 
                                              questions[index] = { ...questions[index], options }; 
                                              setTestModuleForm({ ...testModuleForm, testQuestions: questions }); 
                                            }} 
                                            style={{ padding: '7px 10px', background: 'rgba(7,10,19,.8)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }} 
                                          />
                                        ))}
                                      </div>
                                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '9px' }}>
                                        <label style={{ fontSize: '.78rem', color: 'var(--text-muted)' }}>
                                          Correct option:
                                          <select 
                                            value={question.correctIndex || 0} 
                                            onChange={e => { 
                                              const questions = [...testModuleForm.testQuestions]; 
                                              questions[index] = { ...questions[index], correctIndex: Number(e.target.value) }; 
                                              setTestModuleForm({ ...testModuleForm, testQuestions: questions }); 
                                            }} 
                                            style={{ marginLeft: '8px', padding: '4px 8px', background: 'rgba(7,10,19,.8)', color: 'var(--text-main)', borderRadius: 'var(--radius-sm)' }}
                                          >
                                            {(question.options || []).map((_, optionIndex) => <option key={optionIndex} value={optionIndex}>Option {optionIndex + 1}</option>)}
                                          </select>
                                        </label>

                                        <label style={{ fontSize: '.78rem', color: 'var(--text-muted)' }}>
                                          Marks:
                                          <input
                                            type="number"
                                            min="1"
                                            value={question.maxMarks || 1}
                                            onChange={e => {
                                              const questions = [...testModuleForm.testQuestions];
                                              questions[index] = { ...questions[index], maxMarks: Number(e.target.value) || 1 };
                                              setTestModuleForm({ ...testModuleForm, testQuestions: questions });
                                            }}
                                            style={{ width: '60px', marginLeft: '6px', padding: '4px 6px', background: 'rgba(7,10,19,.8)', color: 'var(--text-main)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}
                                          />
                                        </label>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '20px' }}>
                              <button type="button" onClick={() => setIsTestModalOpen(false)} className="btn btn-secondary" style={{ padding: '10px 20px' }}>
                                Cancel
                              </button>
                              <button type="submit" className="btn btn-cta" style={{ padding: '10px 24px', fontWeight: 700 }}>
                                {editingTestId ? 'Update Free Test' : 'Publish Free Test Module'}
                              </button>
                            </div>
                          </form>
                        </div>
                      </div>
                    )}

                    {/* AI Question Designer Assistant Modal */}
                    {isAiPromptModalOpen && (
                      <div style={{
                        position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
                        background: 'rgba(5, 7, 14, 0.92)', backdropFilter: 'blur(12px)',
                        zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
                      }}>
                        <div className="glass-panel" style={{ width: '100%', maxWidth: '620px', padding: '32px', borderRadius: 'var(--radius-xl)', border: '1px solid var(--secondary-color)', boxShadow: '0 0 40px rgba(34, 197, 94, 0.25)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                            <h3 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-main)' }}>
                              <Sparkles style={{ color: 'var(--secondary-color)' }} /> ✨ AI Question Designer
                            </h3>
                            <button onClick={() => setIsAiPromptModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                              <X size={22} />
                            </button>
                          </div>

                          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '16px', lineHeight: 1.5 }}>
                            Provide detailed prompt instructions for the AI. The AI will automatically generate structured questions (MCQs, True/False, Fill-in-the-blanks, and Broad Essay Tasks) tailored for your test.
                          </p>

                          {aiMsg && (
                            <div style={{ marginBottom: '16px', padding: '12px', borderRadius: 'var(--radius-sm)', background: 'rgba(34,197,94,0.12)', border: '1px solid var(--secondary-color)', color: 'var(--secondary-color)', fontSize: '0.88rem', fontWeight: 600 }}>
                              {aiMsg}
                            </div>
                          )}

                          <form onSubmit={handleGenerateAiQuestions} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <div>
                              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px' }}>Admin Prompt Instructions *</label>
                              <textarea 
                                required rows="4"
                                placeholder="e.g. Create a diagnostic test for IELTS with proper formatting: 2 MCQs, 1 True/False/Not Given, 1 Fill in the blank, and 1 IELTS Task 2 Writing Prompt with model outline."
                                value={aiPromptInput}
                                onChange={e => setAiPromptInput(e.target.value)}
                                style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', fontSize: '0.9rem', lineHeight: 1.5 }}
                              ></textarea>
                            </div>

                            <div>
                              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px' }}>Number of Questions to Generate *</label>
                              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                <input 
                                  type="number"
                                  min="1"
                                  max="100"
                                  required
                                  value={aiNumQuestions}
                                  onChange={e => setAiNumQuestions(Math.max(1, parseInt(e.target.value) || 1))}
                                  style={{
                                    width: '120px',
                                    padding: '10px 14px',
                                    borderRadius: 'var(--radius-md)',
                                    border: '1.5px solid var(--secondary-color)',
                                    background: 'rgba(7,10,19,0.95)',
                                    color: '#FFFFFF',
                                    fontWeight: 800,
                                    fontSize: '1.05rem',
                                    outline: 'none'
                                  }}
                                />
                                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                                  Enter any custom question count (e.g. 5, 10, 15, 25, 50+). Specify your requested breakdown (MCQs, Fill-in-blanks, True/False, Broad prompts) in the prompt above.
                                </span>
                              </div>
                            </div>

                            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '8px' }}>
                              <button type="button" onClick={() => setIsAiPromptModalOpen(false)} className="btn btn-secondary" style={{ padding: '10px 20px' }}>
                                Cancel
                              </button>
                              <button type="submit" disabled={aiLoading} className="btn btn-primary" style={{ padding: '10px 24px', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                                {aiLoading ? <Loader2 size={16} className="spin" /> : <Sparkles size={16} />}
                                {aiLoading ? 'AI Generating Questions...' : '✨ Generate Questions'}
                              </button>
                            </div>
                          </form>
                        </div>
                      </div>
                    )}


                    {/* Free Test Cards List */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
                      {freeTestModules.map(t => (
                        <div key={t._id} className="glass-panel" style={{ padding: '24px', borderRadius: 'var(--radius-xl)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                              <span style={{ fontSize: '0.75rem', background: 'rgba(34,197,94,0.15)', color: 'var(--secondary-color)', padding: '2px 10px', borderRadius: 'var(--radius-full)', fontWeight: 800 }}>
                                FREE EVALUATION TEST
                              </span>
                              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--cta-color)' }}>
                                Timer: {t.timeLimitMinutes || 15} Mins
                              </span>
                            </div>

                            <button type="button" onClick={() => handleToggleFreeTest(t)} className="btn btn-secondary" style={{ width: '100%', padding: '7px', marginBottom: '12px', fontSize: '0.78rem', color: t.isActive === false ? '#EF4444' : 'var(--secondary-color)' }}>
                              <Power size={14} /> {t.isActive === false ? 'Inactive on public page' : 'Active on public page'}
                            </button>

                            <h4 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '8px' }}>{t.title}</h4>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px', lineHeight: 1.5 }}>
                              {t.description}
                            </p>

                            <div style={{ fontSize: '0.78rem', color: 'var(--text-light)', marginBottom: '12px' }}>
                              Contains <strong>{(t.questions && t.questions.length > 0) ? t.questions.length : 0} Questions</strong>
                            </div>
                          </div>

                          <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                            <button 
                              onClick={() => {
                                const initialQuestions = (t.questions && t.questions.length > 0)
                                  ? t.questions
                                  : defaultIeltsQuestions.map(question => ({ ...question, section: t.kind === 'admission' ? 'general' : question.section, questionType: t.kind === 'admission' ? 'mcq' : question.questionType, maxMarks: t.kind === 'admission' ? 1 : question.maxMarks }));

                                setEditingTestId(t._id);
                                setTestModuleForm({
                                  kind: t.kind,
                                  title: t.title,
                                  description: t.description,
                                  cooldownDays: t.cooldownDays !== undefined ? t.cooldownDays : 10,
                                  timeLimitMinutes: t.timeLimitMinutes || 15,
                                  passThresholdPercent: t.passThresholdPercent || 50,
                                  syllabusInput: (t.syllabus || []).join('\n'),
                                  featuresInput: (t.features || []).join('\n'),
                                  listeningAudioUrl: t.listeningAudioUrl || '',
                                  readingPassage: t.readingPassage || '',
                                  speakingPrompt: t.speakingPrompt || '',
                                  testQuestions: JSON.parse(JSON.stringify(initialQuestions))
                                });
                                setTestModuleMsg(`Editing Evaluation Test: ${t.title}`);
                                setIsTestModalOpen(true);
                              }} 
                              className="btn btn-secondary" style={{ flex: 1, padding: '8px', fontSize: '0.82rem' }}
                            >
                              <Edit size={14} /> Edit Test Info & Questions
                            </button>
                            <button 
                              onClick={() => handleDeleteFreeTest(t.kind)} 
                              style={{ padding: '8px 12px', background: 'rgba(239, 68, 68, 0.1)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}
                              title="Delete Test Module"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ====================================================
                    SEGMENT 2: PAID COURSES CATALOG MANAGER
                   ==================================================== */}
                {courseSegment === 'paid-courses' && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '16px' }}>
                      <div>
                        <h3 style={{ fontSize: '1.3rem', fontWeight: 900, margin: 0 }}>Paid Courses & Admission Programs Catalog</h3>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>Publish and manage fee-based preparation courses, pricing, and curriculum.</p>
                      </div>

                      {hasPermission('manage_courses') && (
                        <button 
                          onClick={() => {
                            setEditingCourseId(null);
                            setCourseForm({ title: '', description: '', price: '', duration: '', lecturesCount: '', syllabus: '', features: '', image: '' });
                            setCourseMsg('');
                            setIsCourseModalOpen(true);
                          }} 
                          className="btn btn-primary"
                          style={{ padding: '10px 18px', fontWeight: 700, fontSize: '0.88rem' }}
                        >
                          <Plus size={16} /> Publish New Paid Course
                        </button>
                      )}
                    </div>

                    {/* Paid Course Creation / Editing Pop-up Window Modal */}
                    {isCourseModalOpen && (
                      <div style={{
                        position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
                        background: 'rgba(5, 7, 14, 0.88)', backdropFilter: 'blur(10px)',
                        zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
                      }}>
                        <div className="glass-panel" style={{ width: '100%', maxWidth: '840px', maxHeight: '90vh', overflowY: 'auto', padding: '32px', borderRadius: 'var(--radius-xl)', position: 'relative' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                            <h4 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <BookOpen style={{ color: 'var(--secondary-color)' }} /> {editingCourseId ? 'Edit Course Program Details' : 'Create & Publish New Paid Course'}
                            </h4>
                            <button onClick={() => setIsCourseModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-light)', cursor: 'pointer', position: 'absolute', top: '20px', right: '20px' }}>
                              <X size={24} />
                            </button>
                          </div>

                          {courseMsg && <p style={{ color: 'var(--secondary-color)', fontSize: '0.9rem', marginBottom: '16px', padding: '12px', background: 'rgba(34, 197, 94, 0.1)', border: '1px solid var(--secondary-color)', borderRadius: 'var(--radius-sm)' }}>{courseMsg}</p>}

                          <form onSubmit={handleCourseSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
                            <div>
                              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Course Title *</label>
                              <input 
                                type="text" required placeholder="e.g. IELTS Regular Program"
                                value={courseForm.title} onChange={e => setCourseForm({ ...courseForm, title: e.target.value })}
                                style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                              />
                            </div>

                            <div>
                              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Regular Price (BDT) *</label>
                              <input 
                                type="number" required placeholder="e.g. 8490"
                                value={courseForm.price} onChange={e => setCourseForm({ ...courseForm, price: e.target.value })}
                                style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                              />
                            </div>

                            <div>
                              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px', color: 'var(--secondary-color)' }}>Discount %</label>
                              <input 
                                type="number" min="0" max="100" placeholder="e.g. 15"
                                value={courseForm.discountPercent} onChange={e => setCourseForm({ ...courseForm, discountPercent: e.target.value })}
                                style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--secondary-color)', background: 'rgba(34, 197, 94, 0.05)', color: 'var(--text-main)', fontWeight: 600 }}
                              />
                            </div>

                            {Number(courseForm.discountPercent) > 0 && Number(courseForm.price) > 0 && (
                              <div style={{ gridColumn: '1 / -1', padding: '10px 14px', background: 'rgba(34, 197, 94, 0.08)', border: '1px solid rgba(34, 197, 94, 0.3)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}>Discount Pricing Preview:</span>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                  <span style={{ textDecoration: 'line-through', color: 'var(--text-muted)', fontSize: '0.82rem' }}>{Number(courseForm.price).toLocaleString()} BDT</span>
                                  <span style={{ background: '#EF4444', color: '#FFF', fontSize: '0.72rem', fontWeight: 800, padding: '2px 8px', borderRadius: 'var(--radius-full)' }}>-{courseForm.discountPercent}% OFF</span>
                                  <strong style={{ color: 'var(--secondary-color)', fontSize: '1rem' }}>
                                    {Math.round(Number(courseForm.price) * (1 - Number(courseForm.discountPercent) / 100)).toLocaleString()} BDT
                                  </strong>
                                </div>
                              </div>
                            )}

                            <div>
                              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Duration</label>
                              <input 
                                type="text" placeholder="e.g. 3 Months"
                                value={courseForm.duration} onChange={e => setCourseForm({ ...courseForm, duration: e.target.value })}
                                style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                              />
                            </div>

                            <div>
                              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Lectures Count</label>
                              <input 
                                type="number" placeholder="e.g. 36"
                                value={courseForm.lecturesCount} onChange={e => setCourseForm({ ...courseForm, lecturesCount: e.target.value })}
                                style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                              />
                            </div>

                            <div>
                              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Mock Tests Count (Optional)</label>
                              <input 
                                type="number" placeholder="e.g. 5" min="0"
                                value={courseForm.mockTestsCount || ''} onChange={e => setCourseForm({ ...courseForm, mockTestsCount: e.target.value })}
                                style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                              />
                            </div>

                            <div>
                              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Materials / Worksheets (Optional)</label>
                              <input 
                                type="number" placeholder="e.g. 12" min="0"
                                value={courseForm.materialsCount || ''} onChange={e => setCourseForm({ ...courseForm, materialsCount: e.target.value })}
                                style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                              />
                            </div>

                             <div>
                              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, marginBottom: '4px', color: 'var(--secondary-color)' }}>
                                ⏱️ Teacher Attendance Threshold (Minutes) *
                              </label>
                              <input 
                                type="number" 
                                min="1" 
                                required
                                placeholder="e.g. 90 or 130"
                                value={courseForm.teacherAttendanceThresholdMinutes !== undefined ? courseForm.teacherAttendanceThresholdMinutes : 90} 
                                onChange={e => setCourseForm({ ...courseForm, teacherAttendanceThresholdMinutes: e.target.value })}
                                style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--secondary-color)', background: 'rgba(7,10,19,0.95)', color: '#FFFFFF', fontWeight: 800 }}
                              />
                            </div>

                            <div>
                              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Course Segment / Category *</label>
                              <select 
                                value={courseForm.segment || 'Academics'} 
                                onChange={e => setCourseForm({ ...courseForm, segment: e.target.value })}
                                style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)', outline: 'none' }}
                              >
                                <option value="Academics">Academics</option>
                                <option value="Private University Admission">Private University Admission</option>
                                <option value="Language Training">Language Training</option>
                              </select>
                            </div>

                            <div style={{ gridColumn: '1 / -1' }}>
                              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Course Banner / Image Upload (Max 1 MB)</label>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                {courseForm.image && (
                                  <img src={getImageUrl(courseForm.image)} alt="Preview" style={{ width: '80px', height: '50px', borderRadius: 'var(--radius-sm)', objectFit: 'cover' }} />
                                )}
                                <input 
                                  type="file" accept="image/*" onChange={handleCourseImageUpload}
                                  style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}
                                />
                              </div>
                            </div>

                            <div style={{ gridColumn: '1 / -1' }}>
                              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Short Description *</label>
                              <textarea 
                                required rows="2" placeholder="Course card short summary..."
                                value={courseForm.description} onChange={e => setCourseForm({ ...courseForm, description: e.target.value })}
                                style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                              ></textarea>
                            </div>

                            <div style={{ gridColumn: '1 / -1' }}>
                              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Course Overview (Detailed section on Course Details Page)</label>
                              <textarea 
                                rows="3" placeholder="Enter detailed course overview text (paragraphs)..."
                                value={courseForm.overview} onChange={e => setCourseForm({ ...courseForm, overview: e.target.value })}
                                style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', fontSize: '0.85rem' }}
                              ></textarea>
                            </div>

                            <div style={{ gridColumn: '1 / -1', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
                              <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>What You Will Learn (1 item per line)</label>
                                <textarea 
                                  rows="3" placeholder="Grammar & Vocabulary Crash Course&#10;10 Full-Length Mock Exams&#10;Speed Math Shortcuts"
                                  value={courseForm.syllabus} onChange={e => setCourseForm({ ...courseForm, syllabus: e.target.value })}
                                  style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', fontSize: '0.85rem' }}
                                ></textarea>
                              </div>

                              <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Who Should Join (1 item per line)</label>
                                <textarea 
                                  rows="3" placeholder="HSC / A-Level candidates looking for university admission&#10;Students needing math foundation brush-up"
                                  value={courseForm.whoShouldJoin} onChange={e => setCourseForm({ ...courseForm, whoShouldJoin: e.target.value })}
                                  style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', fontSize: '0.85rem' }}
                                ></textarea>
                              </div>

                              <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Right-Side Tile Key Features (Key: Value per line)</label>
                                <textarea 
                                  rows="3" placeholder="Duration: 1 Month (4 Classes/Week)&#10;Classes: 16 Live Classes&#10;Mocks: 10 full-length mock exams&#10;Support: Telegram/WhatsApp support"
                                  value={courseForm.features} onChange={e => setCourseForm({ ...courseForm, features: e.target.value })}
                                  style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', fontSize: '0.85rem' }}
                                ></textarea>
                              </div>
                            </div>

                            <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '16px' }}>
                              <button type="button" onClick={() => setIsCourseModalOpen(false)} className="btn btn-secondary" style={{ padding: '10px 20px' }}>
                                Cancel
                              </button>
                              <button type="submit" className="btn btn-cta" style={{ padding: '10px 24px', fontWeight: 700 }}>
                                {editingCourseId ? 'Update Program' : 'Save & Publish Paid Course'}
                              </button>
                            </div>
                          </form>
                        </div>
                      </div>
                    )}

                    {/* Paid Course Cards Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
                      {paidCoursesCatalog.map(c => (
                        <div key={c._id} className="glass-panel" style={{ padding: '24px', borderRadius: 'var(--radius-xl)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                          <div>
                            <div style={{ height: '160px', borderRadius: 'var(--radius-md)', overflow: 'hidden', marginBottom: '16px', background: 'rgba(255,255,255,0.02)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                              {c.image ? (
                                <img src={getImageUrl(c.image)} alt={c.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                              ) : (
                                <BookOpen size={48} style={{ color: 'var(--secondary-color)' }} />
                              )}

                              {c.discountPercent > 0 && (
                                <span style={{
                                  position: 'absolute', top: '12px', right: '12px',
                                  background: 'linear-gradient(135deg, #EF4444 0%, #B91C1C 100%)',
                                  color: '#FFFFFF', fontSize: '0.75rem', fontWeight: 900,
                                  padding: '5px 12px', borderRadius: 'var(--radius-full)',
                                  boxShadow: '0 4px 14px rgba(239, 68, 68, 0.5), 0 0 8px rgba(239, 68, 68, 0.3)',
                                  border: '1px solid rgba(255, 255, 255, 0.2)',
                                  letterSpacing: '0.5px', zIndex: 3, display: 'inline-flex', alignItems: 'center', gap: '4px'
                                }}>
                                  🔥 {c.discountPercent}% OFF
                                </span>
                              )}
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '6px' }}>
                              <span style={{ fontSize: '0.72rem', background: 'rgba(34,197,94,0.15)', color: 'var(--secondary-color)', padding: '2px 8px', borderRadius: 'var(--radius-full)', fontWeight: 800 }}>
                                {c.segment || (c.title?.toLowerCase().includes('university') ? 'Private University Admission' : 'Academics')}
                              </span>

                              <div>
                                {c.discountPercent > 0 ? (
                                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                                    <span style={{ fontSize: '1.2rem', fontWeight: 900, color: '#22C55E', textShadow: '0 0 10px rgba(34, 197, 94, 0.35)' }}>
                                      {Math.round(c.price * (1 - c.discountPercent / 100)).toLocaleString()} BDT
                                    </span>
                                    <span style={{ textDecoration: 'line-through', color: 'var(--text-muted)', fontSize: '0.78rem', opacity: 0.75 }}>
                                      {c.price.toLocaleString()} BDT
                                    </span>
                                  </div>
                                ) : (
                                  <span style={{ fontSize: '1.15rem', fontWeight: 900, color: 'var(--secondary-color)' }}>
                                    {c.price ? `${c.price.toLocaleString()} BDT` : 'FREE'}
                                  </span>
                                )}
                              </div>
                            </div>

                            <h4 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '6px' }}>{c.title}</h4>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '10px', fontWeight: 600 }}>
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(255,255,255,0.04)', padding: '2px 8px', borderRadius: '4px' }}>⏱ {c.duration || 'N/A'}</span>
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(255,255,255,0.04)', padding: '2px 8px', borderRadius: '4px' }}>📚 {c.lecturesCount || 0} Classes</span>
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(168, 85, 247, 0.12)', color: '#C084FC', padding: '2px 8px', borderRadius: '4px', fontWeight: 700 }}>
                                ⏱️ Teacher Threshold: {c.teacherAttendanceThresholdMinutes || 90} Mins
                              </span>
                              {Boolean(c.mockTestsCount && Number(c.mockTestsCount) > 0) && (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(59, 130, 246, 0.12)', color: '#3B82F6', padding: '2px 8px', borderRadius: '4px' }}>📝 {c.mockTestsCount} Mock Tests</span>
                              )}
                              {Boolean(c.materialsCount && Number(c.materialsCount) > 0) && (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(34, 197, 94, 0.12)', color: '#22C55E', padding: '2px 8px', borderRadius: '4px' }}>📁 {c.materialsCount} Materials</span>
                              )}
                            </div>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px', lineHeight: 1.5 }}>
                              {c.description}
                            </p>
                          </div>

                          <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                            <button 
                              onClick={() => {
                                setEditingCourseId(c._id);
                                setCourseForm({
                                  title: c.title,
                                  description: c.description,
                                  price: c.price,
                                  discountPercent: c.discountPercent || 0,
                                  duration: c.duration,
                                  lecturesCount: c.lecturesCount,
                                  mockTestsCount: c.mockTestsCount || '',
                                  materialsCount: c.materialsCount || '',
                                  teacherAttendanceThresholdMinutes: c.teacherAttendanceThresholdMinutes || 90,
                                  syllabus: Array.isArray(c.syllabus) ? c.syllabus.join('\n') : c.syllabus || '',
                                  whoShouldJoin: Array.isArray(c.whoShouldJoin) ? c.whoShouldJoin.join('\n') : c.whoShouldJoin || '',
                                  overview: c.overview || '',
                                  features: Array.isArray(c.features) ? c.features.join('\n') : c.features || '',
                                  image: c.image || '',
                                  segment: c.segment || (c.title?.toLowerCase().includes('university') ? 'Private University Admission' : 'Academics')
                                });
                                setCourseMsg(`Editing: ${c.title}`);
                                setIsCourseModalOpen(true);
                              }} 
                              className="btn btn-secondary" style={{ flex: 1, padding: '8px', fontSize: '0.82rem' }}
                            >
                              <Edit size={14} /> Edit Program
                            </button>
                            <button 
                              onClick={() => handleDeleteCourse(c._id)} 
                              style={{ padding: '8px 12px', background: 'rgba(239, 68, 68, 0.1)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}
                              title="Delete Program"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            )}

            {/* ==========================================
                4B. STUDENT ENROLLED COURSES TAB
               ========================================== */}
            {activeTab === 'courses' && user?.role === 'student' && (() => {
              const enrolledCourseIds = (user.enrolledCourses || []).map(c => String(c._id || c));
              const myEnrolledCourses = (coursesList || []).filter(c => enrolledCourseIds.includes(String(c._id)));

              return (
                <div>
                  <div style={{ marginBottom: '24px' }}>
                    <h3 style={{ fontSize: '1.4rem', fontWeight: 900, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <BookOpen style={{ color: 'var(--secondary-color)' }} /> Enrolled Courses
                    </h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', margin: '4px 0 0 0' }}>
                      Academic programs and course modules you are currently enrolled in.
                    </p>
                  </div>

                  {myEnrolledCourses.length === 0 ? (
                    <div className="glass-panel" style={{ padding: '48px', textAlign: 'center', borderRadius: 'var(--radius-xl)' }}>
                      <BookOpen size={40} style={{ color: 'var(--text-muted)', marginBottom: '12px' }} />
                      <h4 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '0 0 6px 0' }}>No Enrolled Courses Found</h4>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', margin: 0 }}>
                        You are not currently enrolled in any courses. Check back after account approval or course enrollment.
                      </p>
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
                      {myEnrolledCourses.map(course => (
                        <div 
                          key={course._id} 
                          className="glass-panel" 
                          style={{ 
                            padding: '24px', 
                            borderRadius: 'var(--radius-xl)', 
                            display: 'flex', 
                            flexDirection: 'column', 
                            justifyContent: 'space-between',
                            border: '1px solid var(--border-color)',
                            position: 'relative',
                            overflow: 'hidden'
                          }}
                        >
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                              <span style={{ 
                                fontSize: '0.75rem', 
                                fontWeight: 800, 
                                padding: '3px 10px', 
                                borderRadius: 'var(--radius-full)', 
                                background: 'rgba(34, 197, 94, 0.15)', 
                                color: 'var(--secondary-color)',
                                border: '1px solid rgba(34, 197, 94, 0.3)'
                              }}>
                                Enrolled & Active
                              </span>
                              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                                {course.duration || 'Full Duration'}
                              </span>
                            </div>

                            <h4 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>
                              {course.title}
                            </h4>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: '16px' }}>
                              {course.description}
                            </p>

                            {course.syllabus && (
                              <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.05)', marginBottom: '16px' }}>
                                <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                                  Syllabus Topics ({Array.isArray(course.syllabus) ? course.syllabus.length : 1})
                                </span>
                                <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.8rem', color: 'var(--text-main)' }}>
                                  {(Array.isArray(course.syllabus) ? course.syllabus.slice(0, 3) : [course.syllabus]).map((item, idx) => (
                                    <li key={idx} style={{ marginBottom: '2px' }}>{item}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>

                          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px', marginTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                              Lectures: <strong style={{ color: 'var(--text-main)' }}>{course.lecturesCount || 0} Sessions</strong>
                            </span>
                            <button 
                              onClick={() => setActiveTab('batches')} 
                              className="btn btn-secondary" 
                              style={{ padding: '6px 14px', fontSize: '0.8rem', fontWeight: 700 }}
                            >
                              View Batch Content →
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* ==========================================
                5. BATCHES MANAGEMENT TAB
               ========================================== */}
            {activeTab === 'batches' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Enrolled & Assigned Batches</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      Manage batch cohorts, assign student rosters, instructors, and class schedules.
                    </p>
                  </div>

                  {(user.role === 'admin' || user.role === 'coordinator') && hasPermission('manage_batches') && (
                    <button 
                      onClick={handleOpenCreateBatchModal}
                      className="btn btn-cta"
                      style={{ padding: '12px 22px', fontWeight: 800, fontSize: '0.92rem', display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <Plus size={18} /> Create New Batch
                    </button>
                  )}
                </div>

                {/* Search & Segment Filter Bar */}
                {(() => {
                  const getBatchCompleted = (b) => {
                    const held = b.completedLectures?.length || b.lastConductedLecture || 0;
                    const courseObj = (coursesList || []).find(c => String(c._id) === String(b.course?._id || b.course));
                    const total = courseObj?.lecturesCount || b.course?.lecturesCount || b.totalClasses || 24;
                    return b.classStatus === 'Completed' || held >= total;
                  };

                  const activeCount = batches.filter(b => !getBatchCompleted(b)).length;
                  const completedCount = batches.filter(b => getBatchCompleted(b)).length;

                  const filteredBatches = batches.filter(batch => {
                    const isDone = getBatchCompleted(batch);
                    if (batchSegmentFilter === 'active' && isDone) return false;
                    if (batchSegmentFilter === 'completed' && !isDone) return false;

                    if (batchSearchQuery.trim()) {
                      const q = batchSearchQuery.toLowerCase();
                      const nameMatch = (batch.name || '').toLowerCase().includes(q);
                      const courseMatch = (batch.course?.title || '').toLowerCase().includes(q);
                      const teacherMatch = (batch.teacher?.name || '').toLowerCase().includes(q);
                      if (!nameMatch && !courseMatch && !teacherMatch) return false;
                    }
                    return true;
                  });

                  // Group filtered batches by Course Program
                  const groupedByCourse = [];
                  const processedBatchIds = new Set();

                  (coursesList || []).forEach(course => {
                    const cBatches = filteredBatches.filter(b => {
                      const bCourseId = String(b.course?._id || b.course);
                      return bCourseId === String(course._id);
                    });

                    if (cBatches.length > 0) {
                      cBatches.forEach(b => processedBatchIds.add(String(b._id)));
                      groupedByCourse.push({
                        courseId: course._id,
                        title: course.title,
                        lecturesCount: course.lecturesCount || 24,
                        batches: cBatches
                      });
                    }
                  });

                  const remainingBatches = filteredBatches.filter(b => !processedBatchIds.has(String(b._id)));
                  if (remainingBatches.length > 0) {
                    const extraMap = {};
                    remainingBatches.forEach(b => {
                      const title = b.course?.title || 'Academic Cohort Program';
                      if (!extraMap[title]) extraMap[title] = [];
                      extraMap[title].push(b);
                    });
                    Object.keys(extraMap).forEach(t => {
                      groupedByCourse.push({
                        courseId: t,
                        title: t,
                        lecturesCount: 24,
                        batches: extraMap[t]
                      });
                    });
                  }

                  return (
                    <div>
                      {/* Controls Bar */}
                      <div className="glass-panel" style={{ padding: '16px 20px', borderRadius: 'var(--radius-xl)', marginBottom: '24px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', border: '1px solid var(--border-color)' }}>
                        
                        {/* Search Input */}
                        <div style={{ flex: '1 1 260px', position: 'relative' }}>
                          <Search size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                          <input
                            type="text"
                            placeholder="Search batches by name, course, or teacher..."
                            value={batchSearchQuery}
                            onChange={e => setBatchSearchQuery(e.target.value)}
                            style={{
                              width: '100%',
                              padding: '10px 14px 10px 40px',
                              borderRadius: 'var(--radius-md)',
                              border: '1px solid var(--border-color)',
                              background: 'rgba(7,10,19,0.95)',
                              color: 'var(--text-main)',
                              fontSize: '0.86rem',
                              fontWeight: 600
                            }}
                          />
                        </div>

                        {/* Segment Filter Buttons */}
                        <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}>
                          <div style={{ display: 'flex', gap: '6px', background: 'rgba(255,255,255,0.03)', padding: '4px', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(255,255,255,0.06)', minWidth: 'max-content' }}>
                            {[
                              { key: 'active', label: '🟢 Active', count: activeCount },
                              { key: 'completed', label: '✅ Completed', count: completedCount },
                              { key: 'all', label: '🌐 All', count: batches.length },
                            ].map(seg => {
                              const isSelected = batchSegmentFilter === seg.key;
                              return (
                                <button
                                  key={seg.key}
                                  onClick={() => setBatchSegmentFilter(seg.key)}
                                  style={{
                                    padding: '7px 12px',
                                    borderRadius: 'var(--radius-md)',
                                    fontSize: '0.81rem',
                                    fontWeight: 800,
                                    cursor: 'pointer',
                                    border: 'none',
                                    whiteSpace: 'nowrap',
                                    background: isSelected ? 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)' : 'transparent',
                                    color: isSelected ? '#FFFFFF' : 'var(--text-muted)',
                                    boxShadow: isSelected ? '0 2px 10px rgba(59,130,246,0.3)' : 'none',
                                    transition: 'all 0.15s ease',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px'
                                  }}
                                >
                                  {seg.label}
                                  <span style={{
                                    fontSize: '0.7rem',
                                    padding: '1px 6px',
                                    borderRadius: 'var(--radius-full)',
                                    background: isSelected ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.08)',
                                    color: isSelected ? '#FFFFFF' : 'var(--text-muted)'
                                  }}>
                                    {seg.count}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Course-Wise Batches List */}
                      {filteredBatches.length === 0 ? (
                        <div className="glass-panel" style={{ padding: '48px 24px', textAlign: 'center', color: 'var(--text-muted)', borderRadius: 'var(--radius-xl)' }}>
                          <Layers size={36} style={{ color: 'var(--secondary-color)', opacity: 0.5, marginBottom: '12px' }} />
                          <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>
                            {user.role === 'student' && batches.length === 0
                              ? 'No Assigned Batch Yet'
                              : user.role === 'teacher' && batches.length === 0
                              ? 'No batch assigned yet by the coordinator'
                              : `No ${batchSegmentFilter === 'active' ? 'active' : batchSegmentFilter === 'completed' ? 'completed' : ''} batches found`}
                          </div>
                          <div style={{ fontSize: '0.86rem', opacity: 0.8, maxWidth: '520px', margin: '0 auto', lineHeight: 1.5 }}>
                            {user.role === 'student' && batches.length === 0
                              ? 'Our administration will review your preferred class timings and assign you to an active batch shortly. If your preferred time slot doesn\'t match current batch schedules, our academic team will contact you directly before finalizing your batch assignment.'
                              : user.role === 'teacher' && batches.length === 0
                              ? 'Please contact your academic administrator or coordinator to be assigned to a course cohort.'
                              : batchSearchQuery
                              ? `No batches matching "${batchSearchQuery}". Try clearing your search.`
                              : 'Try switching segments above or create a new batch.'}
                          </div>
                        </div>
                      ) : (
                        groupedByCourse.map(group => (
                          <div key={group.courseId} className="glass-panel" style={{ padding: '24px 28px', borderRadius: 'var(--radius-xl)', marginBottom: '28px' }}>
                            {/* Course Header Banner */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', paddingBottom: '14px', borderBottom: '1px solid var(--border-color)', flexWrap: 'wrap', gap: '10px' }}>
                              <div>
                                <span style={{ fontSize: '0.72rem', background: 'rgba(59, 130, 246, 0.15)', color: '#3B82F6', padding: '3px 10px', borderRadius: 'var(--radius-full)', fontWeight: 800, letterSpacing: '0.5px' }}>
                                  COURSE PROGRAM
                                </span>
                                <h4 style={{ fontSize: '1.3rem', fontWeight: 900, margin: '6px 0 0 0', color: 'var(--text-main)' }}>
                                  {group.title}
                                </h4>
                              </div>
                              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                                {group.batches.length} {group.batches.length === 1 ? 'Batch' : 'Batches'} | Planned Lectures: {group.lecturesCount}
                              </div>
                            </div>

                            {/* Batches Grid for this Course */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
                              {group.batches.map(batch => {
                                const studentCount = (batch.students || []).map(Boolean).length;
                                const courseTitle = batch.course?.title || group.title;
                                const teacherName = (Array.isArray(batch.teachers) && batch.teachers.length > 0)
                                  ? batch.teachers.map(t => typeof t === 'object' ? t.name : t).filter(Boolean).join(', ')
                                  : (batch.teacher?.name || 'Unassigned Instructor');
                                const isDone = getBatchCompleted(batch);

                                return (
                                  <div
                                    key={batch._id}
                                    className="glass-panel"
                                    style={{
                                      padding: '24px',
                                      borderRadius: 'var(--radius-xl)',
                                      display: 'flex',
                                      flexDirection: 'column',
                                      justifyContent: 'space-between',
                                      height: '100%',
                                      background: isDone
                                        ? 'linear-gradient(145deg, rgba(234, 179, 8, 0.04) 0%, rgba(15, 23, 42, 0.75) 100%)'
                                        : batch.classStatus === 'Live'
                                        ? 'linear-gradient(145deg, rgba(239, 68, 68, 0.05) 0%, rgba(15, 23, 42, 0.75) 100%)'
                                        : 'linear-gradient(145deg, rgba(30, 41, 59, 0.4) 0%, rgba(15, 23, 42, 0.75) 100%)',
                                      border: isDone
                                        ? '1px solid rgba(234, 179, 8, 0.35)'
                                        : batch.classStatus === 'Live'
                                        ? '1px solid rgba(239, 68, 68, 0.4)'
                                        : '1px solid rgba(255, 255, 255, 0.08)',
                                      boxShadow: isDone
                                        ? '0 4px 20px rgba(234, 179, 8, 0.08)'
                                        : batch.classStatus === 'Live'
                                        ? '0 4px 20px rgba(239, 68, 68, 0.1)'
                                        : '0 4px 15px rgba(0, 0, 0, 0.2)',
                                      position: 'relative',
                                      overflow: 'hidden'
                                    }}
                                  >
                                    {/* Card Content */}
                                    <div>
                                      {/* Header Tags Row */}
                                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                                        <span
                                          title={courseTitle}
                                          style={{
                                            fontSize: '0.73rem',
                                            background: 'rgba(59, 130, 246, 0.15)',
                                            color: '#3B82F6',
                                            padding: '4px 12px',
                                            borderRadius: 'var(--radius-full)',
                                            fontWeight: 800,
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            maxWidth: '65%',
                                            border: '1px solid rgba(59, 130, 246, 0.3)',
                                            letterSpacing: '0.3px'
                                          }}
                                        >
                                          {courseTitle}
                                        </span>

                                        <span
                                          style={{
                                            fontSize: '0.73rem',
                                            background: 'rgba(255, 255, 255, 0.05)',
                                            color: 'var(--text-light)',
                                            padding: '4px 12px',
                                            borderRadius: 'var(--radius-full)',
                                            fontWeight: 700,
                                            whiteSpace: 'nowrap',
                                            flexShrink: 0,
                                            border: '1px solid rgba(255, 255, 255, 0.09)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '5px'
                                          }}
                                        >
                                          <Users size={12} style={{ color: '#3B82F6' }} /> {studentCount} {studentCount === 1 ? 'Student' : 'Students'}
                                        </span>
                                      </div>

                                      {/* Batch Name */}
                                      <h4 style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--text-main)', margin: '0 0 14px 0', lineHeight: 1.3 }}>
                                        {batch.name}
                                      </h4>

                                      {/* Structured Instructor & Schedule Box */}
                                      <div
                                        style={{
                                          background: 'rgba(255, 255, 255, 0.02)',
                                          border: '1px solid rgba(255, 255, 255, 0.05)',
                                          borderRadius: '14px',
                                          padding: '14px',
                                          marginBottom: '18px',
                                          display: 'flex',
                                          flexDirection: 'column',
                                          gap: '12px'
                                        }}
                                      >
                                        {/* Instructor Row with Avatar */}
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                          <div
                                            style={{
                                              width: '34px',
                                              height: '34px',
                                              borderRadius: '50%',
                                              background: 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)',
                                              display: 'flex',
                                              alignItems: 'center',
                                              justifyContent: 'center',
                                              color: '#FFFFFF',
                                              fontWeight: 900,
                                              fontSize: '0.85rem',
                                              flexShrink: 0,
                                              boxShadow: '0 2px 8px rgba(59, 130, 246, 0.3)'
                                            }}
                                          >
                                            {teacherName.charAt(0).toUpperCase()}
                                          </div>
                                          <div style={{ minWidth: 0, flex: 1 }}>
                                            <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                              {teacherName}
                                            </div>
                                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>Lead Instructor</div>
                                          </div>
                                        </div>

                                        {/* Schedule Row */}
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: 'var(--text-muted)', borderTop: '1px solid rgba(255, 255, 255, 0.04)', paddingTop: '10px' }}>
                                          <Calendar size={14} style={{ color: '#22C55E', flexShrink: 0 }} />
                                          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            Schedule: <strong style={{ color: 'var(--text-light)', fontWeight: 700 }}>{batch.schedule}</strong>
                                          </span>
                                        </div>
                                      </div>

                                      {/* Lecture Progress & Status Banner */}
                                      <div style={{ marginBottom: '20px' }}>
                                        {(() => {
                                          const held = batch.completedLectures?.length || batch.lastConductedLecture || 0;
                                          const courseObj = (coursesList || []).find(c => String(c._id) === String(batch.course?._id || batch.course));
                                          const total = courseObj?.lecturesCount || batch.course?.lecturesCount || batch.totalClasses || 24;
                                          const pct = Math.min(100, Math.round((held / total) * 100));

                                          return (
                                            <div>
                                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                                                <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                                  <Sparkles size={13} style={{ color: '#3B82F6' }} /> Lecture #{batch.currentLectureNumber || (held + 1)} of {total}
                                                </span>
                                                <span style={{ fontSize: '0.78rem', fontWeight: 900, color: isDone ? '#EAB308' : '#22C55E' }}>
                                                  {pct}%
                                                </span>
                                              </div>

                                              {/* Progress Bar */}
                                              <div style={{ height: '6px', background: 'rgba(255, 255, 255, 0.06)', borderRadius: 'var(--radius-full)', overflow: 'hidden', marginBottom: '10px' }}>
                                                <div
                                                  style={{
                                                    width: `${pct}%`,
                                                    height: '100%',
                                                    background: isDone
                                                      ? 'linear-gradient(90deg, #F59E0B, #D97706)'
                                                      : 'linear-gradient(90deg, #22C55E, #10B981)',
                                                    borderRadius: 'var(--radius-full)',
                                                    transition: 'width 0.4s ease'
                                                  }}
                                                />
                                              </div>

                                              {/* Class Status Pill */}
                                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <span
                                                  style={{
                                                    fontSize: '0.72rem',
                                                    fontWeight: 800,
                                                    padding: '3px 10px',
                                                    borderRadius: 'var(--radius-full)',
                                                    background: batch.classStatus === 'Live' ? 'rgba(239, 68, 68, 0.18)' : isDone ? 'rgba(234, 179, 8, 0.18)' : 'rgba(59, 130, 246, 0.12)',
                                                    color: batch.classStatus === 'Live' ? '#EF4444' : isDone ? '#EAB308' : '#3B82F6',
                                                    border: batch.classStatus === 'Live' ? '1px solid rgba(239, 68, 68, 0.35)' : isDone ? '1px solid rgba(234, 179, 8, 0.35)' : '1px solid rgba(59, 130, 246, 0.25)',
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '5px'
                                                  }}
                                                >
                                                  {batch.classStatus === 'Live' ? (
                                                    <>
                                                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#EF4444', display: 'inline-block' }} />
                                                      LIVE: <LiveDurationTimer startTime={batch.activeSessionStartTime || batch.updatedAt} />
                                                    </>
                                                  ) : isDone ? (
                                                    '✓ ALL LECTURES COMPLETED'
                                                  ) : (
                                                    `Next: ${getUpcomingLectureSchedule(batch.schedule).dateStr}`
                                                  )}
                                                </span>

                                                {batch.currentLectureTopic && (
                                                  <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)', fontWeight: 600, maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                    Topic: <strong style={{ color: '#3B82F6' }}>{batch.currentLectureTopic}</strong>
                                                  </span>
                                                )}
                                              </div>
                                            </div>
                                          );
                                        })()}
                                      </div>
                                    </div>

                                    {/* Footer Actions Area */}
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                      {/* Primary Action Button (Join Live Class) */}
                                      {batch.liveClassUrl ? (
                                        <a
                                          href={batch.liveClassUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="btn btn-cta"
                                          style={{
                                            width: '100%',
                                            textDecoration: 'none',
                                            padding: '10px 0',
                                            fontSize: '0.86rem',
                                            fontWeight: 800,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '8px',
                                            borderRadius: 'var(--radius-md)',
                                            boxShadow: '0 4px 14px rgba(34, 197, 94, 0.25)',
                                            background: 'linear-gradient(135deg, #22C55E 0%, #16A34A 100%)',
                                            color: '#FFFFFF'
                                          }}
                                        >
                                          <Video size={16} /> Join Live Class (Lecture #{batch.currentLectureNumber || 1})
                                        </a>
                                      ) : (
                                        <button
                                          disabled
                                          type="button"
                                          style={{
                                            width: '100%',
                                            padding: '10px 0',
                                            fontSize: '0.83rem',
                                            fontWeight: 700,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '8px',
                                            borderRadius: 'var(--radius-md)',
                                            background: 'rgba(255, 255, 255, 0.03)',
                                            border: '1px dashed rgba(255, 255, 255, 0.12)',
                                            color: 'var(--text-muted)',
                                            cursor: 'not-allowed',
                                            opacity: 0.6
                                          }}
                                        >
                                          <Video size={15} style={{ opacity: 0.5 }} /> Join Live Class (Link Pending)
                                        </button>
                                      )}

                                      {/* Batch Report Button */}
                                      <button
                                        onClick={() => fetchBatchReport(batch._id)}
                                        className="btn btn-secondary"
                                        style={{
                                          width: '100%',
                                          padding: '9px 0',
                                          fontSize: '0.83rem',
                                          fontWeight: 700,
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          gap: '6px',
                                          borderRadius: 'var(--radius-md)',
                                          background: 'rgba(34, 197, 94, 0.08)',
                                          border: '1px solid rgba(34, 197, 94, 0.25)',
                                          color: 'var(--secondary-color)'
                                        }}
                                      >
                                        <BarChart3 size={15} /> {user.role === 'student' ? 'My Progress & Attendance' : 'View Batch Report & Roster'}
                                      </button>

                                      {/* Teacher Live Class Controls */}
                                      {user.role === 'teacher' && (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '2px' }}>
                                          {batch.classStatus === 'Live' ? (
                                            <>
                                              <button
                                                type="button"
                                                onClick={() => handleEndLiveClassSession(batch)}
                                                style={{
                                                  width: '100%',
                                                  padding: '9px 0',
                                                  fontSize: '0.83rem',
                                                  fontWeight: 800,
                                                  borderRadius: 'var(--radius-md)',
                                                  background: 'rgba(239, 68, 68, 0.18)',
                                                  border: '1px solid rgba(239, 68, 68, 0.4)',
                                                  color: '#EF4444',
                                                  cursor: 'pointer',
                                                  display: 'flex',
                                                  alignItems: 'center',
                                                  justifyContent: 'center',
                                                  gap: '6px',
                                                  boxShadow: '0 0 12px rgba(239, 68, 68, 0.25)'
                                                }}
                                              >
                                                <Power size={15} /> End Lecture #{batch.currentLectureNumber || 1}
                                              </button>

                                              <button
                                                type="button"
                                                onClick={() => {
                                                  setEditingLiveLinkBatch(batch);
                                                  setLiveLinkInput(batch.liveClassUrl || '');
                                                  setLectureNumberInput(batch.currentLectureNumber || 1);
                                                  setLectureTopicInput(batch.currentLectureTopic || '');
                                                  setLiveLinkMsg('');
                                                }}
                                                style={{
                                                  width: '100%',
                                                  padding: '8px 0',
                                                  fontSize: '0.8rem',
                                                  fontWeight: 700,
                                                  borderRadius: 'var(--radius-md)',
                                                  background: 'rgba(59, 130, 246, 0.1)',
                                                  border: '1px solid rgba(59, 130, 246, 0.3)',
                                                  color: '#3B82F6',
                                                  cursor: 'pointer',
                                                  display: 'flex',
                                                  alignItems: 'center',
                                                  justifyContent: 'center',
                                                  gap: '6px'
                                                }}
                                              >
                                                <LinkIcon size={14} /> Update Google Meet Link
                                              </button>
                                            </>
                                          ) : (
                                            <button
                                              type="button"
                                              onClick={() => {
                                                setEditingLiveLinkBatch(batch);
                                                setLiveLinkInput(batch.liveClassUrl || '');
                                                setLectureNumberInput(batch.currentLectureNumber || 1);
                                                setLectureTopicInput(batch.currentLectureTopic || '');
                                                setLiveLinkMsg('');
                                              }}
                                              style={{
                                                width: '100%',
                                                padding: '9px 0',
                                                fontSize: '0.83rem',
                                                fontWeight: 800,
                                                borderRadius: 'var(--radius-md)',
                                                background: 'rgba(59, 130, 246, 0.15)',
                                                border: '1px solid rgba(59, 130, 246, 0.35)',
                                                color: '#3B82F6',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: '6px'
                                              }}
                                            >
                                              <PlayCircle size={15} /> Start Live Lecture #{batch.currentLectureNumber || 1}
                                            </button>
                                          )}
                                        </div>
                                      )}

                                      {/* Admin / Coordinator Actions Row */}
                                      {(user.role === 'admin' || user.role === 'coordinator') && (
                                        <div style={{ display: 'flex', gap: '10px', borderTop: '1px solid rgba(255, 255, 255, 0.06)', paddingTop: '10px', marginTop: '2px' }}>
                                          <button
                                            onClick={() => handleOpenEditBatchModal(batch)}
                                            className="btn btn-secondary"
                                            style={{ flex: 1, padding: '8px', fontSize: '0.82rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', borderRadius: 'var(--radius-md)', fontWeight: 600 }}
                                          >
                                            <Edit size={14} /> Edit Batch
                                          </button>
                                          <button
                                            onClick={() => handleDeleteBatch(batch._id)}
                                            style={{ padding: '8px 14px', background: 'rgba(239, 68, 68, 0.1)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: 'var(--radius-md)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', fontSize: '0.82rem', fontWeight: 600 }}
                                            title="Delete Batch"
                                          >
                                            <Trash2 size={14} /> Delete
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* ==========================================
                5B. TEACHERS LOG TAB (Admin Tracking)
               ========================================== */}
            {activeTab === 'session-logs' && (
              <div>

                {/* Page Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
                      <div style={{ padding: '8px', background: 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)', borderRadius: '12px', display: 'flex' }}>
                        <Clock size={20} style={{ color: '#FFFFFF' }} />
                      </div>
                      <h3 style={{ fontSize: '1.5rem', fontWeight: 900, margin: 0 }}>Teachers Log</h3>
                      {sessionLogsSummary.activeLiveCount > 0 && (
                        <span style={{ padding: '4px 12px', borderRadius: 'var(--radius-full)', fontSize: '0.72rem', fontWeight: 900, background: 'rgba(239,68,68,0.2)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.4)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#EF4444', display: 'inline-block' }} />
                          {sessionLogsSummary.activeLiveCount} LIVE NOW
                        </span>
                      )}
                    </div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0 }}>
                      Track teacher presence, session durations, and lecture history across all batches.
                    </p>
                  </div>
                  <button
                    onClick={fetchSessionLogs}
                    className="btn btn-secondary"
                    style={{ padding: '10px 20px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px', borderRadius: 'var(--radius-md)' }}
                  >
                    <Zap size={15} /> Refresh Logs
                  </button>
                </div>

                {/* Metrics Row */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '28px' }}>
                  {[
                    {
                      label: 'Total Teaching Hours',
                      value: `${sessionLogsSummary.totalTeachingHours || 0}`,
                      unit: 'hrs',
                      color: '#22C55E',
                      icon: <Clock size={20} />
                    },
                    {
                      label: 'Lectures Conducted',
                      value: `${sessionLogsSummary.completedSessionsCount || 0}`,
                      unit: 'sessions',
                      color: '#3B82F6',
                      icon: <BookOpen size={20} />
                    },
                    {
                      label: 'Avg Session Duration',
                      value: `${sessionLogsSummary.avgDurationMinutes || 0}`,
                      unit: 'mins',
                      color: '#EAB308',
                      icon: <Zap size={20} />
                    },
                    {
                      label: 'Live Sessions',
                      value: `${sessionLogsSummary.activeLiveCount || 0}`,
                      unit: 'active',
                      color: '#EF4444',
                      icon: <Video size={20} />
                    }
                  ].map((card, i) => (
                    <div key={i} className="glass-panel" style={{ padding: '18px 20px', borderRadius: 'var(--radius-xl)', borderTop: `3px solid ${card.color}`, display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: `${card.color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: card.color, flexShrink: 0 }}>
                        {card.icon}
                      </div>
                      <div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '2px' }}>{card.label}</div>
                        <div style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--text-main)', lineHeight: 1 }}>
                          {card.value} <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>{card.unit}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>



                {/* Course + Batch Selector */}

                <div className="glass-panel" style={{ padding: '20px 24px', borderRadius: 'var(--radius-xl)', marginBottom: '24px', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-muted)', marginBottom: '14px' }}>Select a Batch to View Logs</div>
                  <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'flex-end' }}>

                    {/* Step 1: Course */}
                    <div style={{ flex: '1', minWidth: '200px' }}>
                      <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '6px' }}>① Course</label>
                      <select
                        value={sessionLogsCourseFilter}
                        onChange={e => { setSessionLogsCourseFilter(e.target.value); setSessionLogsBatchFilter('all'); }}
                        style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: sessionLogsCourseFilter !== 'all' ? '1px solid rgba(59,130,246,0.5)' : '1px solid var(--border-color)', background: 'rgba(7,10,19,0.95)', color: 'var(--text-main)', fontSize: '0.86rem', fontWeight: 600 }}
                      >
                        <option value="all">— Select a Course —</option>
                        {coursesList.map(c => (
                          <option key={c._id} value={c._id}>{c.title}</option>
                        ))}
                      </select>
                    </div>

                    {/* Step 2: Batch (filtered by course) */}
                    <div style={{ flex: '1', minWidth: '200px' }}>
                      <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: sessionLogsCourseFilter !== 'all' ? 'var(--text-muted)' : 'rgba(255,255,255,0.2)', marginBottom: '6px' }}>② Batch</label>
                      <select
                        value={sessionLogsBatchFilter}
                        onChange={e => setSessionLogsBatchFilter(e.target.value)}
                        disabled={sessionLogsCourseFilter === 'all'}
                        style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: sessionLogsBatchFilter !== 'all' ? '1px solid rgba(34,197,94,0.5)' : '1px solid var(--border-color)', background: 'rgba(7,10,19,0.95)', color: sessionLogsCourseFilter === 'all' ? 'var(--text-muted)' : 'var(--text-main)', fontSize: '0.86rem', fontWeight: 600, opacity: sessionLogsCourseFilter === 'all' ? 0.4 : 1, cursor: sessionLogsCourseFilter === 'all' ? 'not-allowed' : 'pointer' }}
                      >
                        <option value="all">— Select a Batch —</option>
                        {batches
                          .filter(b => sessionLogsCourseFilter === 'all' || (b.course?._id || b.course) === sessionLogsCourseFilter)
                          .map(b => (
                            <option key={b._id} value={b._id}>{b.name}</option>
                          ))
                        }
                      </select>
                    </div>

                    {/* Status filter — only shown when batch selected */}
                    {sessionLogsBatchFilter !== 'all' && (
                      <div style={{ minWidth: '150px' }}>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '6px' }}>Status</label>
                        <select
                          value={sessionLogsStatusFilter}
                          onChange={e => setSessionLogsStatusFilter(e.target.value)}
                          style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.95)', color: 'var(--text-main)', fontSize: '0.86rem' }}
                        >
                          <option value="all">All Statuses</option>
                          <option value="Live">🔴 Live</option>
                          <option value="Completed">✅ Completed</option>
                        </select>
                      </div>
                    )}

                    {/* Reset */}
                    {(sessionLogsCourseFilter !== 'all' || sessionLogsBatchFilter !== 'all') && (
                      <button
                        onClick={() => { setSessionLogsCourseFilter('all'); setSessionLogsBatchFilter('all'); setSessionLogsStatusFilter('all'); setSessionLogsSearch(''); }}
                        style={{ padding: '10px 16px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.08)', color: '#EF4444', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}
                      >
                        ✕ Clear
                      </button>
                    )}
                  </div>
                </div>

                {/* Session Logs Data Table — gated by batch selection */}
                {sessionLogsBatchFilter === 'all' ? (
                  <div style={{ padding: '48px 24px', textAlign: 'center', background: 'rgba(255,255,255,0.015)', borderRadius: 'var(--radius-xl)', border: '1px dashed rgba(255,255,255,0.1)' }}>
                    <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: 'rgba(59,130,246,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                      <Layers size={26} style={{ color: '#3B82F6' }} />
                    </div>
                    <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '6px' }}>
                      Select a Course & Batch above
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', maxWidth: '380px', margin: '0 auto' }}>
                      Choose a course first, then pick a batch to view that batch's detailed lecture session logs and teacher attendance.
                    </div>
                  </div>
                ) : (
                <div style={{ borderRadius: 'var(--radius-xl)', overflow: 'hidden', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.02)' }}>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', minWidth: '900px', borderCollapse: 'collapse', fontSize: '0.83rem', textAlign: 'left', tableLayout: 'fixed' }}>
                      <colgroup>
                        <col style={{ width: '170px' }} /> {/* Teacher */}
                        <col style={{ width: '220px' }} /> {/* Batch / Course */}
                        <col style={{ width: '80px' }} />  {/* Lecture # */}
                        <col style={{ width: '110px' }} /> {/* Date */}
                        <col style={{ width: '130px' }} /> {/* Timing */}
                        <col style={{ width: '90px' }} />  {/* Duration */}
                        <col style={{ width: '120px' }} /> {/* Teacher Present */}
                        <col style={{ width: '90px' }} />  {/* Status */}
                      </colgroup>
                      <thead>
                        <tr style={{ background: 'rgba(59,130,246,0.07)', borderBottom: '1px solid var(--border-color)' }}>
                          {[
                            { label: 'Teacher', align: 'left' },
                            { label: 'Batch / Course', align: 'left' },
                            { label: 'Lecture #', align: 'center' },
                            { label: 'Date', align: 'left' },
                            { label: 'Timing', align: 'left' },
                            { label: 'Duration', align: 'left' },
                            { label: 'Teacher Present', align: 'center' },
                            { label: 'Status', align: 'center' },
                          ].map(h => (
                            <th key={h.label} style={{ padding: '11px 14px', fontWeight: 800, color: 'var(--text-muted)', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.5px', whiteSpace: 'nowrap', textAlign: h.align }}>{h.label}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {sessionLogsLoading ? (
                          <tr>
                            <td colSpan={8} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                                <Clock size={26} style={{ opacity: 0.35 }} />
                                <span>Loading teacher logs...</span>
                              </div>
                            </td>
                          </tr>
                        ) : sessionLogs.length === 0 ? (
                          <tr>
                            <td colSpan={8} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                                <BookOpen size={26} style={{ opacity: 0.25 }} />
                                <span>No sessions recorded yet.</span>
                                <span style={{ fontSize: '0.78rem', opacity: 0.6 }}>Teachers start a live lecture from Batches tab to appear here.</span>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          sessionLogs
                            .filter(log => {
                              if (sessionLogsTeacherFilter !== 'all' && (log.teacher?._id || log.teacher) !== sessionLogsTeacherFilter) return false;
                              if (sessionLogsBatchFilter !== 'all' && (log.batch?._id || log.batch) !== sessionLogsBatchFilter) return false;
                              if (sessionLogsStatusFilter !== 'all' && log.status !== sessionLogsStatusFilter) return false;
                              if (sessionLogsSearch) {
                                const q = sessionLogsSearch.toLowerCase();
                                if (!(log.teacher?.name || '').toLowerCase().includes(q) &&
                                    !(log.batch?.name || '').toLowerCase().includes(q) &&
                                    !(log.topic || '').toLowerCase().includes(q)) return false;
                              }
                              return true;
                            })
                            .map((log, idx) => {
                              const startD = log.startTime ? new Date(log.startTime) : null;
                              const endD = log.endTime ? new Date(log.endTime) : null;
                              const dateStr = startD ? startD.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) : '—';
                              const startTimeStr = startD ? startD.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '—';
                              const endTimeStr = endD ? endD.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : (log.status === 'Live' ? 'Ongoing' : '—');
                              const dur = log.durationMinutes || 0;
                              const hrs = Math.floor(dur / 60);
                              const mins = dur % 60;
                              const durStr = log.status === 'Live' ? null : (hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`);
                              const isLive = log.status === 'Live';
                              const courseThreshold = log.course?.teacherAttendanceThresholdMinutes || (coursesList.find(c => String(c._id) === String(log.course?._id || log.course))?.teacherAttendanceThresholdMinutes) || 90;
                              const teacherPresent = isLive || (log.teacherStatus ? log.teacherStatus === 'Present' : dur >= courseThreshold);

                              return (
                                <tr
                                  key={log._id}
                                  style={{
                                    borderBottom: '1px solid rgba(255,255,255,0.04)',
                                    background: isLive ? 'rgba(239,68,68,0.03)' : idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.012)',
                                    transition: 'background 0.15s'
                                  }}
                                >
                                  {/* Teacher */}
                                  <td style={{ padding: '11px 14px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                                      <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: isLive ? 'linear-gradient(135deg,#EF4444,#B91C1C)' : 'linear-gradient(135deg,#3B82F6,#1D4ED8)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, fontSize: '0.78rem', flexShrink: 0, position: 'relative' }}>
                                        {(log.teacher?.name || 'T').charAt(0).toUpperCase()}
                                        {isLive && <span style={{ position: 'absolute', bottom: 0, right: 0, width: '7px', height: '7px', background: '#EF4444', borderRadius: '50%', border: '1.5px solid var(--bg-main)' }} />}
                                      </div>
                                      <div style={{ minWidth: 0 }}>
                                        <div style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{log.teacher?.name || 'Instructor'}</div>
                                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{log.teacher?.email || ''}</div>
                                      </div>
                                    </div>
                                  </td>

                                  {/* Batch / Course */}
                                  <td style={{ padding: '11px 14px' }}>
                                    <div style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '0.84rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{log.batch?.name || '—'}</div>
                                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: '2px' }}>{log.course?.title || ''}</div>
                                  </td>

                                  {/* Lecture # */}
                                  <td style={{ padding: '11px 14px', textAlign: 'center' }}>
                                    <span style={{ fontWeight: 900, color: '#3B82F6', fontSize: '0.92rem' }}>#{log.lectureNumber}</span>
                                  </td>

                                  {/* Date */}
                                  <td style={{ padding: '11px 14px', whiteSpace: 'nowrap' }}>
                                    <span style={{ fontWeight: 600, color: 'var(--text-light)', fontSize: '0.82rem' }}>{dateStr}</span>
                                  </td>

                                  {/* Timing */}
                                  <td style={{ padding: '11px 14px', whiteSpace: 'nowrap' }}>
                                    <div style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '0.82rem' }}>{startTimeStr}</div>
                                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '1px' }}>→ {endTimeStr}</div>
                                  </td>

                                  {/* Duration */}
                                  <td style={{ padding: '11px 14px', whiteSpace: 'nowrap' }}>
                                    {isLive ? (
                                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 800, color: '#EF4444', fontSize: '0.82rem' }}>
                                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#EF4444', flexShrink: 0 }} />
                                        <LiveDurationTimer startTime={log.startTime} />
                                      </span>
                                    ) : (
                                      <span style={{ fontWeight: 800, color: dur >= 60 ? '#22C55E' : '#EAB308', fontSize: '0.85rem' }}>{durStr}</span>
                                    )}
                                  </td>

                                  {/* Teacher Present */}
                                  <td style={{ padding: '11px 14px', whiteSpace: 'nowrap' }}>
                                    <span style={{
                                      display: 'inline-flex', alignItems: 'center', gap: '4px',
                                      padding: '3px 10px', borderRadius: 'var(--radius-full)', fontSize: '0.73rem', fontWeight: 800,
                                      background: teacherPresent ? 'rgba(34,197,94,0.12)' : 'rgba(239,68,68,0.12)',
                                      color: teacherPresent ? '#22C55E' : '#EF4444',
                                      border: teacherPresent ? '1px solid rgba(34,197,94,0.3)' : '1px solid rgba(239,68,68,0.3)'
                                    }}>
                                      {teacherPresent ? '✓ Present' : '✗ Absent'}
                                    </span>
                                  </td>

                                  {/* Status */}
                                  <td style={{ padding: '11px 14px', whiteSpace: 'nowrap' }}>
                                    <span style={{
                                      fontSize: '0.7rem', fontWeight: 800, padding: '3px 9px', borderRadius: 'var(--radius-full)',
                                      background: isLive ? 'rgba(239,68,68,0.18)' : 'rgba(34,197,94,0.12)',
                                      color: isLive ? '#EF4444' : '#22C55E',
                                      border: isLive ? '1px solid rgba(239,68,68,0.4)' : '1px solid rgba(34,197,94,0.25)'
                                    }}>
                                      {isLive ? '● LIVE' : '✓ DONE'}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
                )}
              </div>
            )}



            {/* ==========================================
                6. RECORDED LECTURES TAB
               ========================================== */}
            {(activeTab === 'live-recorded' || activeTab === 'recorded classes') && (
              <div>
                <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '24px' }}>Recorded Lecture Playback Archive</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
                  {materials.filter(m => m.category === 'Recorded Class').map(item => (
                    <div key={item._id} className="glass-panel" style={{ padding: '24px', borderRadius: 'var(--radius-xl)' }}>
                      <PlayCircle size={28} style={{ color: 'var(--secondary-color)', marginBottom: '12px' }} />
                      <h4 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '8px' }}>{item.title}</h4>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>Batch: {item.batch?.name || 'Enrolled Program'}</p>
                      <a href={item.url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ width: '100%', textDecoration: 'none', padding: '8px 0', fontSize: '0.85rem' }}>
                        Watch Video Playback <ExternalLink size={14} />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ==========================================
                7. STUDY MATERIALS & WORKSHEETS TAB (COURSE > BATCH > LECTURE-WISE)
               ========================================== */}
            {activeTab === 'materials' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.5rem', fontWeight: 900, margin: '0 0 4px 0' }}>Study Materials &amp; Lecture Resources</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0 }}>
                      Hierarchically organized by Course Program → Batch Cohort → Lecture Number.
                    </p>
                  </div>
                </div>

                {/* TEACHER & ADMIN UPLOAD PANEL */}
                {(user.role === 'teacher' || user.role === 'admin') && (() => {
                  // Filter assigned batches for teacher, all for admin
                  const teacherBatches = user.role === 'teacher' 
                    ? (batches || []).filter(b => b.teacher && String(b.teacher._id || b.teacher) === String(user._id))
                    : (batches || []);

                  // Currently selected batch in form
                  const selectedBatchObj = teacherBatches.find(b => String(b._id) === String(materialForm.batch));
                  const courseObj = (coursesList || []).find(c => String(c._id) === String(selectedBatchObj?.course?._id || selectedBatchObj?.course));
                  
                  // Total lecture count for selected batch
                  const maxLectures = courseObj?.lecturesCount || selectedBatchObj?.course?.lecturesCount || selectedBatchObj?.totalClasses || 24;
                  const lectureOptions = Array.from({ length: maxLectures }, (_, i) => i + 1);

                  return (
                    <div className="glass-panel" style={{ padding: '24px', borderRadius: 'var(--radius-xl)', marginBottom: '32px', borderTop: '3px solid #3B82F6' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                        <div style={{ padding: '8px', background: 'rgba(59, 130, 246, 0.15)', borderRadius: 'var(--radius-md)', color: '#3B82F6' }}>
                          <Upload size={18} />
                        </div>
                        <div>
                          <h4 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0 }}>Upload Lecture Study Material</h4>
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Publish lecture slides, practice PDFs, notes, or recording links for your assigned batch</span>
                        </div>
                      </div>

                      {materialMsg && (
                        <p style={{ color: materialMsg.includes('successfully') ? '#22C55E' : '#3B82F6', fontSize: '0.85rem', marginBottom: '16px', padding: '10px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.08)' }}>
                          {materialMsg}
                        </p>
                      )}

                      <form onSubmit={handleCreateMaterial} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        
                        {/* Top Config Row: Batch, Lecture #, Topic */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(255,255,255,0.05)' }}>
                          {/* 1. Target Batch Selection */}
                          <div>
                            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '4px', color: 'var(--text-muted)' }}>1. Target Batch Cohort *</label>
                            <select 
                              required
                              value={materialForm.batch}
                              onChange={e => {
                                const bId = e.target.value;
                                const bObj = (batches || []).find(b => String(b._id) === String(bId));
                                const cId = bObj?.course?._id || bObj?.course || '';
                                setMaterialForm(prev => ({ ...prev, batch: bId, course: cId, lectureNumber: 1 }));
                              }}
                              style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.95)', color: 'var(--text-main)', fontSize: '0.85rem', fontWeight: 600 }}
                            >
                              <option value="">-- Select Assigned Batch --</option>
                              {teacherBatches.map(b => (
                                <option key={b._id} value={b._id}>
                                  {b.name} ({b.course?.title || 'Academic Program'})
                                </option>
                              ))}
                            </select>
                          </div>

                          {/* 2. Lecture Number Selection */}
                          <div>
                            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '4px', color: 'var(--text-muted)' }}>2. Select Lecture # *</label>
                            <select 
                              required
                              value={materialForm.lectureNumber}
                              onChange={e => setMaterialForm(prev => ({ ...prev, lectureNumber: Number(e.target.value) }))}
                              style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.95)', color: 'var(--text-main)', fontSize: '0.85rem', fontWeight: 600 }}
                            >
                              {lectureOptions.map(num => (
                                <option key={num} value={num}>
                                  Lecture #{num}
                                </option>
                              ))}
                            </select>
                          </div>

                          {/* 3. Lecture Topic */}
                          <div>
                            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '4px', color: 'var(--text-muted)' }}>3. Lecture Topic / Subtitle</label>
                            <input 
                              type="text"
                              placeholder="e.g. Sentence Structure &amp; Auxiliaries"
                              value={materialForm.topic}
                              onChange={e => setMaterialForm(prev => ({ ...prev, topic: e.target.value }))}
                              style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', fontSize: '0.85rem' }}
                            />
                          </div>
                        </div>

                        {/* Multi-Resource Link Repeater Section */}
                        <div style={{ background: 'rgba(7,10,19,0.95)', padding: '20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
                          <div style={{ marginBottom: '14px' }}>
                            <div style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                              <LinkIcon size={16} style={{ color: '#3B82F6', flexShrink: 0 }} />
                              Attach Resources &amp; Links for Lecture #{materialForm.lectureNumber}
                            </div>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              Add slides, suggestive videos, handnotes, OneDrive links, etc.
                            </span>
                          </div>

                          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {(materialForm.items || []).map((item, idx) => (
                              <div key={idx} style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.06)' }}>
                                {/* Row 1: Category + Delete button */}
                                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
                                  <select
                                    value={item.category}
                                    onChange={e => {
                                      const val = e.target.value;
                                      setMaterialForm(prev => {
                                        const newItems = [...prev.items];
                                        newItems[idx].category = val;
                                        return { ...prev, items: newItems };
                                      });
                                    }}
                                    style={{ flex: 1, padding: '8px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)', fontSize: '0.82rem', fontWeight: 700 }}
                                  >
                                    <option value="Lecture Slide">📊 Slide Presentation</option>
                                    <option value="Recorded Class">🎥 Suggestive Video Link</option>
                                    <option value="Lecture Note">📝 Handnote &amp; Handout</option>
                                    <option value="Cloud Folder">☁️ OneDrive / Drive Folder</option>
                                    <option value="PDF Worksheet">📄 PDF Worksheet</option>
                                    <option value="Assignment">📋 Practice Assignment</option>
                                  </select>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (materialForm.items.length <= 1) return;
                                      setMaterialForm(prev => ({
                                        ...prev,
                                        items: prev.items.filter((_, i) => i !== idx)
                                      }));
                                    }}
                                    style={{ width: '34px', height: '34px', flexShrink: 0, borderRadius: 'var(--radius-sm)', background: 'rgba(239,68,68,0.15)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.3)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                    title="Remove link row"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                                {/* Row 2: Title input */}
                                <input
                                  type="text"
                                  placeholder="Resource Title (e.g. Lecture 1 Slides)"
                                  value={item.title}
                                  onChange={e => {
                                    const val = e.target.value;
                                    setMaterialForm(prev => {
                                      const newItems = [...prev.items];
                                      newItems[idx].title = val;
                                      return { ...prev, items: newItems };
                                    });
                                  }}
                                  style={{ width: '100%', padding: '8px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', fontSize: '0.82rem', boxSizing: 'border-box', marginBottom: '6px' }}
                                />
                                {/* Row 3: URL input */}
                                <input
                                  type="url"
                                  placeholder="Resource URL (e.g. https://onedrive.live.com/...)"
                                  value={item.url}
                                  onChange={e => {
                                    const val = e.target.value;
                                    setMaterialForm(prev => {
                                      const newItems = [...prev.items];
                                      newItems[idx].url = val;
                                      return { ...prev, items: newItems };
                                    });
                                  }}
                                  style={{ width: '100%', padding: '8px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', fontSize: '0.82rem', boxSizing: 'border-box' }}
                                />
                              </div>
                            ))}
                          </div>

                          {/* Bottom Action Buttons */}
                          <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <button
                              type="button"
                              onClick={() => {
                                setMaterialForm(prev => ({
                                  ...prev,
                                  items: [...prev.items, { title: '', category: 'PDF Worksheet', url: '' }]
                                }));
                              }}
                              className="btn btn-secondary"
                              style={{ width: '100%', padding: '8px 14px', fontSize: '0.82rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                            >
                              <Plus size={14} /> Add Another Resource Link
                            </button>

                            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px 24px', fontWeight: 800, fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                              <Upload size={16} /> Publish All Lecture Resources
                            </button>
                          </div>
                        </div>

                      </form>
                    </div>
                  );
                })()}

                {/* BATCH SELECTOR & SEARCH HUB (NO CONFUSING FILTER PILLS) */}
                {(() => {
                  // Determine user's viewable batches
                  let availableBatches = (batches || []);
                  if (user.role === 'teacher') {
                    availableBatches = availableBatches.filter(b => 
                      (Array.isArray(b.teachers) && b.teachers.some(t => String(t._id || t) === String(user._id))) ||
                      (b.teacher && String(b.teacher._id || b.teacher) === String(user._id))
                    );
                  } else if (user.role === 'student') {
                    availableBatches = availableBatches.filter(b => {
                      const studentIds = (b.students || []).map(s => String(s._id || s));
                      const userBatchIds = (user.batches || []).map(ub => String(ub._id || ub));
                      const isEnrolledCourse = user.enrolledCourses && user.enrolledCourses.some(c => String(c._id || c) === String(b.course?._id || b.course));
                      return studentIds.includes(String(user._id)) || userBatchIds.includes(String(b._id)) || isEnrolledCourse;
                    });
                  }

                  // Auto-set selected batch if not set
                  const currentBatchId = selectedMaterialBatchId || availableBatches[0]?._id || '';
                  const selectedBatchObj = availableBatches.find(b => String(b._id) === String(currentBatchId));
                  const courseObj = (coursesList || []).find(c => String(c._id) === String(selectedBatchObj?.course?._id || selectedBatchObj?.course));

                  return (
                    <div>
                      {/* Batch Selector & Search Bar */}
                      <div className="attendance-batch-bar" style={{ marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '12px', padding: '12px 14px' }}>
                        {/* Batch Dropdown Row */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%' }}>
                          <div style={{ padding: '6px', background: 'rgba(59, 130, 246, 0.15)', borderRadius: 'var(--radius-sm)', color: '#3B82F6', flexShrink: 0 }}>
                            <Layers size={16} />
                          </div>
                          <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#3B82F6', textTransform: 'uppercase', whiteSpace: 'nowrap', flexShrink: 0 }}>
                            Batch:
                          </span>
                          <select
                            value={currentBatchId}
                            onChange={e => setSelectedMaterialBatchId(e.target.value)}
                            style={{
                              flex: 1, minWidth: 0, padding: '8px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)',
                              background: 'rgba(7,10,19,0.95)', color: 'var(--text-main)', fontSize: '0.88rem', fontWeight: 700, cursor: 'pointer',
                              width: '100%', maxWidth: '100%', boxSizing: 'border-box'
                            }}
                          >
                            {availableBatches.length === 0 && <option value="">No Enrolled/Assigned Batches</option>}
                            {availableBatches.map(b => (
                              <option key={b._id} value={b._id}>
                                {b.name} ({b.course?.title || 'Academic Program'})
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Search Input Row */}
                        <div style={{ position: 'relative', width: '100%' }}>
                          <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                          <input 
                            type="text"
                            placeholder="Search lecture links by title or topic..."
                            value={materialSearchQuery}
                            onChange={e => setMaterialSearchQuery(e.target.value)}
                            style={{ width: '100%', padding: '8px 12px 8px 36px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.95)', color: 'var(--text-main)', fontSize: '0.84rem', boxSizing: 'border-box' }}
                          />
                        </div>
                      </div>

                      {/* LECTURE-WISE RESOURCE LIST FOR SELECTED BATCH */}
                      {(() => {
                        if (!currentBatchId) {
                          return (
                            <div className="glass-panel" style={{ padding: '40px 20px', textAlign: 'center', borderRadius: 'var(--radius-xl)' }}>
                              <Layers size={36} style={{ color: 'var(--text-muted)', marginBottom: '12px' }} />
                              <h4 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 6px 0' }}>No Assigned Batch Selected</h4>
                              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0, maxWidth: '480px', marginInline: 'auto' }}>
                                {user.role === 'student'
                                  ? 'You are not assigned to an active batch cohort yet. Once your course enrollment is assigned to a batch by administration, lecture materials will appear here.'
                                  : 'Please select a batch from the dropdown above to view lecture resources.'}
                              </p>
                            </div>
                          );
                        }

                        // Filter materials for this specific batch or matching course & search query
                        const selectedBatchCourseId = String(selectedBatchObj?.course?._id || selectedBatchObj?.course || '');
                        const batchMaterials = (materials || []).filter(item => {
                          const matBatchId = String(item.batch?._id || item.batch || '');
                          const matCourseId = String(item.course?._id || item.course || '');

                          const isBatchMatch = matBatchId === String(currentBatchId);
                          const isCourseMatch = !matBatchId && matCourseId && selectedBatchCourseId && matCourseId === selectedBatchCourseId;

                          if (!isBatchMatch && !isCourseMatch) return false;

                          if (materialSearchQuery.trim()) {
                            const query = materialSearchQuery.toLowerCase();
                            const matchTitle = (item.title || '').toLowerCase().includes(query);
                            const matchTopic = (item.topic || '').toLowerCase().includes(query);
                            const matchLec = `lecture ${item.lectureNumber}`.includes(query);
                            return matchTitle || matchTopic || matchLec;
                          }
                          return true;
                        });

                        if (batchMaterials.length === 0) {
                          return (
                            <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', borderRadius: 'var(--radius-xl)' }}>
                              <FileText size={36} style={{ color: 'var(--text-muted)', marginBottom: '12px' }} />
                              <h4 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 6px 0' }}>No Lecture Materials Published Yet</h4>
                              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0 }}>
                                No resources have been uploaded for <strong>{selectedBatchObj?.name || 'this batch'}</strong> yet. Instructors can publish lecture links using the form above.
                              </p>
                            </div>
                          );
                        }

                        // Group materials by Lecture Number
                        const lecturesMap = {};
                        batchMaterials.forEach(mat => {
                          const lecNum = mat.lectureNumber || 1;
                          if (!lecturesMap[lecNum]) lecturesMap[lecNum] = [];
                          lecturesMap[lecNum].push(mat);
                        });

                        const sortedLectureNumbers = Object.keys(lecturesMap).map(Number).sort((a, b) => a - b);

                        return (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                            
                            {/* Selected Batch Meta Header */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 4px', flexWrap: 'wrap', gap: '10px' }}>
                              <div>
                                <span style={{ fontSize: '0.72rem', background: 'rgba(59, 130, 246, 0.15)', color: '#3B82F6', padding: '3px 10px', borderRadius: 'var(--radius-full)', fontWeight: 800 }}>
                                  {courseObj?.title || selectedBatchObj?.course?.title || 'Academic Course Program'}
                                </span>
                                <h4 style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--text-main)', margin: '4px 0 0 0' }}>
                                  🏷️ {selectedBatchObj?.name} — Lecture Materials List
                                </h4>
                              </div>
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700, background: 'rgba(255,255,255,0.03)', padding: '6px 14px', borderRadius: 'var(--radius-full)', border: '1px solid var(--border-color)' }}>
                                {batchMaterials.length} Resource Links in {sortedLectureNumbers.length} Sessions
                              </span>
                            </div>

                            {/* Lecture Sections */}
                            {sortedLectureNumbers.map(lecNum => {
                              const lecMaterials = lecturesMap[lecNum];
                              const sampleTopic = lecMaterials.find(m => m.topic)?.topic || '';

                              return (
                                <div key={lecNum} className="glass-panel" style={{ padding: '20px 24px', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-color)' }}>
                                  
                                  {/* Lecture Header Bar */}
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.06)', flexWrap: 'wrap' }}>
                                    <span style={{ fontSize: '0.85rem', fontWeight: 900, background: 'rgba(34, 197, 94, 0.15)', color: '#22C55E', padding: '4px 12px', borderRadius: 'var(--radius-full)', border: '1px solid rgba(34, 197, 94, 0.3)' }}>
                                      📖 Lecture #{lecNum}
                                    </span>
                                    {sampleTopic && (
                                      <span style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-main)' }}>
                                        Topic: {sampleTopic}
                                      </span>
                                    )}
                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: 'auto', fontWeight: 700 }}>
                                      {lecMaterials.length} Attached {lecMaterials.length === 1 ? 'Link' : 'Links'}
                                    </span>
                                  </div>

                                  {/* Sleek Resource List */}
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    {lecMaterials.map(mat => {
                                      const cat = mat.category || 'PDF Worksheet';
                                      const isVideo = cat === 'Recorded Class';
                                      const isSlide = cat === 'Lecture Slide';
                                      const isNote = cat === 'Lecture Note';
                                      const isCloud = cat === 'Cloud Folder';
                                      const isAssign = cat === 'Assignment';

                                      const badgeBg = isVideo ? 'rgba(34, 197, 94, 0.15)' 
                                                    : isSlide ? 'rgba(59, 130, 246, 0.15)' 
                                                    : isNote ? 'rgba(168, 85, 247, 0.15)' 
                                                    : isCloud ? 'rgba(6, 182, 212, 0.15)' 
                                                    : isAssign ? 'rgba(249, 115, 22, 0.15)' 
                                                    : 'rgba(234, 179, 8, 0.15)';

                                      const badgeColor = isVideo ? '#22C55E' 
                                                       : isSlide ? '#3B82F6' 
                                                       : isNote ? '#A855F7' 
                                                       : isCloud ? '#06B6D4' 
                                                       : isAssign ? '#F97316' 
                                                       : '#EAB308';

                                      const catLabel = isVideo ? '🎥 Video Link' 
                                                     : isSlide ? '📊 Slide Presentation' 
                                                     : isNote ? '📝 Handnote' 
                                                     : isCloud ? '☁️ Cloud Folder' 
                                                     : isAssign ? '📋 Assignment' 
                                                     : '📄 PDF Worksheet';

                                      const canManage = user.role === 'admin' || (user.role === 'teacher' && String(mat.uploadedBy?._id || mat.uploadedBy) === String(user._id));

                                      return (
                                        <div key={mat._id} className="study-material-card" style={{ background: 'rgba(7,10,19,0.85)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 'var(--radius-md)', padding: '14px 16px' }}>
                                          
                                          {/* Main Info */}
                                          <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
                                              <span style={{ fontSize: '0.72rem', fontWeight: 800, padding: '3px 9px', borderRadius: 'var(--radius-full)', background: badgeBg, color: badgeColor, border: `1px solid ${badgeColor}33`, whiteSpace: 'nowrap' }}>
                                                {catLabel}
                                              </span>
                                              {mat.topic && mat.topic !== sampleTopic && (
                                                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                                                  Topic: <strong style={{ color: 'var(--text-main)' }}>{mat.topic}</strong>
                                                </span>
                                              )}
                                            </div>

                                            <h5 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 4px 0', wordBreak: 'break-word' }}>
                                              {mat.title}
                                            </h5>

                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                              Uploaded by: <strong style={{ color: 'var(--text-main)' }}>{mat.uploadedBy?.name || 'Instructor'}</strong>
                                            </div>
                                          </div>

                                          {/* Action Buttons */}
                                          <div className="study-material-actions" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                            <a 
                                              href={mat.url} 
                                              target="_blank" 
                                              rel="noopener noreferrer" 
                                              className="btn btn-secondary material-access-btn" 
                                              style={{ padding: '7px 16px', fontSize: '0.8rem', fontWeight: 700, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', borderRadius: 'var(--radius-md)' }}
                                            >
                                              {isVideo ? <Video size={14} /> : <ExternalLink size={14} />}
                                              {isVideo ? 'Watch Video' : isCloud ? 'Open Folder' : isSlide ? 'View Slides' : 'Open Link'}
                                            </a>

                                            {canManage && (
                                              <>
                                                <button
                                                  type="button"
                                                  onClick={() => {
                                                    setEditingMaterial(mat);
                                                    setEditMaterialForm({
                                                      title: mat.title || '',
                                                      category: mat.category || 'PDF Worksheet',
                                                      url: mat.url || '',
                                                      lectureNumber: mat.lectureNumber || 1,
                                                      topic: mat.topic || ''
                                                    });
                                                    setEditMaterialMsg('');
                                                  }}
                                                  style={{ padding: '6px 12px', borderRadius: 'var(--radius-sm)', background: 'rgba(59, 130, 246, 0.15)', color: '#3B82F6', border: '1px solid rgba(59, 130, 246, 0.3)', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                                                  title="Update Resource Link"
                                                >
                                                  <Edit size={13} /> Edit
                                                </button>

                                                <button 
                                                  onClick={() => handleDeleteMaterial(mat._id)}
                                                  style={{ padding: '6px 10px', borderRadius: 'var(--radius-sm)', background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.3)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                                  title="Delete Resource"
                                                >
                                                  <Trash2 size={13} />
                                                </button>
                                              </>
                                            )}
                                          </div>

                                        </div>
                                      );
                                    })}
                                  </div>

                                </div>
                              );
                            })}
                          </div>
                        );
                      })()}
                    </div>
                  );
                })()}

                {/* EDIT STUDY RESOURCE MODAL OVERLAY */}
                {editingMaterial && (
                  <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000, padding: '20px' }}>
                    <div className="glass-panel" style={{ width: '100%', maxWidth: '540px', padding: '28px', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-color)', background: '#0D111D', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8)' }}>
                      
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{ padding: '8px', background: 'rgba(59, 130, 246, 0.15)', borderRadius: 'var(--radius-md)', color: '#3B82F6' }}>
                            <Edit size={18} />
                          </div>
                          <div>
                            <h4 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>Update Study Resource Link</h4>
                            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Modify link URL, resource title, or category</span>
                          </div>
                        </div>
                        <button onClick={() => setEditingMaterial(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.2rem' }}>✕</button>
                      </div>

                      {editMaterialMsg && (
                        <p style={{ color: editMaterialMsg.includes('success') ? '#22C55E' : '#3B82F6', fontSize: '0.85rem', marginBottom: '16px', padding: '8px 12px', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-md)' }}>
                          {editMaterialMsg}
                        </p>
                      )}

                      <form onSubmit={handleUpdateMaterial} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        
                        <div>
                          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '4px', color: 'var(--text-muted)' }}>Resource Title *</label>
                          <input 
                            type="text" required
                            value={editMaterialForm.title}
                            onChange={e => setEditMaterialForm({ ...editMaterialForm, title: e.target.value })}
                            style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', fontSize: '0.88rem' }}
                          />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                          <div>
                            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '4px', color: 'var(--text-muted)' }}>Resource Type</label>
                            <select
                              value={editMaterialForm.category}
                              onChange={e => setEditMaterialForm({ ...editMaterialForm, category: e.target.value })}
                              style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.95)', color: 'var(--text-main)', fontSize: '0.84rem', fontWeight: 700 }}
                            >
                              <option value="Lecture Slide">📊 Slide Presentation</option>
                              <option value="Recorded Class">🎥 Suggestive Video Link</option>
                              <option value="Lecture Note">📝 Handnote &amp; Handout</option>
                              <option value="Cloud Folder">☁️ OneDrive / Drive Folder</option>
                              <option value="PDF Worksheet">📄 PDF Worksheet</option>
                              <option value="Assignment">📋 Practice Assignment</option>
                            </select>
                          </div>

                          <div>
                            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '4px', color: 'var(--text-muted)' }}>Lecture #</label>
                            <input 
                              type="number" min="1" required
                              value={editMaterialForm.lectureNumber}
                              onChange={e => setEditMaterialForm({ ...editMaterialForm, lectureNumber: Number(e.target.value) })}
                              style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', fontSize: '0.88rem' }}
                            />
                          </div>
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '4px', color: 'var(--text-muted)' }}>Lecture Topic / Subtitle</label>
                          <input 
                            type="text"
                            placeholder="e.g. Grammar &amp; Tense Applications"
                            value={editMaterialForm.topic}
                            onChange={e => setEditMaterialForm({ ...editMaterialForm, topic: e.target.value })}
                            style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', fontSize: '0.88rem' }}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '4px', color: 'var(--text-muted)' }}>Resource Link URL *</label>
                          <input 
                            type="url" required
                            value={editMaterialForm.url}
                            onChange={e => setEditMaterialForm({ ...editMaterialForm, url: e.target.value })}
                            style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', fontSize: '0.88rem' }}
                          />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
                          <button 
                            type="button" 
                            onClick={() => setEditingMaterial(null)}
                            className="btn btn-secondary"
                            style={{ padding: '8px 18px', fontSize: '0.85rem' }}
                          >
                            Cancel
                          </button>
                          <button 
                            type="submit" 
                            className="btn btn-primary"
                            style={{ padding: '8px 22px', fontSize: '0.85rem', fontWeight: 800 }}
                          >
                            Save Changes
                          </button>
                        </div>

                      </form>
                    </div>
                  </div>
                )}

              </div>
            )}

            {/* ==========================================
                8. ATTENDANCE LOGS & MARKING TAB
               ========================================== */}
            {activeTab === 'attendance' && (
              <div>
                {user.role === 'admin' ? (
                  /* ===== ADMIN ATTENDANCE TRACKER ===== */
                  <div>
                    {/* Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
                          <div style={{ padding: '8px', background: 'linear-gradient(135deg,#22C55E,#16A34A)', borderRadius: '12px', display: 'flex' }}>
                            <CheckSquare size={20} style={{ color: '#fff' }} />
                          </div>
                          <h3 style={{ fontSize: '1.5rem', fontWeight: 900, margin: 0 }}>Attendance Tracker</h3>
                        </div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0 }}>
                          Track lecture-by-lecture student &amp; teacher attendance across all batches.
                        </p>
                      </div>
                      <button onClick={fetchAllAttendanceReports} className="btn btn-secondary" style={{ padding: '10px 20px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px', borderRadius: 'var(--radius-md)' }}>
                        <Zap size={15} /> Refresh
                      </button>
                    </div>

                    {/* Global Metric Cards */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '28px' }}>
                      {[
                        { label: 'Sessions Recorded', value: allAttendanceLogs.length, unit: 'total', color: '#3B82F6', icon: <CheckSquare size={20} /> },
                        { label: 'Total Presences', value: allAttendanceLogs.reduce((a, l) => a + (l.records?.filter(r => r.status === 'Present').length || 0), 0), unit: 'students', color: '#22C55E', icon: <Users size={20} /> },
                        { label: 'Courses Active', value: coursesList.length, unit: 'programs', color: '#A855F7', icon: <BookOpen size={20} /> },
                        { label: 'Batches Tracked', value: batches.length, unit: 'batches', color: '#EAB308', icon: <Layers size={20} /> },
                      ].map((card, i) => (
                        <div key={i} className="glass-panel" style={{ padding: '18px 20px', borderRadius: 'var(--radius-xl)', borderTop: `3px solid ${card.color}`, display: 'flex', alignItems: 'center', gap: '14px' }}>
                          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: `${card.color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: card.color, flexShrink: 0 }}>
                            {card.icon}
                          </div>
                          <div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '2px' }}>{card.label}</div>
                            <div style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--text-main)', lineHeight: 1 }}>
                              {card.value} <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>{card.unit}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* 3-Step Selector Panel */}
                    <div className="glass-panel" style={{ padding: '20px 24px', borderRadius: 'var(--radius-xl)', marginBottom: '24px', border: '1px solid var(--border-color)' }}>
                      <div style={{ fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-muted)', marginBottom: '14px' }}>Select a Batch to View Attendance</div>
                      <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'flex-end' }}>

                        {/* Step 1: Course */}
                        <div style={{ flex: '1', minWidth: '180px' }}>
                          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '6px' }}>① Course</label>
                          <select
                            value={atCourse}
                            onChange={e => { setAtCourse(e.target.value); setAtBatchStatus('all'); setAtBatch(null); setAtExpandedRow(null); }}
                            style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: atCourse !== 'all' ? '1px solid rgba(59,130,246,0.5)' : '1px solid var(--border-color)', background: 'rgba(7,10,19,0.95)', color: 'var(--text-main)', fontSize: '0.86rem', fontWeight: 600 }}
                          >
                            <option value="all">— Select a Course —</option>
                            {(coursesList || []).filter(c => c.price > 0 && !c.isTestModule).map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
                          </select>
                        </div>

                        {/* Step 2: Batch Status */}
                        <div style={{ flex: '1', minWidth: '160px' }}>
                          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: atCourse !== 'all' ? 'var(--text-muted)' : 'rgba(255,255,255,0.2)', marginBottom: '6px' }}>② Batch Status</label>
                          <select
                            value={atBatchStatus}
                            onChange={e => { setAtBatchStatus(e.target.value); setAtBatch(null); setAtExpandedRow(null); }}
                            disabled={atCourse === 'all'}
                            style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: atBatchStatus !== 'all' ? '1px solid rgba(168,85,247,0.5)' : '1px solid var(--border-color)', background: 'rgba(7,10,19,0.95)', color: atCourse === 'all' ? 'var(--text-muted)' : 'var(--text-main)', fontSize: '0.86rem', fontWeight: 600, opacity: atCourse === 'all' ? 0.4 : 1, cursor: atCourse === 'all' ? 'not-allowed' : 'pointer' }}
                          >
                            <option value="all">— Active &amp; Completed —</option>
                            <option value="active">🟢 Active Batches</option>
                            <option value="completed">✅ Completed Batches</option>
                          </select>
                        </div>

                        {/* Step 3: Batch */}
                        <div style={{ flex: '1', minWidth: '180px' }}>
                          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: atCourse !== 'all' ? 'var(--text-muted)' : 'rgba(255,255,255,0.2)', marginBottom: '6px' }}>③ Batch</label>
                          <select
                            value={atBatch?._id || ''}
                            onChange={e => { const b = batches.find(x => x._id === e.target.value); setAtBatch(b || null); setAtExpandedRow(null); }}
                            disabled={atCourse === 'all'}
                            style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: atBatch ? '1px solid rgba(34,197,94,0.5)' : '1px solid var(--border-color)', background: 'rgba(7,10,19,0.95)', color: atCourse === 'all' ? 'var(--text-muted)' : 'var(--text-main)', fontSize: '0.86rem', fontWeight: 600, opacity: atCourse === 'all' ? 0.4 : 1, cursor: atCourse === 'all' ? 'not-allowed' : 'pointer' }}
                          >
                            <option value="">— Select a Batch —</option>
                            {batches
                              .filter(b => {
                                const courseMatch = (b.course?._id || b.course) === atCourse;
                                const courseObj = (coursesList || []).find(c => String(c._id) === String(b.course?._id || b.course));
                                const totalClasses = courseObj?.lecturesCount || b.course?.lecturesCount || b.totalClasses || 24;
                                const batchLogs = allAttendanceLogs.filter(l => (l.batch?._id || l.batch) === b._id);
                                const isDone = batchLogs.length >= totalClasses;
                                if (atBatchStatus === 'active') return courseMatch && !isDone;
                                if (atBatchStatus === 'completed') return courseMatch && isDone;
                                return courseMatch;
                              })
                              .map(b => <option key={b._id} value={b._id}>{b.name}</option>)
                            }
                          </select>
                        </div>

                        {/* Clear */}
                        {(atCourse !== 'all' || atBatch) && (
                          <button
                            onClick={() => { setAtCourse('all'); setAtBatchStatus('all'); setAtBatch(null); setAtExpandedRow(null); }}
                            style={{ padding: '10px 16px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.08)', color: '#EF4444', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}
                          >
                            ✕ Clear
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Detail section — only when batch selected */}
                    {!atBatch ? (
                      <div style={{ padding: '48px 24px', textAlign: 'center', background: 'rgba(255,255,255,0.015)', borderRadius: 'var(--radius-xl)', border: '1px dashed rgba(255,255,255,0.1)' }}>
                        <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: 'rgba(34,197,94,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                          <CheckSquare size={26} style={{ color: '#22C55E' }} />
                        </div>
                        <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '6px' }}>Select a Course, Status &amp; Batch above</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', maxWidth: '400px', margin: '0 auto' }}>
                          Choose a course first, filter by batch status, then pick a batch to see its complete lecture-by-lecture attendance records.
                        </div>
                      </div>
                    ) : (() => {
                      const batchLogs = allAttendanceLogs
                        .filter(l => (l.batch?._id || l.batch) === atBatch._id)
                        .sort((a, b) => (a.lectureNumber || 0) - (b.lectureNumber || 0));

                      const courseObj = (coursesList || []).find(c => String(c._id) === String(atBatch.course?._id || atBatch.course));
                      const totalLectures = courseObj?.lecturesCount || atBatch.course?.lecturesCount || atBatch.totalClasses || 24;
                      const heldCount = batchLogs.length;
                      const progressPct = Math.min(100, Math.round((heldCount / totalLectures) * 100));
                      const totalPresent = batchLogs.reduce((s, l) => s + (l.records?.filter(r => r.status === 'Present').length || 0), 0);
                      const totalStudents = batchLogs.length > 0 ? (batchLogs[0].records?.length || 0) : 0;
                      const avgTurnout = heldCount > 0 ? Math.round((batchLogs.reduce((s, l) => {
                        const t = l.records?.length || 1;
                        const p = l.records?.filter(r => r.status === 'Present').length || 0;
                        return s + (p / t);
                      }, 0) / heldCount) * 100) : 0;
                      const teacherPresentCount = batchLogs.filter(l => l.teacherStatus === 'Present' || (!l.teacherStatus && l.markedBy)).length;
                      const teacherPct = heldCount > 0 ? Math.round((teacherPresentCount / heldCount) * 100) : 0;

                      return (
                        <div>
                          {/* Batch Summary Banner */}
                          <div className="glass-panel" style={{ padding: '20px 24px', borderRadius: 'var(--radius-xl)', marginBottom: '20px', display: 'flex', flexWrap: 'wrap', gap: '24px', alignItems: 'center', borderLeft: '4px solid #22C55E' }}>
                            <div style={{ flex: 1, minWidth: '200px' }}>
                              <div style={{ fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.5px' }}>Selected Batch</div>
                              <div style={{ fontSize: '1.2rem', fontWeight: 900, color: 'var(--text-main)', marginTop: '2px' }}>{atBatch.name}</div>
                              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                                Instructor: <strong style={{ color: 'var(--text-light)' }}>{atBatch.teacher?.name || 'N/A'}</strong>
                              </div>
                            </div>
                            {/* Mini stats */}
                            {[
                              { label: 'Lectures Held', value: `${heldCount}/${totalLectures}`, color: '#3B82F6' },
                              { label: 'Avg Turnout', value: `${avgTurnout}%`, color: avgTurnout >= 75 ? '#22C55E' : '#EF4444' },
                              { label: 'Teacher Present', value: `${teacherPct}%`, color: teacherPct >= 90 ? '#22C55E' : '#EAB308' },
                            ].map((s, i) => (
                              <div key={i} style={{ textAlign: 'center', minWidth: '100px' }}>
                                <div style={{ fontSize: '1.5rem', fontWeight: 900, color: s.color }}>{s.value}</div>
                                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>{s.label}</div>
                              </div>
                            ))}
                            {/* Progress bar */}
                            <div style={{ flex: '0 0 180px' }}>
                              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, marginBottom: '6px' }}>BATCH PROGRESS</div>
                              <div style={{ height: '8px', background: 'rgba(255,255,255,0.08)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                                <div style={{ width: `${progressPct}%`, height: '100%', background: progressPct >= 100 ? 'linear-gradient(90deg,#F59E0B,#D97706)' : 'linear-gradient(90deg,#22C55E,#10B981)', borderRadius: 'var(--radius-full)', transition: 'width 0.4s' }} />
                              </div>
                              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px', textAlign: 'right' }}>{progressPct}%</div>
                            </div>
                          </div>

                          {/* Lecture-by-Lecture Table */}
                          {batchLogs.length === 0 ? (
                            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.01)', borderRadius: 'var(--radius-xl)', border: '1px dashed rgba(255,255,255,0.08)' }}>
                              <BookOpen size={28} style={{ opacity: 0.25, marginBottom: '10px' }} />
                              <div>No attendance sessions recorded for this batch yet.</div>
                            </div>
                          ) : (
                            <div style={{ borderRadius: 'var(--radius-xl)', overflow: 'hidden', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.02)' }}>
                              <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', minWidth: '750px', borderCollapse: 'collapse', fontSize: '0.83rem', textAlign: 'left', tableLayout: 'fixed' }}>
                                  <colgroup>
                                    <col style={{ width: '80px' }} />
                                    <col style={{ width: '140px' }} />
                                    <col style={{ width: '160px' }} />
                                    <col style={{ width: '90px' }} />
                                    <col style={{ width: '90px' }} />
                                    <col style={{ width: '90px' }} />
                                    <col style={{ width: '100px' }} />
                                  </colgroup>
                                  <thead>
                                    <tr style={{ background: 'rgba(34,197,94,0.07)', borderBottom: '1px solid var(--border-color)' }}>
                                      {[
                                        { label: 'Lecture #', align: 'center' },
                                        { label: 'Date', align: 'left' },
                                        { label: 'Teacher', align: 'left' },
                                        { label: 'Present', align: 'center' },
                                        { label: 'Absent', align: 'center' },
                                        { label: 'Late', align: 'center' },
                                        { label: 'Turnout %', align: 'center' },
                                      ].map(h => (
                                        <th key={h.label} style={{ padding: '11px 14px', fontWeight: 800, color: 'var(--text-muted)', fontSize: '0.71rem', textTransform: 'uppercase', letterSpacing: '0.5px', whiteSpace: 'nowrap', textAlign: h.align }}>{h.label}</th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {batchLogs.map((log, idx) => {
                                      const present = log.records?.filter(r => r.status === 'Present').length || 0;
                                      const absent = log.records?.filter(r => r.status === 'Absent').length || 0;
                                      const late = log.records?.filter(r => r.status === 'Late').length || 0;
                                      const total = log.records?.length || 0;
                                      const turnout = total > 0 ? Math.round((present / total) * 100) : 0;
                                      const dateStr = log.date ? new Date(log.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) : '—';
                                      const isExpanded = atExpandedRow === log._id;

                                      return (
                                        <React.Fragment key={log._id}>
                                          {/* Main row */}
                                          <tr
                                            onClick={() => setAtExpandedRow(isExpanded ? null : log._id)}
                                            style={{ borderBottom: isExpanded ? 'none' : '1px solid rgba(255,255,255,0.04)', background: isExpanded ? 'rgba(34,197,94,0.05)' : idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.012)', cursor: 'pointer', transition: 'background 0.15s' }}
                                          >
                                            <td style={{ padding: '11px 14px', textAlign: 'center' }}>
                                              <span style={{ fontWeight: 900, color: '#3B82F6', fontSize: '0.92rem' }}>#{log.lectureNumber || idx + 1}</span>
                                            </td>
                                            <td style={{ padding: '11px 14px', whiteSpace: 'nowrap', fontSize: '0.81rem', color: 'var(--text-light)', fontWeight: 600 }}>{dateStr}</td>
                                            <td style={{ padding: '11px 14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '0.82rem', color: 'var(--text-main)', fontWeight: 700 }}>
                                              {log.markedBy?.name || atBatch.teacher?.name || 'N/A'}
                                            </td>
                                            <td style={{ padding: '11px 14px', textAlign: 'center', fontWeight: 800, color: '#22C55E', fontSize: '0.9rem' }}>{present}</td>
                                            <td style={{ padding: '11px 14px', textAlign: 'center', fontWeight: 800, color: '#EF4444', fontSize: '0.9rem' }}>{absent}</td>
                                            <td style={{ padding: '11px 14px', textAlign: 'center', fontWeight: 800, color: '#EAB308', fontSize: '0.9rem' }}>{late}</td>
                                            <td style={{ padding: '11px 14px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                                              <span style={{ fontWeight: 900, fontSize: '0.88rem', color: turnout >= 75 ? '#22C55E' : turnout >= 50 ? '#EAB308' : '#EF4444' }}>{total > 0 ? `${turnout}%` : '—'}</span>
                                            </td>
                                          </tr>
                                          {/* Expanded student roster */}
                                          {isExpanded && log.records && log.records.length > 0 && (
                                            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                                              <td colSpan={7} style={{ padding: '0 14px 14px 40px', background: 'rgba(34,197,94,0.03)' }}>
                                                <div style={{ fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '10px', letterSpacing: '0.5px' }}>
                                                  Student Roster — Lecture #{log.lectureNumber || idx + 1}
                                                </div>
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                                  {log.records.map((rec, ri) => {
                                                    const statusColor = rec.status === 'Present' ? '#22C55E' : rec.status === 'Late' ? '#EAB308' : '#EF4444';
                                                    const statusBg = rec.status === 'Present' ? 'rgba(34,197,94,0.1)' : rec.status === 'Late' ? 'rgba(234,179,8,0.1)' : 'rgba(239,68,68,0.1)';
                                                    return (
                                                      <div key={ri} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '5px 10px', borderRadius: 'var(--radius-md)', background: statusBg, border: `1px solid ${statusColor}33` }}>
                                                        <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: `${statusColor}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 900, color: statusColor }}>
                                                          {(rec.student?.name || 'S').charAt(0).toUpperCase()}
                                                        </div>
                                                        <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-main)' }}>{rec.student?.name || 'Student'}</span>
                                                        <span style={{ fontSize: '0.68rem', fontWeight: 800, color: statusColor }}>{rec.status}</span>
                                                      </div>
                                                    );
                                                  })}
                                                </div>
                                              </td>
                                            </tr>
                                          )}
                                        </React.Fragment>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                ) : user.role === 'student' ? (() => {
                  // Find all batches assigned to this student
                  const studentBatches = (batches || []).filter(b => {
                    if (!b) return false;
                    const studentIds = (b.students || []).map(s => String(s && typeof s === 'object' ? (s._id || s) : s));
                    const isEnrolledCourse = user && user.enrolledCourses && user.enrolledCourses.some(c => {
                      if (!c) return false;
                      const cId = String(typeof c === 'object' ? (c._id || c) : c);
                      const bCourseId = String(typeof b.course === 'object' && b.course ? (b.course._id || b.course) : b.course);
                      return cId === bCourseId;
                    });
                    return (user && user._id && studentIds.includes(String(user._id))) || isEnrolledCourse;
                  });

                  if (studentBatches.length === 0) {
                    return (
                      <div>
                        <div style={{ marginBottom: '24px' }}>
                          <h3 style={{ fontSize: '1.5rem', fontWeight: 900, margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <CheckSquare style={{ color: 'var(--secondary-color)' }} /> My Attendance History
                          </h3>
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', margin: '4px 0 0 0' }}>
                            Track your class attendance records and lecture attendance sheets.
                          </p>
                        </div>
                        <div className="glass-panel" style={{ padding: '54px 24px', textAlign: 'center', borderRadius: 'var(--radius-xl)' }}>
                          <CheckSquare size={48} style={{ color: 'var(--text-muted)', marginBottom: '16px', opacity: 0.4 }} />
                          <h4 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 8px 0', color: 'var(--text-main)' }}>You are not assigned to any batch</h4>
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', maxWidth: '480px', margin: '0 auto' }}>
                            You are not currently assigned to any active batch cohort. Please contact your course coordinator or administrator to get assigned to a batch.
                          </p>
                        </div>
                      </div>
                    );
                  }

                  // Selected batch logic
                  const currentBatchId = selectedStudentAttendanceBatchId || (studentBatches[0] && studentBatches[0]._id) || '';
                  const selectedBatchObj = studentBatches.find(b => b && String(b._id) === String(currentBatchId)) || studentBatches[0] || {};

                  // Filter attendance records for selected batch
                  const selectedBatchLogs = (myAttendance || []).filter(log => {
                    if (!log) return false;
                    if (log.batchId && selectedBatchObj._id) return String(log.batchId) === String(selectedBatchObj._id);
                    return log.batchName && selectedBatchObj.name && log.batchName === selectedBatchObj.name;
                  });

                  const totalClassesConducted = selectedBatchLogs.length;
                  const presentCount = selectedBatchLogs.filter(l => l.status === 'Present').length;
                  const absentCount = selectedBatchLogs.filter(l => l.status === 'Absent').length;
                  const turnoutPct = totalClassesConducted > 0 ? Math.round((presentCount / totalClassesConducted) * 100) : 100;

                  const statusBadgeColor = turnoutPct >= 90 ? '#22C55E' : turnoutPct >= 75 ? '#3B82F6' : '#EF4444';
                  const statusBadgeText = turnoutPct >= 90 ? '🌟 Excellent Standing' : turnoutPct >= 75 ? '👍 Good Attendance' : '⚠️ Low Attendance';

                  return (
                    <div>
                      {/* Header Bar */}
                      <div style={{ marginBottom: '24px' }}>
                        <h3 style={{ fontSize: '1.5rem', fontWeight: 900, margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <CheckSquare style={{ color: 'var(--secondary-color)' }} /> My Attendance History
                        </h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', margin: '4px 0 0 0' }}>
                          Select an assigned batch cohort below to view your lecture attendance sheet and performance metrics.
                        </p>
                      </div>

                      {/* Batch Cohort Selector Box - Compact */}
                      <div className="attendance-batch-bar" style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                          <div style={{ padding: '6px', background: 'rgba(34, 197, 94, 0.15)', borderRadius: 'var(--radius-sm)', color: 'var(--secondary-color)' }}>
                            <Layers size={16} />
                          </div>
                          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--secondary-color)', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>Batch:</span>
                        </div>
                        <select
                          className="attendance-batch-selector"
                          value={currentBatchId}
                          onChange={e => setSelectedStudentAttendanceBatchId(e.target.value)}
                          style={{
                            flex: 1, minWidth: 0, padding: '8px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)',
                            background: 'rgba(7,10,19,0.95)', color: 'var(--text-main)', fontSize: '0.9rem', fontWeight: 700, cursor: 'pointer',
                            width: '100%', maxWidth: '100%', boxSizing: 'border-box'
                          }}
                        >
                          {studentBatches.map(b => (
                            <option key={b._id} value={b._id}>
                              {b.name} — {b.course?.title || 'Academic Program'}
                            </option>
                          ))}
                        </select>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', flexShrink: 0 }}>
                          👨‍🏫 {selectedBatchObj.teacher?.name || 'Instructor'}
                        </span>
                      </div>

                      {/* Attendance Stats Cards Grid */}
                      <div className="attendance-stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '20px' }}>
                        <div className="glass-panel attendance-stat-card" style={{ padding: '14px 16px', borderRadius: 'var(--radius-lg)', borderTop: `3px solid ${statusBadgeColor}` }}>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Turnout</span>
                          <div style={{ fontSize: '1.5rem', fontWeight: 900, color: statusBadgeColor, lineHeight: 1 }}>{turnoutPct}%</div>
                          <span style={{ fontSize: '0.65rem', fontWeight: 800, color: statusBadgeColor, display: 'inline-block', marginTop: '4px' }}>{statusBadgeText}</span>
                        </div>

                        <div className="glass-panel attendance-stat-card" style={{ padding: '14px 16px', borderRadius: 'var(--radius-lg)', borderTop: '3px solid #3B82F6' }}>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Attended</span>
                          <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#3B82F6', lineHeight: 1 }}>{presentCount}<span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>/{totalClassesConducted}</span></div>
                          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block', marginTop: '4px' }}>Sessions</span>
                        </div>

                        <div className="glass-panel attendance-stat-card" style={{ padding: '14px 16px', borderRadius: 'var(--radius-lg)', borderTop: '3px solid #EF4444' }}>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Missed</span>
                          <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#EF4444', lineHeight: 1 }}>{absentCount}</div>
                          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block', marginTop: '4px' }}>Absences</span>
                        </div>
                      </div>

                      {/* Attendance Sheet List Table */}
                      <div className="glass-panel" style={{ padding: '24px', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-color)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', borderBottom: '1px solid var(--border-color)', paddingBottom: '14px' }}>
                          <h4 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>
                            📋 Attendance Sheet — {selectedBatchObj.name}
                          </h4>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                            {totalClassesConducted} Session {totalClassesConducted === 1 ? 'Record' : 'Records'}
                          </span>
                        </div>

                        {totalClassesConducted === 0 ? (
                          <div style={{ textAlign: 'center', padding: '36px 16px', color: 'var(--text-muted)' }}>
                            <Calendar size={36} style={{ opacity: 0.4, marginBottom: '10px' }} />
                            <h5 style={{ fontSize: '1rem', fontWeight: 800, margin: '0 0 4px 0', color: 'var(--text-main)' }}>No Attendance Logs Yet</h5>
                            <p style={{ fontSize: '0.82rem', margin: 0 }}>No lecture attendance sheets have been recorded for this batch by the instructor yet.</p>
                          </div>
                        ) : (
                          <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                              <thead>
                                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                                  <th style={{ padding: '12px 16px' }}>Lecture / Date</th>
                                  <th style={{ padding: '12px 16px' }}>Batch Cohort</th>
                                  <th style={{ padding: '12px 16px', textAlign: 'center' }}>Attendance Status</th>
                                </tr>
                              </thead>
                              <tbody>
                                {selectedBatchLogs.map((log, idx) => {
                                  const isPresent = log.status === 'Present';
                                  const isLate = log.status === 'Late';
                                  const pillBg = isPresent ? 'rgba(34, 197, 94, 0.15)' : isLate ? 'rgba(234, 179, 8, 0.15)' : 'rgba(239, 68, 68, 0.15)';
                                  const pillColor = isPresent ? '#22C55E' : isLate ? '#EAB308' : '#EF4444';
                                  const pillBorder = isPresent ? 'rgba(34, 197, 94, 0.3)' : isLate ? 'rgba(234, 179, 8, 0.3)' : 'rgba(239, 68, 68, 0.3)';

                                  return (
                                    <tr key={log._id || idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                                      <td style={{ padding: '14px 16px', fontWeight: 700, color: 'var(--text-main)' }}>
                                        📖 Session #{totalClassesConducted - idx} — {formatDateSafe(log.date)}
                                      </td>
                                      <td style={{ padding: '14px 16px', color: 'var(--text-muted)' }}>
                                        {log.batchName || selectedBatchObj.name}
                                      </td>
                                      <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                                        <span style={{ padding: '4px 12px', borderRadius: 'var(--radius-full)', fontSize: '0.78rem', fontWeight: 800, background: pillBg, color: pillColor, border: `1px solid ${pillBorder}` }}>
                                          {isPresent ? '✓ Present' : isLate ? '⏳ Late' : '✕ Absent'}
                                        </span>
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })() : (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
                      <div>
                        <h3 style={{ fontSize: '1.4rem', fontWeight: 900, margin: '0 0 4px 0' }}>Batch Attendance Marking Matrix</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0 }}>
                          Select an assigned batch cohort and lecture session to view and mark attendance records.
                        </p>
                      </div>
                    </div>
                    
                    {(batches || []).length === 0 ? (
                      <div className="glass-panel" style={{ padding: '48px 24px', textAlign: 'center', color: 'var(--text-muted)', borderRadius: 'var(--radius-xl)' }}>
                        <CheckSquare size={36} style={{ opacity: 0.3, marginBottom: '12px' }} />
                        <div style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '6px' }}>
                          No batch assigned yet by the coordinator
                        </div>
                        <div style={{ fontSize: '0.83rem', opacity: 0.7, maxWidth: '420px', margin: '0 auto' }}>
                          Please contact your academic administrator or coordinator to be assigned to a course cohort before marking attendance.
                        </div>
                      </div>
                    ) : (
                      <div className="glass-panel" style={{ padding: '28px', borderRadius: 'var(--radius-xl)' }}>
                        
                        {/* Step 1 & Step 2 Controls: Select Batch & Select Lecture Session */}
                        {(() => {
                          const safeBatches = batches || [];
                          const safeLogs = batchAttendanceLogs || [];
                          const currentBatch = safeBatches.find(b => String(b._id) === String(selectedBatchForAttendance));
                          const courseObj = (coursesList || []).find(c => String(c._id) === String(currentBatch?.course?._id || currentBatch?.course)) || {};
                          const totalClasses = courseObj.lecturesCount || currentBatch?.course?.lecturesCount || currentBatch?.totalClasses || 24;
                          const conductedCount = safeLogs.length;

                          return (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '28px' }}>
                              
                              {/* Step 1: Select Batch */}
                              <div>
                                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 800, marginBottom: '6px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                  1. Select Batch Cohort *
                                </label>
                                <select 
                                  value={selectedBatchForAttendance} 
                                  onChange={e => setSelectedBatchForAttendance(e.target.value)}
                                  style={{ width: '100%', padding: '12px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.95)', color: 'var(--text-main)', fontSize: '0.92rem', fontWeight: 700 }}
                                >
                                  <option value="">-- Step 1: Select Assigned Batch --</option>
                                  {safeBatches.map(b => <option key={b._id} value={b._id}>🏷️ {b.name}</option>)}
                                </select>
                              </div>

                              {/* Step 2: Select Lecture Session */}
                              <div>
                                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 800, marginBottom: '6px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                  2. Select Date / Lecture Session *
                                </label>
                                <select 
                                  value={selectedLectureSessionId}
                                  onChange={e => handleSelectLectureSession(e.target.value)}
                                  disabled={!selectedBatchForAttendance}
                                  style={{ width: '100%', padding: '12px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.95)', color: 'var(--text-main)', fontSize: '0.92rem', fontWeight: 700, opacity: !selectedBatchForAttendance ? 0.5 : 1 }}
                                >
                                  <option value="">-- Step 2: Select Lecture Session --</option>
                                  <option value="new">
                                    {currentBatch?.classStatus === 'Live'
                                      ? `🔴 Active Live Lecture (Lecture #${currentBatch?.currentLectureNumber || 1})`
                                      : `✨ + Conduct New Lecture (Lecture #${currentBatch?.currentLectureNumber || (conductedCount + 1)} of ${totalClasses})`}
                                  </option>

                                  {conductedCount > 0 && (
                                    <optgroup label="📋 Previously Recorded Attendance Sheets (Edit)">
                                      {safeLogs.map((log, idx) => {
                                        const lectureNum = conductedCount - idx;
                                        const presentCount = (log.records || []).filter(r => r.status === 'Present').length;
                                        const dateStr = formatDateSafe(log.date);
                                        return (
                                          <option key={log._id} value={log._id}>
                                            📅 Lecture #{lectureNum} - {dateStr} ({presentCount} Present)
                                          </option>
                                        );
                                      })}
                                    </optgroup>
                                  )}
                                </select>
                              </div>

                            </div>
                          );
                        })()}

                        {attendanceMsg && (
                          <p style={{ color: attendanceMsg.includes('success') || attendanceMsg.includes('saved') ? '#22C55E' : '#3B82F6', marginBottom: '20px', padding: '12px 16px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', fontWeight: 700, fontSize: '0.88rem' }}>
                            {attendanceMsg}
                          </p>
                        )}

                        {/* EMPTY STATE 1: NO BATCH SELECTED */}
                        {!selectedBatchForAttendance ? (
                          <div style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted)', border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-xl)', background: 'rgba(255,255,255,0.01)' }}>
                            <CheckSquare size={40} style={{ color: '#3B82F6', opacity: 0.6, marginBottom: '12px' }} />
                            <h4 style={{ margin: '0 0 6px 0', fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)' }}>Step 1: Select a Batch Cohort</h4>
                            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>Choose an assigned batch cohort from the dropdown above to view session options.</p>
                          </div>
                        ) : !selectedLectureSessionId ? (
                          /* EMPTY STATE 2: BATCH SELECTED, BUT NO LECTURE SESSION SELECTED */
                          <div style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted)', border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-xl)', background: 'rgba(255,255,255,0.01)' }}>
                            <Calendar size={40} style={{ color: '#22C55E', opacity: 0.6, marginBottom: '12px' }} />
                            <h4 style={{ margin: '0 0 6px 0', fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)' }}>Step 2: Select Date / Lecture Session</h4>
                            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>Select <strong>+ Conduct New Lecture</strong> or choose a previously recorded lecture date to load the attendance sheet.</p>
                          </div>
                        ) : (
                          /* ATTENDANCE SHEET LOADED FOR SELECTED BATCH & LECTURE SESSION */
                          <form onSubmit={handleMarkAttendanceSubmit}>
                            {(() => {
                              const curB = batches.find(b => b._id === selectedBatchForAttendance);
                              const studentList = (curB?.students || []).filter(Boolean);
                              
                              // Calculate present / absent stats
                              const totalStudents = studentList.length;
                              const presentCount = studentList.filter(st => {
                                const stId = st._id || st;
                                return (attendanceRecords[stId] || 'Present') === 'Present';
                              }).length;
                              const absentCount = totalStudents - presentCount;
                              const turnoutPct = totalStudents > 0 ? Math.round((presentCount / totalStudents) * 100) : 0;

                              return (
                                <div>
                                  {/* Mode Banner & Quick Action Header */}
                                  <div style={{
                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px',
                                    background: selectedLectureSessionId === 'new' ? 'rgba(34, 197, 94, 0.08)' : 'rgba(245, 158, 11, 0.08)',
                                    border: selectedLectureSessionId === 'new' ? '1px solid rgba(34, 197, 94, 0.25)' : '1px solid rgba(245, 158, 11, 0.25)',
                                    padding: '16px 20px', borderRadius: 'var(--radius-lg)', marginBottom: '24px'
                                  }}>
                                    <div>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '4px' }}>
                                        <span style={{
                                          fontSize: '0.75rem', fontWeight: 900, padding: '3px 10px', borderRadius: 'var(--radius-full)',
                                          background: selectedLectureSessionId === 'new' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                                          color: selectedLectureSessionId === 'new' ? 'var(--secondary-color)' : 'var(--cta-color)'
                                        }}>
                                          {selectedLectureSessionId === 'new' ? '✨ NEW LECTURE ATTENDANCE SHEET' : '✏️ EDITING RECORDED ATTENDANCE'}
                                        </span>
                                        <span style={{ fontSize: '1rem', fontWeight: 900, color: 'var(--text-main)' }}>
                                          {selectedLectureSessionId === 'new'
                                            ? `Conducting Lecture #${(batchAttendanceLogs || []).length + 1} (${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })})`
                                            : `Editing Session (${formatDateSafe(((batchAttendanceLogs || []).find(l => String(l._id) === String(selectedLectureSessionId)) || {}).date)})`}
                                        </span>
                                      </div>
                                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                                        {selectedLectureSessionId === 'new' ? 'Defaulted to Present. Mark absentees and click submit.' : 'Update student statuses and click save below.'}
                                      </span>
                                    </div>

                                    {/* Stats & Quick Bulk Actions */}
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                                      <div style={{ display: 'flex', gap: '8px', fontSize: '0.78rem', fontWeight: 800 }}>
                                        <span style={{ background: 'rgba(34, 197, 94, 0.15)', color: '#22C55E', padding: '4px 10px', borderRadius: 'var(--radius-full)', border: '1px solid rgba(34,197,94,0.3)' }}>
                                          ✓ {presentCount} Present
                                        </span>
                                        <span style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444', padding: '4px 10px', borderRadius: 'var(--radius-full)', border: '1px solid rgba(239,68,68,0.3)' }}>
                                          ✕ {absentCount} Absent
                                        </span>
                                        <span style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#3B82F6', padding: '4px 10px', borderRadius: 'var(--radius-full)', border: '1px solid rgba(59,130,246,0.3)' }}>
                                          {turnoutPct}% Turnout
                                        </span>
                                      </div>

                                      <div style={{ display: 'flex', gap: '6px' }}>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const allP = {};
                                            studentList.forEach(st => { allP[st._id || st] = 'Present'; });
                                            setAttendanceRecords(allP);
                                          }}
                                          style={{ padding: '5px 10px', fontSize: '0.72rem', fontWeight: 800, borderRadius: 'var(--radius-sm)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-main)', border: '1px solid var(--border-color)', cursor: 'pointer' }}
                                        >
                                          Mark All Present
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const allA = {};
                                            studentList.forEach(st => { allA[st._id || st] = 'Absent'; });
                                            setAttendanceRecords(allA);
                                          }}
                                          style={{ padding: '5px 10px', fontSize: '0.72rem', fontWeight: 800, borderRadius: 'var(--radius-sm)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-main)', border: '1px solid var(--border-color)', cursor: 'pointer' }}
                                        >
                                          Mark All Absent
                                        </button>
                                      </div>
                                    </div>
                                  </div>

                                  {/* REDESIGNED SLEEK ATTENDANCE SHEET TABLE */}
                                  <div style={{ overflowX: 'auto', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-xl)', background: 'rgba(7,10,19,0.85)', marginBottom: '24px' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                                      <thead>
                                        <tr style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                                          <th style={{ padding: '14px 20px', whiteSpace: 'nowrap' }}>Student Name</th>
                                          <th style={{ padding: '14px 20px', whiteSpace: 'nowrap' }}>Roll Number / ID</th>
                                          <th style={{ padding: '14px 20px', textAlign: 'center', whiteSpace: 'nowrap' }}>Attendance Marking Status</th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {studentList.map((st, idx) => {
                                          const stId = String(st._id || st);
                                          const stName = st.name || 'Student';
                                          const stEmail = st.email || 'N/A';
                                          const stRoll = st.rollNumber || `NOVA-10${idx + 1}`;
                                          const initial = (stName || 'S').charAt(0).toUpperCase();
                                          const currentStatus = attendanceRecords[stId] || 'Present';

                                          return (
                                            <tr key={stId} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.2s ease' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                              <td style={{ padding: '14px 20px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                  <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'linear-gradient(135deg, rgba(59,130,246,0.3), rgba(37,99,235,0.15))', color: '#60A5FA', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 900, border: '1px solid rgba(96,165,250,0.3)', flexShrink: 0 }}>
                                                    {initial}
                                                  </div>
                                                  <div>
                                                    <span style={{ fontWeight: 800, color: 'var(--text-main)', fontSize: '0.92rem', display: 'block' }}>{stName}</span>
                                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{stEmail}</span>
                                                  </div>
                                                </div>
                                              </td>

                                              <td style={{ padding: '14px 20px' }}>
                                                <span style={{ padding: '4px 10px', borderRadius: 'var(--radius-sm)', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-main)', fontSize: '0.8rem', fontWeight: 800, fontFamily: 'monospace' }}>
                                                  {stRoll}
                                                </span>
                                              </td>

                                              <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                                                <div style={{ display: 'inline-flex', gap: '10px', alignItems: 'center', justifyContent: 'center' }}>
                                                  <button
                                                    type="button"
                                                    onClick={() => setAttendanceRecords({ ...attendanceRecords, [stId]: 'Present' })}
                                                    style={{
                                                      padding: '8px 20px',
                                                      borderRadius: 'var(--radius-md)',
                                                      fontWeight: 800,
                                                      fontSize: '0.84rem',
                                                      cursor: 'pointer',
                                                      border: currentStatus === 'Present' ? '1.5px solid #22C55E' : '1px solid rgba(255,255,255,0.1)',
                                                      background: currentStatus === 'Present' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(255, 255, 255, 0.02)',
                                                      color: currentStatus === 'Present' ? '#22C55E' : 'var(--text-muted)',
                                                      boxShadow: currentStatus === 'Present' ? '0 0 12px rgba(34, 197, 94, 0.3)' : 'none',
                                                      transition: 'all var(--transition-fast)'
                                                    }}
                                                  >
                                                    ✓ Present
                                                  </button>

                                                  <button
                                                    type="button"
                                                    onClick={() => setAttendanceRecords({ ...attendanceRecords, [stId]: 'Absent' })}
                                                    style={{
                                                      padding: '8px 20px',
                                                      borderRadius: 'var(--radius-md)',
                                                      fontWeight: 800,
                                                      fontSize: '0.84rem',
                                                      cursor: 'pointer',
                                                      border: currentStatus === 'Absent' ? '1.5px solid #EF4444' : '1px solid rgba(255,255,255,0.1)',
                                                      background: currentStatus === 'Absent' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(255, 255, 255, 0.02)',
                                                      color: currentStatus === 'Absent' ? '#EF4444' : 'var(--text-muted)',
                                                      boxShadow: currentStatus === 'Absent' ? '0 0 12px rgba(239, 68, 68, 0.3)' : 'none',
                                                      transition: 'all var(--transition-fast)'
                                                    }}
                                                  >
                                                    ✕ Absent
                                                  </button>
                                                </div>
                                              </td>
                                            </tr>
                                          );
                                        })}
                                      </tbody>
                                    </table>
                                  </div>

                                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                    <button type="submit" className="btn btn-primary" style={{ padding: '12px 28px', fontWeight: 800, fontSize: '0.92rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                      <CheckCircle2 size={18} />
                                      {selectedLectureSessionId === 'new' ? 'Submit New Lecture Attendance' : 'Save & Update Lecture Attendance'}
                                    </button>
                                  </div>
                                </div>
                              );
                            })()}
                          </form>
                        )}
                      </div>
                    )}
                  </div>
              )}
            </div>
          )}

            {/* ==========================================
                9. ANNOUNCEMENTS TAB
               ========================================== */}
            {activeTab === 'announcements' && (
              <div>
                <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '24px' }}>Announcements Feed</h3>

                {user.role !== 'student' && (
                  <div className="glass-panel" style={{ padding: '28px', borderRadius: 'var(--radius-xl)', marginBottom: '36px' }}>
                    <h4 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '16px' }}>
                      Post New Notice
                    </h4>
                    {announcementMsg && <p style={{ color: 'var(--secondary-color)', fontSize: '0.9rem', marginBottom: '12px', fontWeight: 600 }}>{announcementMsg}</p>}
                    
                    {user.role === 'teacher' && batches.length === 0 ? (
                      <div style={{ padding: '20px', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: 'var(--radius-md)', color: '#EF4444', fontSize: '0.86rem', fontWeight: 600 }}>
                        ⚠️ You have no assigned batches yet. You can only post announcements once a batch is assigned to you by the coordinator.
                      </div>
                    ) : (
                      <form onSubmit={handleCreateAnnouncement} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px' }}>
                          <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Target Audience *</label>
                            {user.role === 'teacher' ? (
                              <select 
                                disabled
                                value="student"
                                style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.95)', color: 'var(--text-main)', fontSize: '0.88rem', cursor: 'not-allowed' }}
                              >
                                <option value="student">🎓 Students</option>
                              </select>
                            ) : (
                              <select 
                                value={announcementForm.targetRole} 
                                onChange={e => setAnnouncementForm({ ...announcementForm, targetRole: e.target.value })}
                                style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)', fontSize: '0.88rem' }}
                              >
                                <option value="all">📢 Everyone (All Members)</option>
                                <option value="student">🎓 Students Only</option>
                                <option value="teacher">👨‍🏫 Instructors Only</option>
                              </select>
                            )}
                          </div>

                          <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Announcement Scope *</label>
                            <select 
                              value={announcementForm.scopeType || 'all'} 
                              onChange={e => setAnnouncementForm({ ...announcementForm, scopeType: e.target.value, course: '', batch: '' })}
                              style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)', fontSize: '0.88rem' }}
                            >
                              <option value="all">🌐 General Notice (All Courses & Batches)</option>
                              <option value="course">🎓 Course-Wise Announcement</option>
                              <option value="batch">👥 Batch-Wise Announcement</option>
                            </select>
                          </div>

                          {announcementForm.scopeType === 'course' && (
                            <div>
                              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Target Course *</label>
                              <select 
                                required
                                value={announcementForm.course} 
                                onChange={e => setAnnouncementForm({ ...announcementForm, course: e.target.value })}
                                style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--secondary-color)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)', fontSize: '0.88rem' }}
                              >
                                <option value="">-- Select Target Course --</option>
                                {(coursesList || []).filter(c => c.price > 0 && !c.isTestModule).map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
                              </select>
                            </div>
                          )}

                          {(announcementForm.scopeType === 'batch' || user.role === 'teacher') && (
                            <div>
                              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>
                                {user.role === 'teacher' ? 'Assigned Batch *' : 'Target Batch *'}
                              </label>
                              <select 
                                required
                                value={announcementForm.batch} 
                                onChange={e => setAnnouncementForm({ ...announcementForm, batch: e.target.value })}
                                style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--secondary-color)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)', fontSize: '0.88rem' }}
                              >
                                <option value="">-- Select Target Batch --</option>
                                {(batches || []).map(b => <option key={b._id} value={b._id}>{b.name}</option>)}
                              </select>
                            </div>
                          )}
                        </div>

                        <input 
                          type="text" required placeholder="Notice Title"
                          value={announcementForm.title} onChange={e => setAnnouncementForm({ ...announcementForm, title: e.target.value })}
                          style={{ padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                        />
                        <textarea 
                          required rows="3" placeholder="Notice Body..."
                          value={announcementForm.content} onChange={e => setAnnouncementForm({ ...announcementForm, content: e.target.value })}
                          style={{ padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                        ></textarea>
                        <button type="submit" className="btn btn-primary" style={{ padding: '10px 24px', fontWeight: 700, alignSelf: 'flex-start' }}>
                          Post Announcement
                        </button>
                      </form>
                    )}
                  </div>
                )}

                {/* Announcement Cards List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {announcements.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No active notices at this time.</p>
                  ) : (
                    announcements.map(notice => {
                      const postedById = notice.postedBy?._id || notice.postedBy;
                      const currentUserId = user._id || user.id;
                      const isOwner = postedById && (postedById.toString() === currentUserId.toString());
                      const isAdmin = user.role === 'admin';
                      const canModify = isAdmin || isOwner;

                      return (
                        <div key={notice._id} className="glass-panel" style={{ padding: '24px', borderRadius: 'var(--radius-lg)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <span style={{
                                fontSize: '0.72rem', fontWeight: 800, padding: '2px 9px', borderRadius: 'var(--radius-full)',
                                background: notice.targetRole === 'student' ? 'rgba(59, 130, 246, 0.15)' : notice.targetRole === 'teacher' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(34, 197, 94, 0.15)',
                                color: notice.targetRole === 'student' ? '#3B82F6' : notice.targetRole === 'teacher' ? 'var(--cta-color)' : 'var(--secondary-color)'
                              }}>
                                {notice.targetRole === 'student' ? '🎓 Students Only' : notice.targetRole === 'teacher' ? '👨‍🏫 Instructors Only' : '📢 Everyone'}
                              </span>
                              {notice.course?.title && (
                                <span style={{ fontSize: '0.75rem', color: '#3B82F6', background: 'rgba(59, 130, 246, 0.12)', padding: '2px 8px', borderRadius: '4px', border: '1px solid rgba(59, 130, 246, 0.25)', fontWeight: 600 }}>
                                  Course: {notice.course.title}
                                </span>
                              )}
                              {notice.batch?.name && (
                                <span style={{ fontSize: '0.75rem', color: 'var(--secondary-color)', background: 'rgba(34, 197, 94, 0.12)', padding: '2px 8px', borderRadius: '4px', border: '1px solid rgba(34, 197, 94, 0.25)', fontWeight: 600 }}>
                                  Batch: {notice.batch.name}
                                </span>
                              )}
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <span style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>
                                {new Date(notice.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                              </span>

                              {canModify && (
                                <div style={{ display: 'flex', gap: '6px' }}>
                                  <button
                                    onClick={() => handleEditAnnouncementClick(notice)}
                                    title="Edit Announcement"
                                    style={{
                                      padding: '4px 8px',
                                      borderRadius: 'var(--radius-sm)',
                                      background: 'rgba(59, 130, 246, 0.12)',
                                      border: '1px solid rgba(59, 130, 246, 0.3)',
                                      color: '#60a5fa',
                                      fontSize: '0.78rem',
                                      fontWeight: 600,
                                      cursor: 'pointer',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '4px'
                                    }}
                                  >
                                    <Edit size={13} /> Edit
                                  </button>
                                  <button
                                    onClick={() => handleDeleteAnnouncement(notice._id)}
                                    title="Delete Announcement"
                                    style={{
                                      padding: '4px 8px',
                                      borderRadius: 'var(--radius-sm)',
                                      background: 'rgba(239, 68, 68, 0.12)',
                                      border: '1px solid rgba(239, 68, 68, 0.3)',
                                      color: '#f87171',
                                      fontSize: '0.78rem',
                                      fontWeight: 600,
                                      cursor: 'pointer',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '4px'
                                    }}
                                  >
                                    <Trash2 size={13} /> Delete
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>

                          <h4 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '8px', color: 'var(--text-main)' }}>{notice.title}</h4>
                          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.6, whiteSpace: 'pre-line', margin: '0 0 12px 0' }}>{notice.content}</p>

                          <div style={{ fontSize: '0.78rem', color: 'var(--text-light)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <UserIcon size={12} /> Author: <strong style={{ color: 'var(--text-main)' }}>{notice.postedBy?.name || 'Academic Office'}</strong> ({notice.postedBy?.role || 'Staff'})
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Edit Announcement Modal */}
                {editingAnnouncement && (
                  <div style={{
                    position: 'fixed',
                    top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.75)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    padding: '20px'
                  }}>
                    <div className="glass-panel" style={{ width: '100%', maxWidth: '550px', padding: '28px', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-color)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                        <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800 }}>Edit Announcement</h3>
                        <button onClick={() => setEditingAnnouncement(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={20} /></button>
                      </div>

                      {editAnnouncementMsg && (
                        <div style={{ marginBottom: '14px', padding: '10px', borderRadius: 'var(--radius-sm)', background: 'rgba(34,197,94,0.1)', color: 'var(--secondary-color)', fontSize: '0.88rem' }}>
                          {editAnnouncementMsg}
                        </div>
                      )}

                      <form onSubmit={handleUpdateAnnouncement} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Title *</label>
                          <input 
                            type="text" required 
                            value={editingAnnouncement.title}
                            onChange={e => setEditingAnnouncement({ ...editingAnnouncement, title: e.target.value })}
                            style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Target Audience</label>
                          <select 
                            value={editingAnnouncement.targetRole}
                            onChange={e => setEditingAnnouncement({ ...editingAnnouncement, targetRole: e.target.value })}
                            style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.95)', color: 'var(--text-main)' }}
                          >
                            <option value="all">📢 Everyone</option>
                            <option value="student">🎓 Students Only</option>
                            <option value="teacher">👨‍🏫 Instructors Only</option>
                          </select>
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Notice Content *</label>
                          <textarea 
                            required rows="4"
                            value={editingAnnouncement.content}
                            onChange={e => setEditingAnnouncement({ ...editingAnnouncement, content: e.target.value })}
                            style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                          ></textarea>
                        </div>

                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '10px' }}>
                          <button type="button" onClick={() => setEditingAnnouncement(null)} className="btn btn-secondary" style={{ padding: '8px 16px' }}>
                            Cancel
                          </button>
                          <button type="submit" className="btn btn-primary" style={{ padding: '8px 20px', fontWeight: 700 }}>
                            Save Changes
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ==========================================
                10. COMPLAINTS MANAGEMENT TAB
               ========================================== */}
            {activeTab === 'complaints' && (
              <div>
                {user.role === 'student' ? (
                  /* ----------------------------------------------------
                      A. STUDENT COMPLAINTS SUBMISSION & LIST VIEW
                     ---------------------------------------------------- */
                  <div>
                    <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <AlertTriangle style={{ color: 'var(--cta-color)' }} /> Complaints & Platform Feedback Box
                    </h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '24px' }}>
                      Submit any issues, complaints against an instructor, UI/UX bugs, or suggestions directly to academic administration.
                    </p>

                    {/* Submit Complaint Box */}
                    <div className="glass-panel" style={{ padding: '28px', borderRadius: 'var(--radius-xl)', marginBottom: '36px' }}>
                      <h4 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '16px' }}>
                        ✍️ File a New Complaint
                      </h4>
                      {complaintMsg && (
                        <p style={{ color: complaintMsg.includes('successfully') ? '#22C55E' : 'var(--secondary-color)', fontSize: '0.9rem', marginBottom: '14px', fontWeight: 600, padding: '10px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255,255,255,0.08)' }}>
                          {complaintMsg}
                        </p>
                      )}

                      <form onSubmit={handleCreateComplaint} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                          <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Complaint Category *</label>
                            <select
                              value={complaintForm.category}
                              onChange={e => setComplaintForm({ ...complaintForm, category: e.target.value })}
                              style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)', fontSize: '0.88rem' }}
                            >
                              <option value="Against Instructor">👨‍🏫 Complaint Against Instructor</option>
                              <option value="UI/UX Bug">💻 UI / UX Bug or Platform Issue</option>
                              <option value="Course Content">📖 Course Content / Materials Query</option>
                              <option value="Platform Feedback">💡 General Platform Suggestion</option>
                              <option value="Other">❓ Other Matter</option>
                            </select>
                          </div>

                          <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Title / Subject *</label>
                            <input
                              type="text" required placeholder="e.g. Issue with Lecture #4 Stream / Audio"
                              value={complaintForm.title} onChange={e => setComplaintForm({ ...complaintForm, title: e.target.value })}
                              style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none' }}
                            />
                          </div>
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Detailed Explanation of Situation *</label>
                          <textarea
                            required rows="4" placeholder="Describe the situation, dates, error details, or instructor name clearly..."
                            value={complaintForm.description} onChange={e => setComplaintForm({ ...complaintForm, description: e.target.value })}
                            style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none' }}
                          ></textarea>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                          <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Proof Photo / Screenshot (Optional)</label>
                            <input
                              type="file" accept="image/*"
                              onChange={e => {
                                const file = e.target.files?.[0];
                                if (file) setComplaintImageFile(file);
                              }}
                              style={{ width: '100%', padding: '8px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', fontSize: '0.82rem' }}
                            />
                            {complaintImageFile && (
                              <small style={{ color: 'var(--secondary-color)', display: 'block', marginTop: '4px', fontSize: '0.75rem' }}>
                                Selected file: {complaintImageFile.name}
                              </small>
                            )}
                          </div>

                          <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Relevant URL / Link (Optional)</label>
                            <input
                              type="url" placeholder="https://..."
                              value={complaintForm.externalLink} onChange={e => setComplaintForm({ ...complaintForm, externalLink: e.target.value })}
                              style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none' }}
                            />
                          </div>
                        </div>

                        <button 
                          type="submit" 
                          disabled={isUploadingComplaintImage}
                          className="btn btn-cta" 
                          style={{ padding: '12px 28px', fontWeight: 800, alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: '8px' }}
                        >
                          {isUploadingComplaintImage ? <Loader2 size={18} className="spin" /> : <Send size={18} />}
                          {isUploadingComplaintImage ? 'Uploading Proof & Filing...' : 'Submit Complaint to Admin'}
                        </button>
                      </form>
                    </div>

                    {/* My Complaints History */}
                    <div>
                      <h4 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '16px' }}>
                        📋 My Filed Complaints ({complaints.length})
                      </h4>
                      {complaints.length === 0 ? (
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>You have not filed any complaints yet.</p>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                          {complaints.map(c => {
                            const statusColor = c.status === 'Resolved' ? '#22C55E' : c.status === 'Under Investigation' ? '#3B82F6' : '#F59E0B';
                            const statusBg = c.status === 'Resolved' ? 'rgba(34, 197, 94, 0.15)' : c.status === 'Under Investigation' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(245, 158, 11, 0.15)';
                            const statusBorder = c.status === 'Resolved' ? 'rgba(34, 197, 94, 0.3)' : c.status === 'Under Investigation' ? 'rgba(59, 130, 246, 0.3)' : 'rgba(245, 158, 11, 0.3)';

                            return (
                              <div key={c._id} className="glass-panel" style={{ padding: '24px', borderRadius: 'var(--radius-lg)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 800, padding: '3px 10px', borderRadius: 'var(--radius-full)', background: 'rgba(255,255,255,0.06)', color: 'var(--text-main)', border: '1px solid var(--border-color)' }}>
                                      {c.category}
                                    </span>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 800, padding: '3px 12px', borderRadius: 'var(--radius-full)', background: statusBg, color: statusColor, border: `1px solid ${statusBorder}` }}>
                                      Status: {c.status}
                                    </span>
                                  </div>
                                  <span style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>
                                    Filed: {new Date(c.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                  </span>
                                </div>

                                <h4 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>{c.title}</h4>
                                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.6, whiteSpace: 'pre-line', margin: '0 0 14px 0' }}>{c.description}</p>

                                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
                                  {c.proofImage && (
                                    <a href={resolveImageUrl(c.proofImage)} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: '#3B82F6', textDecoration: 'none', background: 'rgba(59,130,246,0.1)', padding: '6px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(59,130,246,0.2)' }}>
                                      <Eye size={14} /> View Uploaded Screenshot Proof
                                    </a>
                                  )}
                                  {c.externalLink && (
                                    <a href={c.externalLink} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--secondary-color)', textDecoration: 'none', background: 'rgba(34,197,94,0.1)', padding: '6px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(34,197,94,0.2)' }}>
                                      <ExternalLink size={14} /> {c.externalLink}
                                    </a>
                                  )}

                                  {c.status === 'Pending' && (
                                    <button
                                      onClick={() => setWithdrawComplaintConfirmId(c._id)}
                                      style={{
                                        marginLeft: 'auto',
                                        padding: '6px 14px',
                                        borderRadius: 'var(--radius-sm)',
                                        background: 'rgba(239, 68, 68, 0.12)',
                                        border: '1px solid rgba(239, 68, 68, 0.3)',
                                        color: '#F87171',
                                        fontSize: '0.8rem',
                                        fontWeight: 700,
                                        cursor: 'pointer',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px'
                                      }}
                                    >
                                      <Trash2 size={13} /> Withdraw Complaint
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  /* ----------------------------------------------------
                      B. ADMIN / COORDINATOR COMPLAINTS INBOX VIEW
                     ---------------------------------------------------- */
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
                      <div>
                        <h3 style={{ fontSize: '1.5rem', fontWeight: 900, margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <AlertTriangle style={{ color: 'var(--cta-color)' }} /> Student Complaints Inbox ({complaints.length})
                        </h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: '4px 0 0 0' }}>
                          Review student complaints, filter by status, course, or batch cohort, update investigation status, and manage records.
                        </p>
                      </div>
                    </div>

                    {/* Filter Bar */}
                    <div className="glass-panel" style={{ padding: '16px 20px', borderRadius: 'var(--radius-xl)', marginBottom: '24px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center', border: '1px solid var(--border-color)' }}>
                      
                      {/* Filter by Status */}
                      <div style={{ flex: '1 1 180px' }}>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '4px' }}>Filter Status</label>
                        <select
                          value={complaintFilterStatus}
                          onChange={e => setComplaintFilterStatus(e.target.value)}
                          style={{ width: '100%', padding: '9px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.95)', color: 'var(--text-main)', fontSize: '0.85rem', fontWeight: 600 }}
                        >
                          <option value="all">All Statuses ({complaints.length})</option>
                          <option value="Pending">🟡 Pending ({complaints.filter(c => c.status === 'Pending').length})</option>
                          <option value="Under Investigation">🔵 Under Investigation ({complaints.filter(c => c.status === 'Under Investigation').length})</option>
                          <option value="Resolved">🟢 Resolved ({complaints.filter(c => c.status === 'Resolved').length})</option>
                        </select>
                      </div>

                      {/* Filter by Course */}
                      <div style={{ flex: '1 1 200px' }}>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '4px' }}>Filter Course Program</label>
                        <select
                          value={complaintFilterCourse}
                          onChange={e => setComplaintFilterCourse(e.target.value)}
                          style={{ width: '100%', padding: '9px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.95)', color: 'var(--text-main)', fontSize: '0.85rem', fontWeight: 600 }}
                        >
                          <option value="all">All Course Programs</option>
                          {(coursesList || []).filter(c => c.price > 0 && !c.isTestModule).map(c => (
                            <option key={c._id} value={c._id}>{c.title}</option>
                          ))}
                        </select>
                      </div>

                      {/* Filter by Batch */}
                      <div style={{ flex: '1 1 200px' }}>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '4px' }}>Filter Batch Cohort</label>
                        <select
                          value={complaintFilterBatch}
                          onChange={e => setComplaintFilterBatch(e.target.value)}
                          style={{ width: '100%', padding: '9px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.95)', color: 'var(--text-main)', fontSize: '0.85rem', fontWeight: 600 }}
                        >
                          <option value="all">All Batches</option>
                          {(batches || []).map(b => (
                            <option key={b._id} value={b._id}>{b.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Filter Complaints List */}
                    {(() => {
                      const filteredComplaints = complaints.filter(c => {
                        // Filter Status
                        if (complaintFilterStatus !== 'all' && c.status !== complaintFilterStatus) return false;

                        // Filter Course
                        if (complaintFilterCourse !== 'all') {
                          const studentCourses = (c.student?.enrolledCourses || []).map(crs => String(typeof crs === 'object' && crs ? crs._id : crs));
                          if (!studentCourses.includes(String(complaintFilterCourse))) return false;
                        }

                        // Filter Batch
                        if (complaintFilterBatch !== 'all') {
                          const batchId = String(c.studentBatch?._id || '');
                          if (batchId !== String(complaintFilterBatch)) return false;
                        }

                        return true;
                      });

                      return (
                        <div>
                          {filteredComplaints.length === 0 ? (
                            <div className="glass-panel" style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)', borderRadius: 'var(--radius-xl)' }}>
                              <AlertTriangle size={32} style={{ opacity: 0.4, marginBottom: '8px' }} />
                              <p style={{ margin: 0, fontSize: '0.9rem' }}>No complaints matching the selected filters.</p>
                            </div>
                          ) : (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
                              {filteredComplaints.map(c => {
                                const statusColor = c.status === 'Resolved' ? '#22C55E' : c.status === 'Under Investigation' ? '#3B82F6' : '#F59E0B';
                                const statusBg = c.status === 'Resolved' ? 'rgba(34, 197, 94, 0.15)' : c.status === 'Under Investigation' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(245, 158, 11, 0.15)';
                                const statusBorder = c.status === 'Resolved' ? 'rgba(34, 197, 94, 0.3)' : c.status === 'Under Investigation' ? 'rgba(59, 130, 246, 0.3)' : 'rgba(245, 158, 11, 0.3)';

                                return (
                                  <div
                                    key={c._id}
                                    onClick={() => setSelectedComplaintDetail(c)}
                                    className="glass-panel"
                                    style={{
                                      padding: '20px',
                                      borderRadius: 'var(--radius-xl)',
                                      cursor: 'pointer',
                                      border: '1.5px solid var(--border-color)',
                                      transition: 'all var(--transition-fast)',
                                      display: 'flex',
                                      flexDirection: 'column',
                                      justifyContent: 'space-between',
                                      background: 'var(--bg-card)'
                                    }}
                                  >
                                    <div>
                                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                                        <span style={{ fontSize: '0.72rem', fontWeight: 800, padding: '2px 8px', borderRadius: 'var(--radius-full)', background: 'rgba(255,255,255,0.06)', color: 'var(--text-main)', border: '1px solid var(--border-color)' }}>
                                          {c.category}
                                        </span>
                                        <span style={{ fontSize: '0.72rem', fontWeight: 800, padding: '2px 10px', borderRadius: 'var(--radius-full)', background: statusBg, color: statusColor, border: `1px solid ${statusBorder}` }}>
                                          {c.status}
                                        </span>
                                      </div>

                                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '4px' }}>
                                        👤 <strong style={{ color: 'var(--text-main)' }}>{c.student?.name || 'Student Account'}</strong> filed a complaint:
                                      </div>

                                      <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--secondary-color)', marginBottom: '8px', lineHeight: 1.3 }}>
                                        {c.title}
                                      </h4>

                                      <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', lineHeight: 1.4 }}>
                                        {c.description}
                                      </p>
                                    </div>

                                    <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px', marginTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-light)' }}>
                                      <span>📅 {new Date(c.createdAt).toLocaleDateString()}</span>
                                      <span style={{ color: '#3B82F6', fontWeight: 700 }}>Inspect Details →</span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                )}
              </div>
            )}


            {/* ==========================================
                10. SALES & PAYMENTS TAB (STUDENT & ADMIN)
               ========================================== */}
            {activeTab === 'payments' && (
              <div>
                {/* ----------------------------------------------------
                    A. STUDENT VIEW: VIEW-ONLY COURSE PAYMENT TABLE
                   ---------------------------------------------------- */}
                {user.role === 'student' ? (() => {
                  const studentEnrolledRefs = user.enrolledCourses || [];
                  const enrolledCourseObjs = studentEnrolledRefs.map(cRef => {
                    if (typeof cRef === 'object' && cRef !== null) return cRef;
                    return (coursesList || []).find(c => String(c._id) === String(cRef));
                  }).filter(Boolean);

                  const totalPaidAmount = enrolledCourseObjs.reduce((sum, c) => {
                    const price = c.discountPercent > 0 ? Math.round(c.price * (1 - c.discountPercent / 100)) : c.price;
                    return sum + (price || 0);
                  }, 0);

                  return (
                    <div>
                      {/* Header Banner */}
                      <div className="glass-panel" style={{ padding: '20px 24px', borderRadius: 'var(--radius-xl)', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
                        <div>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(34, 197, 94, 0.12)', border: '1px solid rgba(34, 197, 94, 0.25)', padding: '3px 10px', borderRadius: 'var(--radius-full)', color: '#22C55E', fontSize: '0.74rem', fontWeight: 800, marginBottom: '6px' }}>
                            <ShieldCheck size={14} /> OFFICIAL TUITION RECEIPTS • VIEW ONLY
                          </div>
                          <h3 style={{ fontSize: '1.35rem', fontWeight: 900, margin: 0, color: 'var(--text-main)' }}>
                            My Course Enrollment Payments
                          </h3>
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem', margin: '4px 0 0 0' }}>
                            Verified tuition fee receipts for your active academic &amp; admission course programs.
                          </p>
                        </div>
                      </div>

                      {/* Stat Summary Cards - Symmetric 4-Card Grid */}
                      <div className="payments-stat-grid">
                        <div className="stat-widget-card" style={{ borderTop: '3px solid #22C55E', padding: '16px 18px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                            <span className="stat-lbl" style={{ margin: 0, fontSize: '0.76rem' }}>Enrolled Programs</span>
                            <div className="stat-icon-badge" style={{ background: 'rgba(34, 197, 94, 0.12)', color: '#22C55E', padding: '6px' }}>
                              <BookOpen size={16} />
                            </div>
                          </div>
                          <div className="stat-val" style={{ fontSize: '1.3rem' }}>{enrolledCourseObjs.length} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Courses</span></div>
                          <div className="stat-trend" style={{ color: '#22C55E', fontSize: '0.75rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <CheckCircle2 size={12} /> Verified Active Student
                          </div>
                        </div>

                        <div className="stat-widget-card" style={{ borderTop: '3px solid #3B82F6', padding: '16px 18px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                            <span className="stat-lbl" style={{ margin: 0, fontSize: '0.76rem' }}>Total Tuition Paid</span>
                            <div className="stat-icon-badge" style={{ background: 'rgba(59, 130, 246, 0.12)', color: '#3B82F6', padding: '6px' }}>
                              <CreditCard size={16} />
                            </div>
                          </div>
                          <div className="stat-val" style={{ fontSize: '1.3rem' }}>{totalPaidAmount.toLocaleString()} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>BDT</span></div>
                          <div className="stat-trend" style={{ color: '#3B82F6', fontSize: '0.75rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <CreditCard size={12} /> Full Fee Cleared
                          </div>
                        </div>

                        <div className="stat-widget-card" style={{ borderTop: '3px solid #EAB308', padding: '16px 18px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                            <span className="stat-lbl" style={{ margin: 0, fontSize: '0.76rem' }}>Payment Status Health</span>
                            <div className="stat-icon-badge" style={{ background: 'rgba(234, 179, 8, 0.12)', color: '#EAB308', padding: '6px' }}>
                              <ShieldCheck size={16} />
                            </div>
                          </div>
                          <div className="stat-val" style={{ fontSize: '1.3rem' }}>100%</div>
                          <div className="stat-trend" style={{ color: '#EAB308', fontSize: '0.75rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <CheckCircle2 size={12} /> Official Desk Verified
                          </div>
                        </div>

                        <div className="stat-widget-card" style={{ borderTop: '3px solid #A855F7', padding: '16px 18px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                            <span className="stat-lbl" style={{ margin: 0, fontSize: '0.76rem' }}>Portal Access</span>
                            <div className="stat-icon-badge" style={{ background: 'rgba(168, 85, 247, 0.12)', color: '#A855F7', padding: '6px' }}>
                              <Key size={16} />
                            </div>
                          </div>
                          <div className="stat-val" style={{ fontSize: '1.3rem', color: '#A855F7' }}>Active</div>
                          <div className="stat-trend" style={{ color: '#A855F7', fontSize: '0.75rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Key size={12} /> Verified Credentials
                          </div>
                        </div>
                      </div>

                      {/* View-Only Payment Table */}
                      <div className="glass-panel" style={{ padding: '20px', borderRadius: 'var(--radius-xl)' }}>
                        <h4 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '14px', color: 'var(--text-main)' }}>
                          Course Payment Receipts History
                        </h4>

                        {enrolledCourseObjs.length === 0 ? (
                          <div style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)' }}>
                            <CreditCard size={32} style={{ opacity: 0.3, marginBottom: '10px' }} />
                            <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>No Course Enrollment Payments Found</div>
                            <p style={{ fontSize: '0.82rem', maxWidth: '400px', margin: '0 auto 14px auto' }}>
                              You haven't enrolled in any paid course program yet. Enroll in a course to view your official tuition fee receipts here.
                            </p>
                            <button onClick={() => setActiveTab('courses')} className="btn btn-cta" style={{ padding: '8px 18px', fontSize: '0.82rem' }}>
                              Explore Course Programs
                            </button>
                          </div>
                        ) : (
                          <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.86rem' }}>
                              <thead>
                                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                  <th style={{ padding: '10px 12px' }}>Course Program</th>
                                  <th style={{ padding: '10px 12px' }}>Segment</th>
                                  <th style={{ padding: '10px 12px' }}>Tuition Fee</th>
                                  <th style={{ padding: '10px 12px' }}>Status</th>
                                  <th style={{ padding: '10px 12px' }}>Payment Desk</th>
                                  <th style={{ padding: '10px 12px', textAlign: 'right' }}>Receipt</th>
                                </tr>
                              </thead>
                              <tbody>
                                {enrolledCourseObjs.map((c, idx) => {
                                  const fee = c.discountPercent > 0 ? Math.round(c.price * (1 - c.discountPercent / 100)) : c.price;

                                  return (
                                    <tr key={c._id || idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', background: idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}>
                                      <td style={{ padding: '12px' }}>
                                        <div style={{ fontWeight: 800, color: 'var(--text-main)', fontSize: '0.88rem' }}>{c.title}</div>
                                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Duration: {c.duration || 'Full Course'}</div>
                                      </td>

                                      <td style={{ padding: '12px' }}>
                                        <span style={{ fontSize: '0.7rem', background: 'rgba(59, 130, 246, 0.15)', color: '#3B82F6', padding: '3px 9px', borderRadius: 'var(--radius-full)', fontWeight: 800 }}>
                                          {c.segment || 'Academics'}
                                        </span>
                                      </td>

                                      <td style={{ padding: '12px' }}>
                                        <div style={{ fontWeight: 900, color: '#22C55E', fontSize: '0.95rem' }}>
                                          {c.price === 0 ? 'FREE' : `${fee.toLocaleString()} BDT`}
                                        </div>
                                        {c.discountPercent > 0 && (
                                          <div style={{ fontSize: '0.7rem', color: '#EF4444', fontWeight: 700 }}>({c.discountPercent}% Discount)</div>
                                        )}
                                      </td>

                                      <td style={{ padding: '12px' }}>
                                        <span style={{ padding: '4px 10px', borderRadius: 'var(--radius-full)', fontSize: '0.73rem', fontWeight: 800, background: 'rgba(34,197,94,0.15)', color: '#22C55E', border: '1px solid rgba(34,197,94,0.3)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                          <CheckCircle2 size={12} /> Paid &amp; Verified
                                        </span>
                                      </td>

                                      <td style={{ padding: '12px', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                                        Direct Desk / WhatsApp
                                      </td>

                                      <td style={{ padding: '12px', textAlign: 'right' }}>
                                        <button 
                                          onClick={() => setSelectedReceiptCourse(c)}
                                          className="btn btn-secondary" 
                                          style={{ padding: '5px 12px', fontSize: '0.76rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                                        >
                                          <FileText size={13} style={{ color: 'var(--secondary-color)' }} /> View Receipt
                                        </button>
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>

                      {/* Official Tuition Receipt Modal Popup for Student */}
                      {selectedReceiptCourse && (
                        <div style={{ position: 'fixed', inset: 0, background: 'rgba(5, 7, 14, 0.88)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '20px' }}>
                          <div className="glass-panel" style={{ width: '100%', maxWidth: '500px', padding: '28px', borderRadius: 'var(--radius-xl)', border: '1px solid var(--secondary-color)', background: '#0D1426', boxShadow: '0 25px 50px rgba(0,0,0,0.8), var(--shadow-glow-emerald)', position: 'relative', color: '#FFF' }}>
                            <button onClick={() => setSelectedReceiptCourse(null)} style={{ position: 'absolute', top: '18px', right: '18px', background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: '50%', width: '30px', height: '30px', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <X size={16} />
                            </button>

                            <div style={{ textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '16px', marginBottom: '18px' }}>
                              <div style={{ fontSize: '1.3rem', fontWeight: 900, color: 'var(--secondary-color)', letterSpacing: '1px' }}>NOVA EDUCATION</div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700, marginTop: '2px' }}>Official Tuition Payment Receipt</div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '18px', fontSize: '0.82rem' }}>
                              <div>
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.73rem', display: 'block' }}>Student Name</span>
                                <strong style={{ color: '#FFF' }}>{user.name}</strong>
                              </div>
                              <div>
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.73rem', display: 'block' }}>Contact Phone</span>
                                <strong>{user.phoneNumber || 'N/A'}</strong>
                              </div>
                              <div>
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.73rem', display: 'block' }}>Receipt ID</span>
                                <strong style={{ fontFamily: 'monospace', color: '#3B82F6' }}>REC-{String(selectedReceiptCourse._id).slice(-6).toUpperCase()}</strong>
                              </div>
                              <div>
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.73rem', display: 'block' }}>Status</span>
                                <strong style={{ color: '#22C55E', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                                  <CheckCircle2 size={12} /> Paid &amp; Active
                                </strong>
                              </div>
                            </div>

                            <div style={{ background: 'rgba(7, 10, 19, 0.95)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 'var(--radius-md)', padding: '14px', marginBottom: '16px' }}>
                              <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 800, marginBottom: '6px' }}>Enrolled Program Summary</div>
                              <div style={{ fontSize: '1rem', fontWeight: 800, color: '#FFF', marginBottom: '2px' }}>{selectedReceiptCourse.title}</div>
                              <div style={{ fontSize: '0.78rem', color: 'var(--secondary-color)', fontWeight: 700, marginBottom: '10px' }}>Segment: {selectedReceiptCourse.segment || 'Academics'}</div>
                              
                              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed rgba(255,255,255,0.1)', paddingTop: '10px', marginTop: '8px' }}>
                                <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>Net Tuition Amount Paid:</span>
                                <strong style={{ fontSize: '1.1rem', color: '#22C55E', fontWeight: 900 }}>
                                  {(selectedReceiptCourse.discountPercent > 0 ? Math.round(selectedReceiptCourse.price * (1 - selectedReceiptCourse.discountPercent / 100)) : selectedReceiptCourse.price).toLocaleString()} BDT
                                </strong>
                              </div>
                            </div>

                            {/* Portal Login Credentials Box */}
                            <div style={{ background: 'rgba(59, 130, 246, 0.08)', border: '1px solid rgba(59, 130, 246, 0.25)', borderRadius: 'var(--radius-md)', padding: '12px 14px', marginBottom: '20px' }}>
                              <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: '#60A5FA', fontWeight: 800, marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <Key size={13} /> Student Portal Login Credentials
                              </div>
                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.8rem' }}>
                                <div>
                                  <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem', display: 'block' }}>Login Email ID</span>
                                  <strong style={{ color: '#FFF', wordBreak: 'break-all' }}>{user.email}</strong>
                                </div>
                                <div>
                                  <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem', display: 'block' }}>Account Password</span>
                                  <strong style={{ color: 'var(--secondary-color)' }}>{user.rawPassword || user.plainPassword || (user.phoneNumber ? `Phone Default (${user.phoneNumber})` : 'Registered Account Password')}</strong>
                                </div>
                              </div>
                            </div>

                            <button onClick={() => handleDownloadPdfReceipt(selectedReceiptCourse)} className="btn btn-primary" style={{ width: '100%', padding: '11px', fontWeight: 800, fontSize: '0.88rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                              <Download size={16} /> Download Official PDF Receipt
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })() : user.role === 'teacher' ? (() => {
                  /* ----------------------------------------------------
                      B. TEACHER VIEW: INSTRUCTOR PAYMENT LEDGER & STATS
                     ---------------------------------------------------- */
                  const totalReceived = payouts.reduce((sum, p) => sum + (p.amount || 0), 0);
                  const totalCount = payouts.length;
                  const latestPayout = payouts.length > 0 ? payouts[0] : null;

                  return (
                    <div>
                      {/* Header Banner */}
                      <div className="glass-panel" style={{ padding: '20px 24px', borderRadius: 'var(--radius-xl)', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
                        <div>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(34, 197, 94, 0.12)', border: '1px solid rgba(34, 197, 94, 0.25)', padding: '3px 10px', borderRadius: 'var(--radius-full)', color: '#22C55E', fontSize: '0.74rem', fontWeight: 800, marginBottom: '6px' }}>
                            <DollarSign size={14} /> INSTRUCTOR COMPENSATION RECEIPTS
                          </div>
                          <h3 style={{ fontSize: '1.35rem', fontWeight: 900, margin: 0, color: 'var(--text-main)' }}>
                            My Teacher Payment Ledger
                          </h3>
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem', margin: '4px 0 0 0' }}>
                            Track all class session payouts &amp; monthly compensation issued by Nova Administration.
                          </p>
                        </div>
                      </div>

                      {/* Stat Summary Widgets Grid */}
                      <div className="payments-stat-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
                        <div className="stat-widget-card" style={{ borderTop: '3px solid #22C55E', padding: '18px', background: 'rgba(13, 20, 38, 0.75)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                            <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-muted)' }}>Total Received Payments</span>
                            <div style={{ background: 'rgba(34, 197, 94, 0.12)', color: '#22C55E', padding: '6px', borderRadius: 'var(--radius-md)' }}>
                              <CreditCard size={18} />
                            </div>
                          </div>
                          <div style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--secondary-color)' }}>
                            ৳ {totalReceived.toLocaleString()} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>BDT</span>
                          </div>
                          <div style={{ color: '#22C55E', fontSize: '0.75rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <CheckCircle2 size={12} /> Total Verified Payouts
                          </div>
                        </div>

                        <div className="stat-widget-card" style={{ borderTop: '3px solid #3B82F6', padding: '18px', background: 'rgba(13, 20, 38, 0.75)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                            <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-muted)' }}>Total Payout Records</span>
                            <div style={{ background: 'rgba(59, 130, 246, 0.12)', color: '#3B82F6', padding: '6px', borderRadius: 'var(--radius-md)' }}>
                              <BookOpen size={18} />
                            </div>
                          </div>
                          <div style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--text-main)' }}>
                            {totalCount} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Records</span>
                          </div>
                          <div style={{ color: '#3B82F6', fontSize: '0.75rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <CheckCircle2 size={12} /> Issued Compensation Records
                          </div>
                        </div>

                        <div className="stat-widget-card" style={{ borderTop: '3px solid #F59E0B', padding: '18px', background: 'rgba(13, 20, 38, 0.75)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                            <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-muted)' }}>Latest Payment Received</span>
                            <div style={{ background: 'rgba(245, 158, 11, 0.12)', color: '#F59E0B', padding: '6px', borderRadius: 'var(--radius-md)' }}>
                              <Calendar size={18} />
                            </div>
                          </div>
                          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--cta-color)' }}>
                            {latestPayout ? `৳ ${latestPayout.amount.toLocaleString()} BDT` : 'N/A'}
                          </div>
                          <div style={{ color: '#F59E0B', fontSize: '0.75rem', marginTop: '4px' }}>
                            {latestPayout && (latestPayout.paidAt || latestPayout.createdAt)
                              ? new Date(latestPayout.paidAt || latestPayout.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
                              : 'No payment history yet'}
                          </div>
                        </div>
                      </div>

                      {/* Payout Receipts Table */}
                      <div className="glass-panel" style={{ padding: '24px', borderRadius: 'var(--radius-xl)', overflowX: 'auto' }}>
                        <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <DollarSign size={18} style={{ color: 'var(--secondary-color)' }} /> Issued Payout Records
                        </h4>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
                          <thead>
                            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.72rem', textTransform: 'uppercase', fontWeight: 800 }}>
                              <th style={{ padding: '12px' }}>Date &amp; Time</th>
                              <th style={{ padding: '12px' }}>Batch / Course</th>
                              <th style={{ padding: '12px' }}>Payment Mode &amp; Details</th>
                              <th style={{ padding: '12px' }}>Transaction Ref</th>
                              <th style={{ padding: '12px' }}>Amount (BDT)</th>
                              <th style={{ padding: '12px' }}>Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {payouts.length === 0 ? (
                              <tr>
                                <td colSpan={6} style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.88rem', fontStyle: 'italic' }}>
                                  No payment receipts recorded for your account yet.
                                </td>
                              </tr>
                            ) : (
                              payouts.map(p => {
                                const dateStr = p.paidAt || p.createdAt ? new Date(p.paidAt || p.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'N/A';
                                const batchName = p.batch?.name || (p.course?.title ? `${p.course.title}` : 'General Payout');
                                
                                return (
                                  <tr key={p._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                                    <td style={{ padding: '14px 12px', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-main)' }}>
                                      {dateStr}
                                    </td>
                                    <td style={{ padding: '14px 12px', fontWeight: 700, color: 'var(--secondary-color)' }}>
                                      {batchName}
                                    </td>
                                    <td style={{ padding: '14px 12px' }}>
                                      <div style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '0.85rem' }}>
                                        {p.payoutType === 'Monthly' ? `Monthly Payout (${p.monthYear || 'Month'})` : `Per Class - Lecture #${p.lectureNumber || 1}`}
                                      </div>
                                      {p.lectureTopic && (
                                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                                          Topic: {p.lectureTopic}
                                        </div>
                                      )}
                                      {p.adminNotes && (
                                        <div style={{ fontSize: '0.74rem', color: 'rgba(255,255,255,0.5)', fontStyle: 'italic', marginTop: '2px' }}>
                                          Note: {p.adminNotes}
                                        </div>
                                      )}
                                    </td>
                                    <td style={{ padding: '14px 12px', fontFamily: 'monospace', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                                      {p.transactionId || 'PAYOUT-' + p._id.substring(0, 8)}
                                    </td>
                                    <td style={{ padding: '14px 12px', fontWeight: 900, fontSize: '0.95rem', color: 'var(--secondary-color)' }}>
                                      ৳ {p.amount ? p.amount.toLocaleString() : 0}
                                    </td>
                                    <td style={{ padding: '14px 12px' }}>
                                      <span style={{
                                        padding: '4px 10px',
                                        borderRadius: 'var(--radius-full)',
                                        fontSize: '0.74rem',
                                        fontWeight: 800,
                                        background: 'rgba(34,197,94,0.15)',
                                        color: 'var(--secondary-color)',
                                        border: '1px solid rgba(34,197,94,0.3)',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '4px'
                                      }}>
                                        <CheckCircle2 size={12} /> Issued &amp; Paid
                                      </span>
                                    </td>
                                  </tr>
                                );
                              })
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })() : (() => {
                  /* ----------------------------------------------------
                      C. ADMIN VIEW: STUDENT PAYMENTS & TEACHER PAYOUTS
                     ---------------------------------------------------- */
                  const allPaidCourses = (coursesList || []).filter(c => c.price > 0 && !c.isTestModule);

                  // Filter students by selected course and search query
                  const enrolledStudentsList = (users || []).filter(u => {
                    if (u.role !== 'student') return false;

                    // Course Filter
                    if (adminPaymentCourseFilter !== 'all') {
                      const cId = String(adminPaymentCourseFilter);
                      const inEnrolledArr = Array.isArray(u.enrolledCourses) && u.enrolledCourses.some(c => String(typeof c === 'object' && c ? c._id : c) === cId);
                      const inCourseId = u.courseId && String(u.courseId) === cId;
                      const inBatchCourse = (batches || []).some(b => {
                        if (!b) return false;
                        const bCourseId = String(typeof b.course === 'object' && b.course ? b.course._id : b.course);
                        if (bCourseId !== cId) return false;
                        return (b.students || []).some(s => String(typeof s === 'object' && s ? s._id : s) === String(u._id));
                      });
                      if (!inEnrolledArr && !inCourseId && !inBatchCourse) return false;
                    }

                    // Search Query Filter
                    if (adminPaymentSearch.trim()) {
                      const q = adminPaymentSearch.toLowerCase();
                      const nameMatch = u.name && u.name.toLowerCase().includes(q);
                      const phoneMatch = u.phoneNumber && u.phoneNumber.toLowerCase().includes(q);
                      const rollMatch = u.rollNumber && u.rollNumber.toLowerCase().includes(q);
                      const emailMatch = u.email && u.email.toLowerCase().includes(q);
                      if (!nameMatch && !phoneMatch && !rollMatch && !emailMatch) return false;
                    }

                    return true;
                  });

                  // Calculate Total Revenue for current course selection
                  const totalRevenueCollected = enrolledStudentsList.reduce((sum, st) => {
                    const stCourses = (st.enrolledCourses || []).map(cRef => typeof cRef === 'object' && cRef ? cRef : (coursesList || []).find(c => String(c._id) === String(cRef))).filter(Boolean);
                    if (stCourses.length > 0) {
                      const stSum = stCourses.reduce((s, c) => {
                        if (adminPaymentCourseFilter !== 'all' && String(c._id) !== String(adminPaymentCourseFilter)) return s;
                        const price = c.discountPercent > 0 ? Math.round(c.price * (1 - c.discountPercent / 100)) : c.price;
                        return s + (price || 0);
                      }, 0);
                      return sum + stSum;
                    }
                    if (adminPaymentCourseFilter !== 'all') {
                      const targetC = allPaidCourses.find(c => String(c._id) === String(adminPaymentCourseFilter));
                      if (targetC) {
                        const price = targetC.discountPercent > 0 ? Math.round(targetC.price * (1 - targetC.discountPercent / 100)) : targetC.price;
                        return sum + price;
                      }
                    }
                    return sum + 5000;
                  }, 0);

                  const estimatedNetProfit = Math.round(totalRevenueCollected * 0.82);

                  return (
                    <div>
                      {/* Sub-Tab Navigation Header (Student Payments vs Teacher Payouts) */}
                      <div className="glass-panel" style={{ padding: '16px 20px', borderRadius: 'var(--radius-xl)', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
                        <div style={{ display: 'flex', gap: '10px' }}>
                          <button 
                            type="button" 
                            onClick={() => setAdminPaymentSubTab('students')}
                            className={`btn ${adminPaymentSubTab === 'students' ? 'btn-primary' : 'btn-secondary'}`}
                            style={{ padding: '8px 18px', fontSize: '0.85rem', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                          >
                            <CreditCard size={16} /> Student Payments ({enrolledStudentsList.length})
                          </button>
                          <button 
                            type="button" 
                            onClick={() => setAdminPaymentSubTab('teachers')}
                            className={`btn ${adminPaymentSubTab === 'teachers' ? 'btn-primary' : 'btn-secondary'}`}
                            style={{ padding: '8px 18px', fontSize: '0.85rem', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                          >
                            <UserCheck size={16} /> Teacher Payouts ({users.filter(u => u.role === 'teacher').length})
                          </button>
                        </div>
                      </div>

                      {/* TAB VIEW 1: STUDENT PAYMENTS */}
                      {adminPaymentSubTab === 'students' && (
                        <div>
                          {/* Search & Course Filter Controls */}
                          <div className="glass-panel" style={{ padding: '16px 20px', borderRadius: 'var(--radius-xl)', marginBottom: '20px', display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
                              <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                              <input 
                                type="text" 
                                placeholder="Search student name, phone, or roll number..." 
                                value={adminPaymentSearch}
                                onChange={e => setAdminPaymentSearch(e.target.value)}
                                style={{ width: '100%', padding: '9px 12px 9px 36px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', fontSize: '0.84rem' }}
                              />
                            </div>

                            <select 
                              value={adminPaymentCourseFilter}
                              onChange={e => setAdminPaymentCourseFilter(e.target.value)}
                              style={{ padding: '9px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)', fontSize: '0.84rem' }}
                            >
                              <option value="all">All Academic &amp; Admission Courses</option>
                              {allPaidCourses.map(c => (
                                <option key={c._id} value={c._id}>{c.title}</option>
                              ))}
                            </select>
                          </div>

                          {/* Stat Summary Widget Cards */}
                          <div className="payments-stat-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
                            <div className="stat-widget-card" style={{ borderTop: '3px solid #22C55E', padding: '16px 18px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                                <span className="stat-lbl" style={{ margin: 0, fontSize: '0.76rem' }}>Enrolled Students</span>
                                <div className="stat-icon-badge" style={{ background: 'rgba(34, 197, 94, 0.12)', color: '#22C55E', padding: '6px' }}>
                                  <Users size={16} />
                                </div>
                              </div>
                              <div className="stat-val" style={{ fontSize: '1.3rem' }}>{enrolledStudentsList.length} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Students</span></div>
                              <div className="stat-trend" style={{ color: '#22C55E', fontSize: '0.75rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <CheckCircle2 size={12} /> Active Registrations
                              </div>
                            </div>

                            <div className="stat-widget-card" style={{ borderTop: '3px solid #3B82F6', padding: '16px 18px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                                <span className="stat-lbl" style={{ margin: 0, fontSize: '0.76rem' }}>Total Tuition Revenue</span>
                                <div className="stat-icon-badge" style={{ background: 'rgba(59, 130, 246, 0.12)', color: '#3B82F6', padding: '6px' }}>
                                  <CreditCard size={16} />
                                </div>
                              </div>
                              <div className="stat-val" style={{ fontSize: '1.3rem' }}>{totalRevenueCollected.toLocaleString()} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>BDT</span></div>
                              <div className="stat-trend" style={{ color: '#3B82F6', fontSize: '0.75rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <CreditCard size={12} /> Tuition Revenue
                              </div>
                            </div>

                            <div className="stat-widget-card" style={{ borderTop: '3px solid #A855F7', padding: '16px 18px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                                <span className="stat-lbl" style={{ margin: 0, fontSize: '0.76rem' }}>Estimated Profit</span>
                                <div className="stat-icon-badge" style={{ background: 'rgba(168, 85, 247, 0.12)', color: '#A855F7', padding: '6px' }}>
                                  <DollarSign size={16} />
                                </div>
                              </div>
                              <div className="stat-val" style={{ fontSize: '1.3rem' }}>{estimatedNetProfit.toLocaleString()} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>BDT</span></div>
                              <div className="stat-trend" style={{ color: '#A855F7', fontSize: '0.75rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <DollarSign size={12} /> Net Platform Revenue
                              </div>
                            </div>
                          </div>

                          {/* Student Payments List Table */}
                          <div className="glass-panel" style={{ padding: '20px', borderRadius: 'var(--radius-xl)' }}>
                            <h4 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '14px', color: 'var(--text-main)' }}>
                              Registered Student Payments List ({enrolledStudentsList.length})
                            </h4>

                            {enrolledStudentsList.length === 0 ? (
                              <div style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                <Users size={32} style={{ opacity: 0.3, marginBottom: '10px' }} />
                                <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>No Student Payment Records</div>
                                <p style={{ fontSize: '0.82rem', maxWidth: '400px', margin: '0 auto' }}>
                                  No registered student payments found for the selected course filter.
                                </p>
                              </div>
                            ) : (
                              <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.86rem' }}>
                                  <thead>
                                    <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                      <th style={{ padding: '10px 12px' }}>Student Profile</th>
                                      <th style={{ padding: '10px 12px' }}>Academic Level</th>
                                      <th style={{ padding: '10px 12px' }}>Enrolled Course</th>
                                      <th style={{ padding: '10px 12px' }}>Fee Amount Paid</th>
                                      <th style={{ padding: '10px 12px' }}>Payment Status</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {enrolledStudentsList.map((st, idx) => {
                                      const stCourses = (st.enrolledCourses || []).map(cRef => typeof cRef === 'object' && cRef ? cRef : (coursesList || []).find(c => String(c._id) === String(cRef))).filter(Boolean);
                                      const primaryCourse = stCourses.length > 0 ? stCourses[0] : (allPaidCourses.find(c => String(c._id) === String(adminPaymentCourseFilter)) || allPaidCourses[0]);
                                      const totalFeeAmount = stCourses.length > 0 
                                         ? stCourses.reduce((sum, c) => sum + (c.discountPercent > 0 ? Math.round(c.price * (1 - c.discountPercent / 100)) : (c.price || 0)), 0)
                                         : (primaryCourse ? (primaryCourse.discountPercent > 0 ? Math.round(primaryCourse.price * (1 - primaryCourse.discountPercent / 100)) : primaryCourse.price) : 5000);

                                      return (
                                        <tr key={st._id || idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', background: idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}>
                                          <td style={{ padding: '12px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                              {renderUserAvatar(st, 34)}
                                              <div>
                                                <div style={{ fontWeight: 800, color: 'var(--text-main)', fontSize: '0.88rem' }}>{st.name}</div>
                                                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                  <Phone size={11} /> {st.phoneNumber || st.email || 'N/A'}
                                                </div>
                                              </div>
                                            </div>
                                          </td>
                                          <td style={{ padding: '12px' }}>
                                            <span style={{ fontSize: '0.76rem', color: 'var(--text-main)', fontWeight: 600 }}>
                                              {st.academicCategory || 'SSC/HSC'}
                                            </span>
                                          </td>
                                          <td style={{ padding: '12px' }}>
                                            {stCourses.length > 0 ? (
                                              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                                {stCourses.map(c => (
                                                  <div key={c._id} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                    <span style={{ fontWeight: 800, color: 'var(--text-main)', fontSize: '0.82rem' }}>{c.title}</span>
                                                    <span style={{ fontSize: '0.68rem', color: '#3B82F6', fontWeight: 700, background: 'rgba(59,130,246,0.1)', padding: '2px 6px', borderRadius: '4px' }}>{c.segment || 'Course'}</span>
                                                  </div>
                                                ))}
                                              </div>
                                            ) : (
                                              <div>
                                                <div style={{ fontWeight: 800, color: 'var(--text-main)', fontSize: '0.86rem' }}>
                                                  {primaryCourse?.title || 'Selected Course Program'}
                                                </div>
                                                <span style={{ fontSize: '0.7rem', color: '#3B82F6', fontWeight: 700 }}>
                                                  {primaryCourse?.segment || 'Academics'}
                                                </span>
                                              </div>
                                            )}
                                          </td>
                                          <td style={{ padding: '12px' }}>
                                            <div style={{ fontWeight: 900, color: '#22C55E', fontSize: '0.95rem' }}>
                                              {totalFeeAmount.toLocaleString()} BDT
                                            </div>
                                          </td>
                                          <td style={{ padding: '12px' }}>
                                            <span style={{ padding: '4px 10px', borderRadius: 'var(--radius-full)', fontSize: '0.73rem', fontWeight: 800, background: 'rgba(34,197,94,0.15)', color: '#22C55E', border: '1px solid rgba(34,197,94,0.3)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                              <CheckCircle2 size={12} /> Paid &amp; Verified
                                            </span>
                                          </td>
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* TAB VIEW 2: TEACHER PAYOUTS (TILES & FILTERS GRID) */}
                      {adminPaymentSubTab === 'teachers' && (() => {
                        const filteredTeachersForPayout = (users || []).filter(u => {
                          if (u.role !== 'teacher') return false;

                          if (payoutSearchQuery.trim()) {
                            const q = payoutSearchQuery.toLowerCase();
                            const nameMatch = u.name && u.name.toLowerCase().includes(q);
                            const phoneMatch = u.phoneNumber && u.phoneNumber.toLowerCase().includes(q);
                            if (!nameMatch && !phoneMatch) return false;
                          }

                          const teacherBatches = (batches || []).filter(b => {
                            if (!b) return false;
                            const tList = b.teachers || (b.teacher ? [b.teacher] : []);
                            return tList.some(t => String(typeof t === 'object' && t ? t._id : t) === String(u._id));
                          });

                          if (payoutAssignmentFilter === 'assigned' && teacherBatches.length === 0) return false;
                          if (payoutAssignmentFilter === 'unassigned' && teacherBatches.length > 0) return false;

                          if (payoutCourseFilter !== 'all') {
                            const hasCourse = teacherBatches.some(b => {
                              const bCourseId = String(typeof b.course === 'object' && b.course ? b.course._id : b.course);
                              return bCourseId === String(payoutCourseFilter);
                            });
                            if (!hasCourse) return false;
                          }

                          if (payoutBatchFilter !== 'all') {
                            const hasBatch = teacherBatches.some(b => String(b._id) === String(payoutBatchFilter));
                            if (!hasBatch) return false;
                          }

                          return true;
                        });

                        return (
                          <div>
                            {/* Search & Filter Controls Bar */}
                            <div className="glass-panel" style={{ padding: '18px 20px', borderRadius: 'var(--radius-xl)', marginBottom: '20px', display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', justifyContent: 'space-between' }}>
                              <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
                                <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                <input 
                                  type="text" 
                                  placeholder="Search teacher by name or phone..." 
                                  value={payoutSearchQuery}
                                  onChange={e => setPayoutSearchQuery(e.target.value)}
                                  style={{ width: '100%', padding: '9px 12px 9px 36px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', fontSize: '0.84rem' }}
                                />
                              </div>

                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                                <select 
                                  value={payoutAssignmentFilter}
                                  onChange={e => setPayoutAssignmentFilter(e.target.value)}
                                  style={{ padding: '9px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)', fontSize: '0.84rem' }}
                                >
                                  <option value="all">All Teachers ({users.filter(u => u.role === 'teacher').length})</option>
                                  <option value="assigned">Assigned to Batches</option>
                                  <option value="unassigned">Unassigned Teachers</option>
                                </select>

                                <select 
                                  value={payoutCourseFilter}
                                  onChange={e => setPayoutCourseFilter(e.target.value)}
                                  style={{ padding: '9px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)', fontSize: '0.84rem' }}
                                >
                                  <option value="all">All Courses</option>
                                  {(coursesList || []).map(c => (
                                    <option key={c._id} value={c._id}>{c.title}</option>
                                  ))}
                                </select>

                                <select 
                                  value={payoutBatchFilter}
                                  onChange={e => setPayoutBatchFilter(e.target.value)}
                                  style={{ padding: '9px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)', fontSize: '0.84rem' }}
                                >
                                  <option value="all">All Batches</option>
                                  {(batches || []).map(b => (
                                    <option key={b._id} value={b._id}>{b.name}</option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            {/* Teachers Cards Grid */}
                            {filteredTeachersForPayout.length === 0 ? (
                              <div className="glass-panel" style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)', borderRadius: 'var(--radius-xl)' }}>
                                <Users size={36} style={{ opacity: 0.3, marginBottom: '10px' }} />
                                <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-main)', marginBottom: '4px' }}>No Instructors Found</div>
                                <p style={{ fontSize: '0.82rem', margin: 0 }}>No teacher profiles matched your search or selected filter options.</p>
                              </div>
                            ) : (
                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '18px' }}>
                                {filteredTeachersForPayout.map(t => {
                                  const tBatches = (batches || []).filter(b => {
                                    if (!b) return false;
                                    const tList = b.teachers || (b.teacher ? [b.teacher] : []);
                                    return tList.some(teacherObj => String(typeof teacherObj === 'object' && teacherObj ? teacherObj._id : teacherObj) === String(t._id));
                                  });

                                  const tPayouts = (payouts || []).filter(p => String(p.teacher?._id || p.teacher) === String(t._id));
                                  const tTotalPaid = tPayouts.reduce((sum, p) => sum + (p.amount || 0), 0);

                                  return (
                                    <div 
                                      key={t._id} 
                                      className="glass-panel" 
                                      style={{ 
                                        padding: '20px', 
                                        borderRadius: 'var(--radius-xl)', 
                                        border: '1px solid var(--border-color)',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        justifyContent: 'space-between',
                                        gap: '16px',
                                        background: 'rgba(13, 20, 38, 0.75)'
                                      }}
                                    >
                                      <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                                          {renderUserAvatar(t, 44)}
                                          <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-main)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                                              {t.name}
                                            </div>
                                            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                              <Phone size={12} /> {t.phoneNumber || t.email || 'No Contact'}
                                            </div>
                                          </div>
                                        </div>

                                        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.05)', marginBottom: '12px' }}>
                                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 800, marginBottom: '4px' }}>
                                            Compensation Structure:
                                          </div>
                                          <div style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--secondary-color)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <DollarSign size={14} />
                                            {t.paymentType === 'Monthly' 
                                              ? `Monthly Payout: ৳ ${(t.paymentAmount || 0).toLocaleString()} / Month`
                                              : t.paymentType === 'Per Class' 
                                                ? `Per Class Payout: ৳ ${(t.paymentAmount || 0).toLocaleString()} / Class`
                                                : 'Unconfigured (Default Admin Payout)'}
                                          </div>
                                        </div>

                                        <div>
                                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 800, marginBottom: '6px' }}>
                                            Assigned Cohort Batches:
                                          </div>
                                          {tBatches.length > 0 ? (
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                              {tBatches.map(b => (
                                                <span 
                                                  key={b._id} 
                                                  style={{ 
                                                    fontSize: '0.74rem', 
                                                    fontWeight: 800, 
                                                    color: '#F59E0B', 
                                                    background: 'rgba(245, 158, 11, 0.12)', 
                                                    border: '1px solid rgba(245, 158, 11, 0.3)', 
                                                    padding: '3px 9px', 
                                                    borderRadius: 'var(--radius-full)' 
                                                  }}
                                                >
                                                  {b.name}
                                                </span>
                                              ))}
                                            </div>
                                          ) : (
                                            <span style={{ fontSize: '0.76rem', color: '#F87171', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.25)', padding: '3px 10px', borderRadius: 'var(--radius-full)', fontWeight: 700, display: 'inline-block' }}>
                                              No Batch Assigned
                                            </span>
                                          )}
                                        </div>
                                      </div>

                                      <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                                        <div>
                                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700 }}>Total Issued to Date</div>
                                          <div style={{ fontSize: '0.95rem', fontWeight: 900, color: 'var(--text-main)' }}>
                                            ৳ {tTotalPaid.toLocaleString()} BDT
                                          </div>
                                        </div>

                                        <button 
                                          type="button" 
                                          onClick={() => handleOpenIssuePayoutModal(t)}
                                          className="btn btn-primary"
                                          style={{ padding: '8px 16px', fontSize: '0.82rem', fontWeight: 800, borderRadius: 'var(--radius-md)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                                        >
                                          <DollarSign size={14} /> Issue Payment
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* ==========================================
                11. ENHANCED ACCOUNT PROFILE TAB (ALL USERS)
               ========================================== */}
            {activeTab === 'profile' && (
              <div className="glass-panel" style={{ padding: '36px', borderRadius: 'var(--radius-xl)', maxWidth: '820px', margin: '0 auto 40px auto' }}>
                <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <UserIcon size={22} style={{ color: 'var(--secondary-color)' }} /> Personal Account Profile & Settings
                </h3>

                {profileMsg && (
                  <div style={{ padding: '12px 16px', borderRadius: 'var(--radius-md)', background: 'rgba(34, 197, 94, 0.1)', border: '1px solid var(--border-color)', color: 'var(--secondary-color)', marginBottom: '20px', fontSize: '0.9rem' }}>
                    {profileMsg}
                  </div>
                )}

                {/* Profile Picture Upload & Removal Section (Max 1 MB) */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '28px', padding: '20px', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', flexWrap: 'wrap' }}>
                  {profileForm.profileImage ? (
                    <img 
                      src={getImageUrl(profileForm.profileImage)} 
                      alt={profileForm.name} 
                      style={{ width: '84px', height: '84px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--secondary-color)' }} 
                    />
                  ) : (
                    <div style={{ width: '84px', height: '84px', borderRadius: '50%', background: 'rgba(34,197,94,0.1)', border: '2px dashed var(--secondary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--secondary-color)' }}>
                      <UserIcon size={38} />
                    </div>
                  )}

                  <div>
                    <h5 style={{ margin: '0 0 6px 0', fontSize: '1rem', fontWeight: 700 }}>Profile Avatar Image</h5>
                    <p style={{ margin: '0 0 10px 0', fontSize: '0.8rem', color: 'var(--text-light)' }}>
                      Upload JPG/PNG image file. <strong>Max file size limit: 1 MB</strong>.
                    </p>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                      <label className="btn btn-secondary" style={{ padding: '6px 14px', fontSize: '0.82rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <Upload size={14} /> {uploadingAvatar ? 'Uploading...' : 'Choose Image File'}
                        <input type="file" accept="image/*" onChange={handleAvatarUpload} style={{ display: 'none' }} />
                      </label>

                      {profileForm.profileImage && (
                        <button 
                          type="button"
                          onClick={handleRemoveAvatar}
                          disabled={uploadingAvatar}
                          style={{
                            padding: '6px 14px', fontSize: '0.82rem', borderRadius: 'var(--radius-md)',
                            background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.3)',
                            fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px'
                          }}
                        >
                          <Trash2 size={14} /> Remove Profile Picture
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Profile Details Edit Form */}
                <form onSubmit={handleProfileSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '18px' }}>
                  {user.role !== 'admin' && (
                    <div style={{ padding: '12px 16px', borderRadius: 'var(--radius-md)', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.3)', color: '#60A5FA', fontSize: '0.85rem', marginBottom: '4px', gridColumn: '1 / -1' }}>
                      ℹ️ Note: Profile details (Name, Email, Phone, Institution) are managed by System Admin. You can update your <strong>WhatsApp Number</strong> and <strong>Account Password</strong> below.
                    </div>
                  )}

                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '6px' }}>
                      Full Name {user.role === 'admin' ? '*' : '(Read-only)'}
                    </label>
                    <input 
                      type="text" required={user.role === 'admin'}
                      disabled={user.role !== 'admin'}
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      style={{ 
                        width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', 
                        background: user.role === 'admin' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.35)', 
                        color: user.role === 'admin' ? 'var(--text-main)' : 'var(--text-light)',
                        cursor: user.role === 'admin' ? 'text' : 'not-allowed'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '6px' }}>
                      Email Address {user.role === 'admin' ? '*' : '(Read-only)'}
                    </label>
                    <input 
                      type="email" 
                      required={user.role === 'admin'}
                      disabled={user.role !== 'admin'}
                      value={profileForm.email}
                      onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                      style={{ 
                        width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', 
                        border: '1px solid var(--border-color)', 
                        background: user.role === 'admin' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.35)', 
                        color: user.role === 'admin' ? 'var(--text-main)' : 'var(--text-light)',
                        cursor: user.role === 'admin' ? 'text' : 'not-allowed'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '6px' }}>
                      Primary Phone Number {user.role === 'admin' ? '' : '(Read-only)'}
                    </label>
                    <input 
                      type="text" 
                      disabled={user.role !== 'admin'}
                      value={profileForm.phoneNumber}
                      onChange={(e) => setProfileForm({ ...profileForm, phoneNumber: e.target.value })}
                      style={{ 
                        width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', 
                        background: user.role === 'admin' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.35)', 
                        color: user.role === 'admin' ? 'var(--text-main)' : 'var(--text-light)',
                        cursor: user.role === 'admin' ? 'text' : 'not-allowed'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--secondary-color)', marginBottom: '6px' }}>
                      WhatsApp Number * {user.role !== 'admin' ? '(Editable)' : ''}
                    </label>
                    <input 
                      type="text" 
                      required
                      value={profileForm.whatsappNumber}
                      onChange={(e) => setProfileForm({ ...profileForm, whatsappNumber: e.target.value })}
                      placeholder="e.g. 01700000000"
                      style={{ 
                        width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', 
                        border: '1px solid var(--secondary-color)', 
                        background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' 
                      }}
                    />
                  </div>

                  {user.role !== 'admin' && (
                    <>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '6px' }}>
                          College / Institution (Read-only)
                        </label>
                        <input 
                          type="text" 
                          disabled
                          value={profileForm.college}
                          placeholder="e.g. Notre Dame College"
                          style={{ 
                            width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', 
                            background: 'rgba(0,0,0,0.35)', color: 'var(--text-light)', cursor: 'not-allowed' 
                          }}
                        />
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '6px' }}>
                          District (Read-only)
                        </label>
                        <input 
                          type="text" 
                          disabled
                          value={profileForm.district}
                          placeholder="e.g. Dhaka"
                          style={{ 
                            width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', 
                            background: 'rgba(0,0,0,0.35)', color: 'var(--text-light)', cursor: 'not-allowed' 
                          }}
                        />
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '6px' }}>
                          Preferred Target University / Desired Score (Read-only)
                        </label>
                        <input 
                          type="text" 
                          disabled
                          value={profileForm.preferredUniversity}
                          placeholder="e.g. NSU / BRAC / IBA / Target Band 7.5"
                          style={{ 
                            width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', 
                            background: 'rgba(0,0,0,0.35)', color: 'var(--text-light)', cursor: 'not-allowed' 
                          }}
                        />
                      </div>
                    </>
                  )}

                  <div style={{ gridColumn: '1 / -1', borderTop: '1px solid var(--border-color)', paddingTop: '16px', marginTop: '6px' }}>
                    <h5 style={{ fontSize: '0.95rem', fontWeight: 800, marginBottom: '12px' }}>Change Account Password</h5>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '4px' }}>New Password</label>
                        <input 
                          type="password" 
                          value={profileForm.password}
                          onChange={(e) => setProfileForm({ ...profileForm, password: e.target.value })}
                          placeholder="Enter new password"
                          style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '4px' }}>Confirm Password</label>
                        <input 
                          type="password" 
                          value={profileForm.confirmPassword}
                          onChange={(e) => setProfileForm({ ...profileForm, confirmPassword: e.target.value })}
                          placeholder="Confirm new password"
                          style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                        />
                      </div>
                    </div>
                  </div>

                  <div style={{ gridColumn: '1 / -1', marginTop: '10px' }}>
                    <button type="submit" className="btn btn-primary" style={{ padding: '12px 28px', fontWeight: 700 }}>
                      Save Profile Settings
                    </button>
                  </div>
                </form>
              </div>
            )}

          </div>
        )}

      </main>

      {/* ==========================================
          ADMIN FULL USER EDITING POPUP MODAL
         ========================================== */}
      {selectedUserForEdit && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
          background: 'rgba(0,0,0,0.82)', backdropFilter: 'blur(8px)',
          zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
        }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '750px', maxHeight: '90vh', overflowY: 'auto', padding: '32px', borderRadius: 'var(--radius-xl)', position: 'relative' }}>
            <button 
              onClick={() => setSelectedUserForEdit(null)} 
              style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', color: 'var(--text-light)', cursor: 'pointer' }}
            >
              <X size={24} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
              {renderUserAvatar(selectedUserForEdit, 56)}
              <div>
                <h3 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0 }}>
                  Edit {selectedUserForEdit.role === 'teacher' ? 'Instructor' : 'Student'} Profile
                </h3>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-light)' }}>User ID: {selectedUserForEdit._id}</span>
              </div>
            </div>

            {userModalMsg && <p style={{ color: 'var(--secondary-color)', fontSize: '0.9rem', marginBottom: '16px' }}>{userModalMsg}</p>}

            <form onSubmit={handleSaveUserModal} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Full Name *</label>
                <input 
                  type="text" required value={userModalForm.name} onChange={e => setUserModalForm({ ...userModalForm, name: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Email Address *</label>
                <input 
                  type="email" required value={userModalForm.email} onChange={e => setUserModalForm({ ...userModalForm, email: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>New Password (leave blank to keep current)</label>
                <input 
                  type="password" placeholder="New Password" value={userModalForm.password} onChange={e => setUserModalForm({ ...userModalForm, password: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Confirm New Password</label>
                <input 
                  type="password" placeholder="Confirm Password" value={userModalForm.confirmPassword} onChange={e => setUserModalForm({ ...userModalForm, confirmPassword: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Primary Phone Number</label>
                <input 
                  type="text" value={userModalForm.phoneNumber} onChange={e => setUserModalForm({ ...userModalForm, phoneNumber: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                />
              </div>

              {selectedUserForEdit.role === 'student' && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Guardian Phone Number *</label>
                  <input 
                    type="text" required value={userModalForm.guardianPhone} onChange={e => setUserModalForm({ ...userModalForm, guardianPhone: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                  />
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>WhatsApp Number *</label>
                <input 
                  type="text" required value={userModalForm.whatsappNumber} onChange={e => setUserModalForm({ ...userModalForm, whatsappNumber: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Roll / ID Number</label>
                <input 
                  type="text" value={userModalForm.rollNumber} onChange={e => setUserModalForm({ ...userModalForm, rollNumber: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                />
              </div>

              {selectedUserForEdit.role === 'student' && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Academic Category *</label>
                  <select 
                    value={userModalForm.academicCategory || 'SSC/HSC'} 
                    onChange={e => setUserModalForm({ ...userModalForm, academicCategory: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)', cursor: 'pointer' }}
                  >
                    <option value="SSC/HSC">SSC / HSC (General Board)</option>
                    <option value="O-Level/A-Level">O-Level / A-Level (English Medium)</option>
                  </select>
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>College / Institution</label>
                <input 
                  type="text" value={userModalForm.college} onChange={e => setUserModalForm({ ...userModalForm, college: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>District</label>
                <input 
                  type="text" value={userModalForm.district} onChange={e => setUserModalForm({ ...userModalForm, district: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Preferred Target University / Desired Score (Optional)</label>
                <input 
                  type="text" value={userModalForm.preferredUniversity} onChange={e => setUserModalForm({ ...userModalForm, preferredUniversity: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Account Status</label>
                <select 
                  value={userModalForm.isApproved ? 'active' : 'deactivated'} 
                  onChange={e => setUserModalForm({ ...userModalForm, isApproved: e.target.value === 'active' })}
                  style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)' }}
                >
                  <option value="active">Active / Approved</option>
                  <option value="deactivated">Deactivated</option>
                </select>
              </div>

              {selectedUserForEdit.role === 'student' && (
                <>
                  <div style={{ gridColumn: 'span 2', marginBottom: '10px' }}>
                    {/* Section 1: Currently Enrolled Courses */}
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px', color: 'var(--text-muted)' }}>
                      Currently Enrolled Courses
                    </label>
                    {(() => {
                      const activeCourseIds = (selectedUserForEdit.enrolledCourses || []).map(c => String(typeof c === 'object' && c ? c._id : c));
                      const activeCourseObjs = (coursesList || []).filter(c => activeCourseIds.includes(String(c._id)));

                      return activeCourseObjs.length > 0 ? (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
                          {activeCourseObjs.map(c => (
                            <div 
                              key={c._id} 
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '6px 14px',
                                borderRadius: 'var(--radius-full)',
                                background: 'rgba(34, 197, 94, 0.15)',
                                border: '1px solid var(--secondary-color)',
                                color: 'var(--secondary-color)',
                                fontSize: '0.84rem',
                                fontWeight: 700
                              }}
                            >
                              <CheckCircle2 size={14} />
                              <span>{c.title}</span>
                              <span style={{ fontSize: '0.74rem', opacity: 0.8 }}>(Active)</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', fontStyle: 'italic', marginBottom: '16px' }}>
                          Student is not enrolled in any paid courses yet.
                        </p>
                      );
                    })()}

                    {/* Section 2: Enroll in Additional Course(s) */}
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px', color: 'var(--text-main)' }}>
                      Enroll in Additional Course(s)
                    </label>
                    {(() => {
                      const activeCourseIds = (selectedUserForEdit.enrolledCourses || []).map(c => String(typeof c === 'object' && c ? c._id : c));
                      const otherAvailableCourses = (coursesList || []).filter(c => c.price > 0 && !c.isTestModule && !activeCourseIds.includes(String(c._id)));

                      return otherAvailableCourses.length > 0 ? (
                        <div style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                          gap: '10px',
                          maxHeight: '180px',
                          overflowY: 'auto',
                          padding: '12px',
                          background: 'rgba(255,255,255,0.02)',
                          border: '1px solid var(--border-color)',
                          borderRadius: 'var(--radius-md)'
                        }}>
                          {otherAvailableCourses.map(c => {
                            const currentFormIds = userModalForm.enrolledCourses || [];
                            const isChecked = currentFormIds.includes(String(c._id));
                            return (
                              <label 
                                key={c._id} 
                                style={{ 
                                  display: 'flex', 
                                  alignItems: 'center', 
                                  gap: '10px', 
                                  fontSize: '0.85rem', 
                                  padding: '8px 12px', 
                                  borderRadius: 'var(--radius-sm)', 
                                  background: isChecked ? 'rgba(34, 197, 94, 0.12)' : 'rgba(255,255,255,0.03)', 
                                  border: isChecked ? '1px solid var(--secondary-color)' : '1px solid rgba(255,255,255,0.08)',
                                  cursor: 'pointer'
                                }}
                              >
                                <input 
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={(e) => {
                                    let updated = [...currentFormIds];
                                    if (e.target.checked) {
                                      if (!updated.includes(String(c._id))) updated.push(String(c._id));
                                    } else {
                                      updated = updated.filter(id => String(id) !== String(c._id));
                                    }
                                    setUserModalForm({ ...userModalForm, enrolledCourses: updated });
                                  }}
                                />
                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <div style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-main)' }}>{c.title}</div>
                                  <div style={{ fontSize: '0.75rem', color: 'var(--secondary-color)', fontWeight: 700 }}>৳ {c.price ? c.price.toLocaleString() : '0'}</div>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                      ) : (
                        <div style={{ fontSize: '0.84rem', color: 'var(--secondary-color)', background: 'rgba(34, 197, 94, 0.1)', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(34,197,94,0.3)', fontWeight: 600 }}>
                          ✓ Student is currently enrolled in all available courses.
                        </div>
                      );
                    })()}
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Attendance Score (%)</label>
                    <input 
                      type="number" value={userModalForm.attendanceScore} onChange={e => setUserModalForm({ ...userModalForm, attendanceScore: e.target.value })}
                      style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Predicted IELTS Band</label>
                    <input 
                      type="number" step="0.5" value={userModalForm.predictedIeltsBand} onChange={e => setUserModalForm({ ...userModalForm, predictedIeltsBand: e.target.value })}
                      style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                    />
                  </div>
                </>
              )}

              {selectedUserForEdit.role === 'teacher' && (
                <>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Address / Location</label>
                    <input 
                      type="text" value={userModalForm.address} onChange={e => setUserModalForm({ ...userModalForm, address: e.target.value })}
                      style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Institute</label>
                    <input 
                      type="text" value={userModalForm.institute} onChange={e => setUserModalForm({ ...userModalForm, institute: e.target.value })}
                      style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                    />
                  </div>
                  {hasPermission('view_financials') && (
                    <>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Payment Type</label>
                        <select 
                          value={userModalForm.paymentType} onChange={e => setUserModalForm({ ...userModalForm, paymentType: e.target.value })}
                          style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)' }}
                        >
                          <option value="Monthly">Monthly</option>
                          <option value="Per Class">Per Class</option>
                          <option value="None">None</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Payment Amount (BDT)</label>
                        <input 
                          type="number" value={userModalForm.paymentAmount} onChange={e => setUserModalForm({ ...userModalForm, paymentAmount: e.target.value })}
                          style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                        />
                      </div>
                    </>
                  )}
                </>
              )}

              {selectedUserForEdit.role === 'admin' && hasPermission('super_admin') && (
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '8px' }}>Admin Permissions (RBAC)</label>
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    {['manage_courses', 'manage_students', 'manage_teachers', 'manage_batches', 'view_financials', 'super_admin'].map(perm => (
                      <label key={perm} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', cursor: 'pointer', background: 'rgba(255,255,255,0.05)', padding: '6px 12px', borderRadius: 'var(--radius-full)' }}>
                        <input 
                          type="checkbox" 
                          checked={(userModalForm.adminPermissions || []).includes(perm)}
                          onChange={(e) => {
                            const current = userModalForm.adminPermissions || [];
                            if (e.target.checked) setUserModalForm({ ...userModalForm, adminPermissions: [...current, perm] });
                            else setUserModalForm({ ...userModalForm, adminPermissions: current.filter(p => p !== perm) });
                          }} 
                        />
                        {perm.replace('_', ' ').toUpperCase()}
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'space-between', marginTop: '16px', flexWrap: 'wrap', gap: '10px' }}>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button type="submit" className="btn btn-primary" style={{ padding: '10px 24px', fontWeight: 700 }}>
                    Save All Changes
                  </button>
                  <button 
                    type="button"
                    onClick={() => handleToggleUserStatus(selectedUserForEdit._id)} 
                    style={{
                      padding: '10px 18px', borderRadius: 'var(--radius-md)', fontWeight: 700, cursor: 'pointer',
                      background: userModalForm.isApproved ? 'rgba(239, 68, 68, 0.15)' : 'rgba(34, 197, 94, 0.15)',
                      color: userModalForm.isApproved ? '#EF4444' : 'var(--secondary-color)', border: 'none'
                    }}
                  >
                    {userModalForm.isApproved ? 'Deactivate Account' : 'Reactivate Account'}
                  </button>
                </div>

                <button 
                  type="button"
                  onClick={() => handleDeleteUser(selectedUserForEdit._id)} 
                  style={{ padding: '10px 18px', borderRadius: 'var(--radius-md)', background: 'rgba(239, 68, 68, 0.2)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.4)', fontWeight: 700, cursor: 'pointer' }}
                >
                  Delete User Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==========================================
          ADMIN BATCH ATTENDANCE REPORT MODAL
         ========================================== */}
      {selectedBatchForReport && (() => {
        const batch = selectedBatchForReport;
        const batchLogs = allAttendanceLogs.filter(log => (log.batch?._id || log.batch) === batch._id);
        const courseObj = coursesList.find(c => c._id === (batch.course?._id || batch.course)) || batch.course || {};
        
        const classesHeld = batchLogs.length;
        const totalClasses = courseObj.lecturesCount || batch.course?.lecturesCount || batch.totalClasses || 24;
        const progressPct = Math.min(100, Math.round((classesHeld / totalClasses) * 100));
        const isCompleted = classesHeld >= totalClasses;

        // Teacher Stats
        const teacherPresentCount = batchLogs.filter(log => log.teacherStatus === 'Present' || (!log.teacherStatus && log.markedBy)).length;
        const teacherPct = classesHeld > 0 ? Math.round((teacherPresentCount / classesHeld) * 100) : 0;

        // Student Turnout Stats
        const totalStudentsTurnoutSum = batchLogs.reduce((acc, log) => {
          const totalInLog = log.records?.length || 1;
          const presentInLog = log.records?.filter(r => r.status === 'Present').length || 0;
          return acc + (presentInLog / totalInLog);
        }, 0);
        const studentTurnoutAvgPct = classesHeld > 0 ? Math.round((totalStudentsTurnoutSum / classesHeld) * 100) : 0;

        // Selected Log / Session Date
        const activeLog = (selectedSessionDateId === 'latest' ? batchLogs[0] : batchLogs.find(l => l._id === selectedSessionDateId)) || batchLogs[0];

        // Filtered Students for activeLog roster
        const rosterRecords = (activeLog?.records || []).filter(r => {
          if (!attendanceSearchQuery) return true;
          const q = attendanceSearchQuery.toLowerCase();
          const name = r.student?.name?.toLowerCase() || '';
          const roll = r.student?.rollNumber?.toLowerCase() || '';
          const email = r.student?.email?.toLowerCase() || '';
          return name.includes(q) || roll.includes(q) || email.includes(q);
        });

        const teacherName = batch.teacher?.name || activeLog?.markedBy?.name || 'Assigned Instructor';
        const teacherEmail = batch.teacher?.email || activeLog?.markedBy?.email || 'N/A';
        const teacherImage = batch.teacher?.profileImage || activeLog?.markedBy?.profileImage;
        const teacherStatus = activeLog?.teacherStatus || 'Present';

        return (
          <div style={{
            position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
            background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)',
            zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
          }}>
            <div className="glass-panel" style={{ width: '100%', maxWidth: '780px', maxHeight: '90vh', overflowY: 'auto', padding: '32px', borderRadius: 'var(--radius-xl)', position: 'relative' }}>
              <button 
                onClick={() => setSelectedBatchForReport(null)} 
                style={{ position: 'absolute', top: '20px', right: '20px', background: 'rgba(255,255,255,0.05)', border: 'none', color: 'var(--text-light)', cursor: 'pointer', padding: '6px', borderRadius: '50%' }}
              >
                <X size={22} />
              </button>

              {/* Modal Header */}
              <div style={{ marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '20px' }}>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '0.75rem', background: 'rgba(34,197,94,0.15)', color: 'var(--secondary-color)', padding: '2px 10px', borderRadius: 'var(--radius-full)', fontWeight: 800 }}>
                    FULL BATCH ATTENDANCE REPORT
                  </span>
                  {isCompleted && (
                    <span style={{ fontSize: '0.75rem', background: 'rgba(245, 158, 11, 0.2)', color: 'var(--cta-color)', padding: '2px 10px', borderRadius: 'var(--radius-full)', fontWeight: 900, border: '1px solid rgba(245, 158, 11, 0.3)' }}>
                      🎉 BATCH COMPLETED
                    </span>
                  )}
                </div>

                <h3 style={{ fontSize: '1.5rem', fontWeight: 900, margin: 0 }}>{batch.name}</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', margin: '4px 0 16px 0' }}>
                  Course Program: <strong>{courseObj.title || 'Academic Course'}</strong> | Schedule: {batch.schedule || 'Sat/Mon/Wed'}
                </p>

                {/* Batch Progress Bar */}
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem', fontWeight: 800, marginBottom: '8px' }}>
                    <span>Batch Completion Progress</span>
                    <span style={{ color: isCompleted ? 'var(--cta-color)' : 'var(--secondary-color)' }}>
                      {classesHeld} / {totalClasses} Classes Held ({progressPct}% Complete)
                    </span>
                  </div>

                  <div style={{ height: '10px', background: 'rgba(255,255,255,0.08)', borderRadius: 'var(--radius-full)', overflow: 'hidden', marginBottom: '16px' }}>
                    <div style={{ width: `${progressPct}%`, height: '100%', background: isCompleted ? 'linear-gradient(90deg, #F59E0B, #D97706)' : 'linear-gradient(90deg, #22C55E, #10B981)', borderRadius: 'var(--radius-full)', transition: 'width 0.4s ease' }} />
                  </div>

                  {/* Top Stats Cards */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                    <div style={{ background: 'rgba(7, 10, 19, 0.6)', padding: '10px 14px', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Classes Set</div>
                      <div style={{ fontSize: '1.1rem', fontWeight: 900, color: 'var(--text-main)' }}>{classesHeld} / {totalClasses}</div>
                    </div>
                    <div style={{ background: 'rgba(7, 10, 19, 0.6)', padding: '10px 14px', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Teacher Attendance %</div>
                      <div style={{ fontSize: '1.1rem', fontWeight: 900, color: teacherPct >= 90 ? 'var(--secondary-color)' : 'var(--cta-color)' }}>
                        {classesHeld > 0 ? `${teacherPct}%` : 'N/A'}
                      </div>
                    </div>
                    <div style={{ background: 'rgba(7, 10, 19, 0.6)', padding: '10px 14px', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Student Turnout %</div>
                      <div style={{ fontSize: '1.1rem', fontWeight: 900, color: studentTurnoutAvgPct >= 75 ? 'var(--secondary-color)' : '#EF4444' }}>
                        {classesHeld > 0 ? `${studentTurnoutAvgPct}%` : 'N/A'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Date / Class Session Selector */}
              {batchLogs.length > 0 ? (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                      <h4 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0 }}>Select Class Session / Date</h4>
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>Pick a specific class date to inspect teacher and student turnout.</p>
                    </div>

                    <select
                      value={selectedSessionDateId}
                      onChange={e => setSelectedSessionDateId(e.target.value)}
                      style={{ padding: '8px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)', fontSize: '0.85rem', fontWeight: 700 }}
                    >
                      {batchLogs.map((log, idx) => (
                        <option key={log._id} value={log._id}>
                          Class #{batchLogs.length - idx} - {new Date(log.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* 1. TEACHER ATTENDANCE (FIRST) */}
                  <div style={{ background: 'rgba(59, 130, 246, 0.06)', border: '1px solid rgba(59, 130, 246, 0.2)', borderRadius: 'var(--radius-lg)', padding: '18px', marginBottom: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <span style={{ fontSize: '0.72rem', background: 'rgba(59, 130, 246, 0.2)', color: '#3B82F6', padding: '2px 8px', borderRadius: 'var(--radius-full)', fontWeight: 800 }}>
                        1. INSTRUCTOR ATTENDANCE STATUS
                      </span>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        Session Date: <strong>{new Date(activeLog?.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</strong>
                      </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img src={getImageUrl(teacherImage) || '/assets/images/default-avatar.png'} alt={teacherName} style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover' }} />
                        <div>
                          <div style={{ fontSize: '0.95rem', fontWeight: 800 }}>{teacherName}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{teacherEmail}</div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Status:</span>
                        <span style={{
                          padding: '6px 16px', borderRadius: 'var(--radius-full)', fontSize: '0.82rem', fontWeight: 900,
                          background: teacherStatus === 'Present' ? 'rgba(34, 197, 94, 0.2)' : teacherStatus === 'Late' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                          color: teacherStatus === 'Present' ? 'var(--secondary-color)' : teacherStatus === 'Late' ? 'var(--cta-color)' : '#EF4444',
                          border: teacherStatus === 'Present' ? '1px solid rgba(34, 197, 94, 0.4)' : teacherStatus === 'Late' ? '1px solid rgba(245, 158, 11, 0.4)' : '1px solid rgba(239, 68, 68, 0.4)'
                        }}>
                          {teacherStatus === 'Present' ? '✓ PRESENT FOR CLASS' : teacherStatus === 'Late' ? '⏱ LATE ARRIVAL' : '✗ ABSENT'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 2. STUDENTS ATTENDANCE LIST (SECOND) */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '12px' }}>
                      <div>
                        <h4 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0 }}>
                          2. Enrolled Students Attendance List ({activeLog?.records?.length || 0} Students)
                        </h4>
                        <div style={{ display: 'flex', gap: '12px', fontSize: '0.78rem', marginTop: '4px' }}>
                          <span style={{ color: 'var(--secondary-color)', fontWeight: 700 }}>✓ {(activeLog?.records || []).filter(r => r.status === 'Present').length} Present</span>
                          <span style={{ color: '#EF4444', fontWeight: 700 }}>✗ {(activeLog?.records || []).filter(r => r.status === 'Absent').length} Absent</span>
                          <span style={{ color: 'var(--cta-color)', fontWeight: 700 }}>⏱ {(activeLog?.records || []).filter(r => r.status === 'Late').length} Late</span>
                        </div>
                      </div>

                      <input
                        type="text"
                        placeholder="Search student by name or roll..."
                        value={attendanceSearchQuery}
                        onChange={e => setAttendanceSearchQuery(e.target.value)}
                        style={{ padding: '7px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)', fontSize: '0.82rem', width: '220px' }}
                      />
                    </div>

                    <div style={{ overflowX: 'auto', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                        <thead>
                          <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--border-color)', color: 'var(--text-light)', fontSize: '0.72rem', textTransform: 'uppercase' }}>
                            <th style={{ padding: '10px 14px' }}>Student Name</th>
                            <th style={{ padding: '10px 14px' }}>Roll / ID</th>
                            <th style={{ padding: '10px 14px' }}>Contact Email</th>
                            <th style={{ padding: '10px 14px' }}>Attendance Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {rosterRecords.length === 0 ? (
                            <tr>
                              <td colSpan="4" style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                No student records found matching search.
                              </td>
                            </tr>
                          ) : (
                            rosterRecords.map((rec, rIdx) => (
                              <tr key={rIdx} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                                <td style={{ padding: '10px 14px', fontWeight: 700 }}>
                                  {rec.student?.name || 'Enrolled Student'}
                                </td>
                                <td style={{ padding: '10px 14px', color: 'var(--secondary-color)', fontWeight: 700 }}>
                                  {rec.student?.rollNumber || 'N/A'}
                                </td>
                                <td style={{ padding: '10px 14px', color: 'var(--text-muted)' }}>
                                  {rec.student?.email || 'N/A'}
                                </td>
                                <td style={{ padding: '10px 14px' }}>
                                  <span style={{
                                    padding: '3px 10px', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 800,
                                    background: rec.status === 'Present' ? 'rgba(34,197,94,0.15)' : rec.status === 'Late' ? 'rgba(245,158,11,0.15)' : 'rgba(239,68,68,0.15)',
                                    color: rec.status === 'Present' ? 'var(--secondary-color)' : rec.status === 'Late' ? 'var(--cta-color)' : '#EF4444'
                                  }}>
                                    {rec.status === 'Present' ? '✓ Present' : rec.status === 'Late' ? '⏱ Late' : '✗ Absent'}
                                  </span>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
                  <CheckSquare size={36} style={{ opacity: 0.5, marginBottom: '10px' }} />
                  <p style={{ margin: 0, fontSize: '0.95rem', fontWeight: 600 }}>No attendance records have been submitted for this batch yet.</p>
                  <p style={{ margin: '4px 0 0 0', fontSize: '0.8rem' }}>When the instructor logs daily attendance, reports and completion percentages will appear here.</p>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* ==========================================
          ADMIN ATTENDANCE SESSION ROSTER MODAL
         ========================================== */}
      {selectedSessionDetail && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
          background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)',
          zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
        }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '650px', maxHeight: '85vh', overflowY: 'auto', padding: '32px', borderRadius: 'var(--radius-xl)', position: 'relative' }}>
            <button 
              onClick={() => setSelectedSessionDetail(null)} 
              style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', color: 'var(--text-light)', cursor: 'pointer' }}
            >
              <X size={24} />
            </button>

            <div style={{ marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
              <span style={{ fontSize: '0.75rem', background: 'rgba(34,197,94,0.15)', color: 'var(--secondary-color)', padding: '2px 10px', borderRadius: 'var(--radius-full)', fontWeight: 800 }}>
                SESSION ATTENDANCE ROSTER
              </span>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 800, margin: '8px 0 4px 0' }}>
                {selectedSessionDetail.batch?.name || 'Class Session'}
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                Submitted by <strong>{selectedSessionDetail.markedBy?.name}</strong> ({selectedSessionDetail.markedBy?.email}) on {new Date(selectedSessionDetail.date).toLocaleString()}
              </p>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-light)', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                    <th style={{ padding: '10px' }}>Student Name</th>
                    <th style={{ padding: '10px' }}>Roll / ID</th>
                    <th style={{ padding: '10px' }}>Contact Email</th>
                    <th style={{ padding: '10px' }}>Attendance Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(selectedSessionDetail.records || []).map((rec, rIdx) => (
                    <tr key={rIdx} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                      <td style={{ padding: '10px', fontWeight: 600 }}>{rec.student?.name || 'Student'}</td>
                      <td style={{ padding: '10px', color: 'var(--secondary-color)', fontWeight: 600 }}>{rec.student?.rollNumber || 'N/A'}</td>
                      <td style={{ padding: '10px', color: 'var(--text-muted)' }}>{rec.student?.email || 'N/A'}</td>
                      <td style={{ padding: '10px' }}>
                        <span style={{
                          padding: '3px 10px', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 800,
                          background: rec.status === 'Present' ? 'rgba(34,197,94,0.15)' : rec.status === 'Late' ? 'rgba(245,158,11,0.15)' : 'rgba(239,68,68,0.15)',
                          color: rec.status === 'Present' ? 'var(--secondary-color)' : rec.status === 'Late' ? 'var(--cta-color)' : '#EF4444'
                        }}>
                          {rec.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}



      {/* ==========================================
          ADMIN BATCH CREATION & EDITING MULTI-STEP MODAL
         ========================================== */}
      {isBatchModalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
          background: 'rgba(5, 7, 14, 0.88)', backdropFilter: 'blur(10px)',
          zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
        }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '720px', maxHeight: '90vh', overflowY: 'auto', padding: '32px', borderRadius: 'var(--radius-xl)', position: 'relative' }}>
            
            {/* Close Button */}
            <button 
              onClick={() => setIsBatchModalOpen(false)} 
              style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', color: 'var(--text-light)', cursor: 'pointer' }}
            >
              <X size={24} />
            </button>

            {/* Header & Stepper Bar */}
            <div style={{ marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '6px', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Layers style={{ color: 'var(--secondary-color)' }} /> {editingBatchId ? 'Edit Batch Configuration' : 'Create & Publish Batch'}
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                Follow the step-by-step wizard to configure course, student roster, instructor, and schedule.
              </p>

              {/* Stepper Tabs */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginTop: '16px' }}>
                {[
                  { step: 1, label: '1. Course' },
                  { step: 2, label: '2. Students' },
                  { step: 3, label: '3. Schedule' },
                  { step: 4, label: '4. Review' }
                ].map(s => (
                  <button
                    key={s.step}
                    onClick={() => {
                      if (s.step === 1 || (s.step === 2 && batchForm.course) || (s.step >= 3 && batchForm.course && batchForm.teacher)) {
                        setBatchModalStep(s.step);
                      }
                    }}
                    style={{
                      padding: '8px 4px',
                      borderRadius: 'var(--radius-sm)',
                      border: batchModalStep === s.step ? '1.5px solid var(--secondary-color)' : '1px solid var(--border-color)',
                      background: batchModalStep === s.step ? 'rgba(34, 197, 94, 0.15)' : 'rgba(255,255,255,0.02)',
                      color: batchModalStep === s.step ? 'var(--secondary-color)' : 'var(--text-muted)',
                      fontWeight: batchModalStep === s.step ? 800 : 600,
                      fontSize: '0.78rem',
                      cursor: 'pointer',
                      textAlign: 'center'
                    }}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {batchMsg && (
              <div style={{ padding: '12px', background: 'rgba(34, 197, 94, 0.1)', border: '1px solid var(--secondary-color)', borderRadius: 'var(--radius-sm)', color: 'var(--secondary-color)', fontSize: '0.85rem', marginBottom: '16px' }}>
                {batchMsg}
              </div>
            )}

            {/* STEP 1: Select Course */}
            {batchModalStep === 1 && (
              <div>
                <h4 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '12px', color: 'var(--secondary-color)' }}>
                  Step 1: Select Course Program
                </h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                  Choose the course program for this batch. The student roster will automatically filter students enrolled in this program.
                </p>

                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px', textTransform: 'uppercase' }}>Select Course Program *</label>
                  <select 
                    value={batchForm.course} 
                    onChange={e => {
                      const selectedCourseId = e.target.value;
                      const chosenCourse = coursesList.find(c => c._id === selectedCourseId);
                      setBatchForm(prev => ({
                        ...prev,
                        course: selectedCourseId,
                        name: prev.name || (chosenCourse ? `${chosenCourse.title} - Batch 01` : '')
                      }));
                    }}
                    style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--secondary-color)', background: 'rgba(7, 10, 19, 0.95)', color: '#FFFFFF', fontSize: '0.95rem', fontWeight: 600 }}
                  >
                    <option value="">-- Choose Course Program --</option>
                    {(coursesList || []).filter(c => c.price > 0 && !c.isTestModule).map(c => (
                      <option key={c._id} value={c._id}>{c.title} ({c.price} BDT)</option>
                    ))}
                  </select>
                </div>

                {batchForm.course && (
                  <div style={{ padding: '14px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Found Enrolled Students:</span>
                      <strong style={{ color: 'var(--secondary-color)', fontSize: '1rem' }}>
                        {filteredCourseStudents.length} Students
                      </strong>
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px' }}>
                  <button 
                    onClick={() => setBatchModalStep(2)}
                    disabled={!batchForm.course}
                    className="btn btn-cta"
                    style={{ padding: '12px 24px', fontWeight: 800, opacity: !batchForm.course ? 0.5 : 1, cursor: !batchForm.course ? 'not-allowed' : 'pointer' }}
                  >
                    Next: Assign Students →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Assign Students (Bulk & Single Checkbox Roster) */}
            {batchModalStep === 2 && (
              <div>
                <h4 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '6px', color: 'var(--secondary-color)' }}>
                  Step 2: Assign Students to Batch Roster
                </h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                  Select students to assign to this batch. You can search, tick-mark individually, or select all in bulk.
                </p>

                {/* Academic Category Filter Pills for Roster */}
                <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700 }}>Roster Category:</span>
                  {[
                    { id: 'All', label: 'All Students' },
                    { id: 'SSC/HSC', label: 'SSC / HSC' },
                    { id: 'O-Level/A-Level', label: 'O-Level / A-Level' }
                  ].map(cat => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setBatchRosterCategoryFilter(cat.id)}
                      style={{
                        padding: '4px 12px',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '0.75rem',
                        fontWeight: 800,
                        border: batchRosterCategoryFilter === cat.id ? '1px solid var(--secondary-color)' : '1px solid var(--border-color)',
                        background: batchRosterCategoryFilter === cat.id ? 'rgba(34, 197, 94, 0.2)' : 'rgba(255, 255, 255, 0.03)',
                        color: batchRosterCategoryFilter === cat.id ? 'var(--secondary-color)' : 'var(--text-muted)',
                        cursor: 'pointer'
                      }}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                {/* Search & Bulk Toggle Controls */}
                <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <input 
                    type="text" 
                    placeholder="Search student by Name, Email, or Roll Number..."
                    value={batchStudentSearch}
                    onChange={e => setBatchStudentSearch(e.target.value)}
                    style={{ flex: 1, padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', fontSize: '0.85rem' }}
                  />

                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-muted)', cursor: 'pointer' }}>
                    <input 
                      type="checkbox"
                      checked={showAllPlatformStudents}
                      onChange={e => setShowAllPlatformStudents(e.target.checked)}
                    />
                    Show All Platform Students
                  </label>
                </div>

                {/* Bulk Select Header Bar */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: 'rgba(34, 197, 94, 0.08)', borderRadius: 'var(--radius-md) var(--radius-md) 0 0', border: '1px solid var(--border-color)', borderBottom: 'none' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)', cursor: 'pointer' }}>
                    <input 
                      type="checkbox"
                      checked={isAllFilteredSelected}
                      onChange={handleToggleSelectAllStudents}
                      style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                    />
                    Select All Filtered Students ({filteredCourseStudents.length})
                  </label>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--secondary-color)' }}>
                    {batchForm.students.length} Selected Total
                  </span>
                </div>

                {/* Student Checkbox List Box */}
                <div style={{ maxHeight: '280px', overflowY: 'auto', border: '1px solid var(--border-color)', borderRadius: '0 0 var(--radius-md) var(--radius-md)', background: 'rgba(7, 10, 19, 0.5)' }}>
                  {filteredCourseStudents.length === 0 ? (
                    <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      No students found. Check <strong>"Show All Platform Students"</strong> above to view all registered accounts.
                    </div>
                  ) : (
                    filteredCourseStudents.map(student => {
                      const isSelected = batchForm.students.includes(student._id);
                      return (
                        <div 
                          key={student._id}
                          onClick={() => handleToggleStudentSelection(student._id)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '10px 14px',
                            borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                            background: isSelected ? 'rgba(34, 197, 94, 0.08)' : 'transparent',
                            cursor: 'pointer',
                            transition: 'background var(--transition-fast)'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <input 
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => {}}
                              style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                            />
                            <div>
                              <strong style={{ display: 'block', fontSize: '0.9rem', color: 'var(--text-main)' }}>{student.name}</strong>
                              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{student.email} • Phone: {student.phoneNumber || 'N/A'}</span>
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{
                              fontSize: '0.72rem',
                              background: (student.academicCategory === 'O-Level/A-Level') ? 'rgba(168, 85, 247, 0.15)' : 'rgba(59, 130, 246, 0.15)',
                              color: (student.academicCategory === 'O-Level/A-Level') ? '#C084FC' : '#60A5FA',
                              padding: '2px 8px',
                              borderRadius: 'var(--radius-full)',
                              fontWeight: 700
                            }}>
                              {student.academicCategory === 'O-Level/A-Level' ? 'O/A-Level' : 'SSC/HSC'}
                            </span>
                            {student.rollNumber && (
                              <span style={{ fontSize: '0.78rem', background: 'rgba(245, 158, 11, 0.15)', color: '#F59E0B', padding: '2px 8px', borderRadius: 'var(--radius-full)', fontWeight: 700 }}>
                                {student.rollNumber}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px' }}>
                  <button 
                    onClick={() => setBatchModalStep(1)}
                    className="btn btn-secondary"
                    style={{ padding: '10px 20px' }}
                  >
                    ← Previous
                  </button>
                  <button 
                    onClick={() => setBatchModalStep(3)}
                    className="btn btn-cta"
                    style={{ padding: '12px 24px', fontWeight: 800 }}
                  >
                    Next: Instructor & Schedule →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Instructor & Schedule (Direct Date/Calendar & Time/Clock Pickers) */}
            {batchModalStep === 3 && (
              <div>
                <h4 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '6px', color: 'var(--secondary-color)' }}>
                  Step 3: Assign Instructor & Schedule Class
                </h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                  Choose the batch instructor, batch title name, start date from calendar, and class time from clock.
                </p>

                <form style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Batch Name *</label>
                    <input 
                      type="text" 
                      required 
                      placeholder="e.g. IELTS Regular - Batch 03"
                      value={batchForm.name || ''} 
                      onChange={e => setBatchForm({ ...batchForm, name: e.target.value })}
                      style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px' }}>
                      Assign Instructors (Select one or more teachers) *
                    </label>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '180px', overflowY: 'auto', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '10px', background: 'rgba(7,10,19,0.95)' }}>
                      {(users || []).filter(u => u.role === 'teacher' || u.role === 'admin').map(t => {
                        const currentTeachers = batchForm.teachers || (batchForm.teacher ? [typeof batchForm.teacher === 'object' ? String(batchForm.teacher._id) : String(batchForm.teacher)] : []);
                        const isSelected = currentTeachers.includes(String(t._id));
                        return (
                          <label key={t._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', borderRadius: 'var(--radius-sm)', background: isSelected ? 'rgba(34, 197, 94, 0.12)' : 'rgba(255,255,255,0.02)', border: isSelected ? '1px solid rgba(34, 197, 94, 0.3)' : '1px solid transparent', cursor: 'pointer', userSelect: 'none' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <input 
                                type="checkbox"
                                checked={isSelected}
                                onChange={(e) => {
                                  let updated = [...currentTeachers];
                                  const tId = String(t._id);
                                  if (e.target.checked) {
                                    if (!updated.includes(tId)) updated.push(tId);
                                  } else {
                                    updated = updated.filter(id => id !== tId);
                                  }
                                  setBatchForm({
                                    ...batchForm,
                                    teachers: updated,
                                    teacher: updated[0] || ''
                                  });
                                }}
                                style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                              />
                              <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-main)' }}>{t.name} <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>({t.email})</span></span>
                            </div>
                            {isSelected && (
                              <span style={{ fontSize: '0.72rem', background: 'rgba(34, 197, 94, 0.2)', color: 'var(--secondary-color)', padding: '2px 8px', borderRadius: 'var(--radius-full)', fontWeight: 700 }}>
                                {currentTeachers[0] === String(t._id) ? 'Primary Instructor' : 'Co-Instructor'}
                              </span>
                            )}
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Calendar & Clock Input Pickers Grid */}
                  <div>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px' }}>
                      <Calendar size={14} style={{ color: 'var(--secondary-color)' }} /> Start Date (Calendar Picker) *
                    </label>
                    <input 
                      type="date"
                      required
                      value={batchForm.scheduleDate || ''}
                      onChange={e => setBatchForm({ ...batchForm, scheduleDate: e.target.value })}
                      style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none', colorScheme: 'dark' }}
                    />
                  </div>

                  {/* From Time & To Time Pickers Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>
                        <Clock size={14} style={{ color: 'var(--secondary-color)' }} /> From Time (Start) *
                      </label>
                      <input 
                        type="time"
                        required
                        value={batchForm.startTime || '14:00'}
                        onChange={e => setBatchForm({ ...batchForm, startTime: e.target.value })}
                        style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none', colorScheme: 'dark' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>
                        <Clock size={14} style={{ color: 'var(--secondary-color)' }} /> To Time (End) *
                      </label>
                      <input 
                        type="time"
                        required
                        value={batchForm.endTime || '16:00'}
                        onChange={e => setBatchForm({ ...batchForm, endTime: e.target.value })}
                        style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none', colorScheme: 'dark' }}
                      />
                    </div>
                  </div>

                  {/* Calculated Duration Display Pill */}
                  <div style={{ padding: '10px 14px', background: 'rgba(34, 197, 94, 0.08)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(34, 197, 94, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}>Calculated Class Duration:</span>
                    <span style={{ fontSize: '0.92rem', fontWeight: 800, color: 'var(--secondary-color)' }}>
                      ⏱️ {calculateBatchDuration(batchForm.startTime, batchForm.endTime) || 'Invalid Range'}
                    </span>
                  </div>

                  {/* Interactive Weekly Day & Frequency Picker */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '8px' }}>
                      Class Days / Weekly Schedule Frequency (Click days to select) *
                    </label>

                    {/* Interactive Day Pills */}
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                      {WEEK_DAYS.map(day => {
                        const isSelected = getSelectedDaysArray(batchForm.scheduleDays).includes(day);
                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() => handleToggleScheduleDay(day)}
                            style={{
                              padding: '8px 14px',
                              borderRadius: 'var(--radius-full)',
                              fontSize: '0.82rem',
                              fontWeight: 800,
                              cursor: 'pointer',
                              border: isSelected ? '1px solid var(--secondary-color)' : '1px solid var(--border-color)',
                              background: isSelected ? 'rgba(34, 197, 94, 0.2)' : 'rgba(255, 255, 255, 0.03)',
                              color: isSelected ? 'var(--secondary-color)' : 'var(--text-main)',
                              boxShadow: isSelected ? '0 0 10px rgba(34, 197, 94, 0.3)' : 'none',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              transition: 'all 0.2s ease'
                            }}
                          >
                            {isSelected && <Check size={14} />} {day}
                          </button>
                        );
                      })}
                    </div>

                    {/* Quick Schedule Presets */}
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Quick Presets:</span>
                      {[
                        { label: 'Sun / Thu', value: 'Sun / Thu' },
                        { label: 'Sat / Mon / Wed', value: 'Sat / Mon / Wed' },
                        { label: 'Sun / Tue / Thu', value: 'Sun / Tue / Thu' },
                        { label: 'Mon / Wed', value: 'Mon / Wed' },
                        { label: 'Fri / Sat', value: 'Fri / Sat' },
                        { label: 'Everyday', value: 'Sun / Mon / Tue / Wed / Thu / Fri / Sat' }
                      ].map(preset => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => setBatchForm(prev => ({ ...prev, scheduleDays: preset.value }))}
                          style={{
                            padding: '4px 10px',
                            borderRadius: 'var(--radius-sm)',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            background: 'rgba(255,255,255,0.06)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            color: 'var(--text-light)',
                            cursor: 'pointer'
                          }}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>

                    <input 
                      type="text" 
                      required 
                      placeholder="Selected Days string..."
                      value={batchForm.scheduleDays || ''} 
                      onChange={e => setBatchForm({ ...batchForm, scheduleDays: e.target.value })}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none', fontSize: '0.85rem' }}
                    />
                  </div>

                  {/* Live Visual Schedule Card Preview */}
                  <div style={{
                    background: 'rgba(34, 197, 94, 0.08)',
                    border: '1px solid rgba(34, 197, 94, 0.3)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '16px 20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}>
                    <div>
                      <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--secondary-color)', textTransform: 'uppercase', marginBottom: '2px' }}>
                        ✨ Visual Schedule Summary Preview
                      </div>
                      <div style={{ fontSize: '1.05rem', fontWeight: 900, color: '#FFFFFF' }}>
                        {batchForm.scheduleDays || 'No Days Selected'} @ {formatTimeTo12Hr(batchForm.startTime)} - {formatTimeTo12Hr(batchForm.endTime)}{calculateBatchDuration(batchForm.startTime, batchForm.endTime) ? ` (${calculateBatchDuration(batchForm.startTime, batchForm.endTime)})` : ''}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                        Cohort starts on: <strong style={{ color: 'var(--text-main)' }}>{batchForm.scheduleDate ? new Date(batchForm.scheduleDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) : 'Date not set'}</strong>
                      </div>
                    </div>
                    <Calendar style={{ color: 'var(--secondary-color)', flexShrink: 0 }} size={28} />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>Live Class Joining Link (Optional)</label>
                    <input 
                      type="url" 
                      placeholder="https://zoom.us/j/123456789 or https://meet.google.com/abc-defg-hij"
                      value={batchForm.liveClassUrl || ''} 
                      onChange={e => setBatchForm({ ...batchForm, liveClassUrl: e.target.value })}
                      style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)', outline: 'none' }}
                    />
                  </div>
                </form>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px' }}>
                  <button 
                    onClick={() => setBatchModalStep(2)}
                    className="btn btn-secondary"
                    style={{ padding: '10px 20px' }}
                  >
                    ← Previous
                  </button>
                  <button 
                    onClick={() => setBatchModalStep(4)}
                    disabled={!batchForm.name || !((Array.isArray(batchForm.teachers) && batchForm.teachers.length > 0) || batchForm.teacher)}
                    className="btn btn-cta"
                    style={{ padding: '12px 24px', fontWeight: 800, opacity: (!batchForm.name || !((Array.isArray(batchForm.teachers) && batchForm.teachers.length > 0) || batchForm.teacher)) ? 0.5 : 1 }}
                  >
                    Next: Review & Publish →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: Review & Publish */}
            {batchModalStep === 4 && (
              <div>
                <h4 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '6px', color: 'var(--secondary-color)' }}>
                  Step 4: Review & Confirm Batch Details
                </h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                  Verify all details before publishing this batch cohort to assigned students and instructors.
                </p>

                <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.88rem', marginBottom: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Batch Cohort Title:</span>
                    <strong style={{ color: 'var(--text-main)' }}>{batchForm.name}</strong>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Program Course:</span>
                    <strong style={{ color: 'var(--secondary-color)' }}>
                      {(coursesList || []).find(c => String(c._id) === String(typeof batchForm.course === 'object' ? batchForm.course?._id : batchForm.course))?.title || (typeof batchForm.course === 'object' ? batchForm.course?.title : 'Selected Program')}
                    </strong>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Assigned Instructor(s):</span>
                    <strong style={{ color: 'var(--text-main)' }}>
                      {(() => {
                        const selectedIds = (Array.isArray(batchForm.teachers) && batchForm.teachers.length > 0)
                          ? batchForm.teachers
                          : (batchForm.teacher ? [typeof batchForm.teacher === 'object' ? batchForm.teacher._id : batchForm.teacher] : []);
                        const names = selectedIds.map(id => (users || []).find(u => String(u._id) === String(id))?.name).filter(Boolean);
                        return names.length > 0 ? names.join(', ') : 'Chosen Instructor';
                      })()}
                    </strong>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Schedule (Calendar & Clock):</span>
                    <strong style={{ color: 'var(--text-main)' }}>
                      {batchForm.scheduleDays || ''} @ {formatTimeTo12Hr(batchForm.startTime)} - {formatTimeTo12Hr(batchForm.endTime)}{calculateBatchDuration(batchForm.startTime, batchForm.endTime) ? ` (${calculateBatchDuration(batchForm.startTime, batchForm.endTime)})` : ''}{batchForm.scheduleDate ? ` (Starts ${batchForm.scheduleDate})` : ''}
                    </strong>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Assigned Student Roster:</span>
                    <strong style={{ color: 'var(--cta-color)' }}>
                      {(batchForm.students || []).length} Students Selected
                    </strong>
                  </div>

                  {batchForm.liveClassUrl && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Live Class URL:</span>
                      <span style={{ color: 'var(--secondary-color)', wordBreak: 'break-all' }}>{batchForm.liveClassUrl}</span>
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <button 
                    onClick={() => setBatchModalStep(3)}
                    className="btn btn-secondary"
                    style={{ padding: '10px 20px' }}
                  >
                    ← Previous
                  </button>
                  <button 
                    onClick={handleSaveBatchModal}
                    className="btn btn-cta"
                    style={{ padding: '12px 28px', fontWeight: 800, fontSize: '0.95rem' }}
                  >
                    {editingBatchId ? 'Save & Update Batch' : 'Publish Batch Cohort'}
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

      {/* ==========================================
          DELETE CONFIRMATION WARNING POP-UP MODAL
         ========================================== */}
      {deleteConfirmModal.isOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
          background: 'rgba(5, 7, 14, 0.88)', backdropFilter: 'blur(10px)',
          zIndex: 2500, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
        }}>
          <div className="glass-panel" style={{
            width: '100%', maxWidth: '460px', padding: '32px', borderRadius: 'var(--radius-xl)',
            border: '1px solid rgba(239, 68, 68, 0.4)', background: 'rgba(15, 10, 20, 0.95)', textCenter: 'center'
          }}>
            <div style={{
              width: '56px', height: '56px', borderRadius: '50%', background: 'rgba(239, 68, 68, 0.15)',
              color: '#EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 16px auto', border: '1px solid rgba(239, 68, 68, 0.3)',
              boxShadow: '0 0 20px rgba(239, 68, 68, 0.2)'
            }}>
              <AlertTriangle size={30} />
            </div>

            <h4 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px', textAlign: 'center' }}>
              {deleteConfirmModal.title}
            </h4>
            
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '28px', lineHeight: 1.5, textAlign: 'center' }}>
              {deleteConfirmModal.message}
            </p>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button
                onClick={() => setDeleteConfirmModal(prev => ({ ...prev, isOpen: false }))}
                className="btn btn-secondary"
                style={{ padding: '10px 22px', fontWeight: 700, flex: 1 }}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (deleteConfirmModal.onConfirm) deleteConfirmModal.onConfirm();
                }}
                style={{
                  padding: '10px 22px', background: '#EF4444', color: '#FFFFFF',
                  border: 'none', borderRadius: 'var(--radius-md)', fontWeight: 800,
                  cursor: 'pointer', flex: 1, boxShadow: '0 0 12px rgba(239, 68, 68, 0.4)'
                }}
              >
                {deleteConfirmModal.confirmText || 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          USER VIEW DETAILS POP-UP MODAL
         ========================================== */}
      {selectedUserForView && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
          background: 'rgba(5, 7, 14, 0.88)', backdropFilter: 'blur(10px)',
          zIndex: 2600, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
        }}>
          <div className="glass-panel" style={{
            width: '100%', maxWidth: '660px', maxHeight: '90vh', overflowY: 'auto',
            padding: '32px', borderRadius: 'var(--radius-xl)', position: 'relative',
            border: '1px solid var(--border-color)', boxShadow: '0 20px 50px rgba(0,0,0,0.8)'
          }}>
            {/* Header Close */}
            <button 
              onClick={() => setSelectedUserForView(null)} 
              style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', color: 'var(--text-light)', cursor: 'pointer' }}
            >
              <X size={24} />
            </button>

            {/* User Header Profile Badge */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '20px' }}>
              {renderUserAvatar(selectedUserForView, 64)}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <h3 style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--text-main)', margin: 0 }}>
                    {selectedUserForView?.name || 'User Profile'}
                  </h3>
                  <span style={{
                    padding: '3px 10px', borderRadius: 'var(--radius-full)', fontSize: '0.72rem', fontWeight: 800,
                    textTransform: 'uppercase',
                    background: selectedUserForView?.role === 'admin' ? 'rgba(239, 68, 68, 0.15)' : selectedUserForView?.role === 'teacher' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(34, 197, 94, 0.15)',
                    color: selectedUserForView?.role === 'admin' ? '#EF4444' : selectedUserForView?.role === 'teacher' ? '#3B82F6' : 'var(--secondary-color)'
                  }}>
                    {selectedUserForView?.role === 'teacher' ? 'Instructor' : (selectedUserForView?.role || 'Student')}
                  </span>
                  <span style={{
                    padding: '3px 10px', borderRadius: 'var(--radius-full)', fontSize: '0.72rem', fontWeight: 800,
                    background: selectedUserForView?.isApproved ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                    color: selectedUserForView?.isApproved ? 'var(--secondary-color)' : '#EF4444'
                  }}>
                    {selectedUserForView?.isApproved ? 'Active Account' : 'Deactivated'}
                  </span>
                </div>
                <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  ID / Roll: <strong style={{ color: 'var(--secondary-color)' }}>{selectedUserForView?.rollNumber || 'N/A'}</strong> | Registered: {formatDateSafe(selectedUserForView?.createdAt)}
                </div>
              </div>
            </div>

            {/* Information Grid Sections */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', fontSize: '0.88rem' }}>
              
              {/* Account Credentials Section */}
              <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '18px' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--secondary-color)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Key size={16} /> Account Security & Credentials
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem', display: 'block' }}>Email Address</span>
                    <strong style={{ color: 'var(--text-main)' }}>{selectedUserForView?.email || 'N/A'}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem', display: 'block' }}>Account Password</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <strong style={{ color: 'var(--cta-color)' }}>
                        {showPasswordInView ? (selectedUserForView?.rawPassword || 'N/A') : '••••••••••••'}
                      </strong>
                      <button 
                        type="button" 
                        onClick={() => setShowPasswordInView(!showPasswordInView)}
                        style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0 }}
                        title="Toggle Password View"
                      >
                        <Lock size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact Numbers Section */}
              <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '18px' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--secondary-color)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Phone size={16} /> Contact & Communication Numbers
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: selectedUserForView?.role === 'student' ? '1fr 1fr 1fr' : '1fr 1fr', gap: '12px' }}>
                  <div>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem', display: 'block' }}>Primary Phone No.</span>
                    <strong style={{ color: 'var(--text-main)' }}>{selectedUserForView?.phoneNumber || 'N/A'}</strong>
                  </div>
                  {selectedUserForView?.role === 'student' && (
                    <div>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem', display: 'block' }}>Guardian Phone No. *</span>
                      <strong style={{ color: 'var(--secondary-color)' }}>{selectedUserForView?.guardianPhone || 'N/A'}</strong>
                    </div>
                  )}
                  <div>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem', display: 'block' }}>WhatsApp Number *</span>
                    <strong style={{ color: 'var(--secondary-color)' }}>{selectedUserForView?.whatsappNumber || 'N/A'}</strong>
                  </div>
                </div>
              </div>

              {/* Academic & Location Background */}
              <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '18px' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--secondary-color)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <GraduationCap size={16} /> Academic Background & Location
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  {selectedUserForView?.role === 'student' && (
                    <div style={{ gridColumn: 'span 2' }}>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem', display: 'block', marginBottom: '4px' }}>Academic Category</span>
                      <span style={{
                        display: 'inline-block',
                        padding: '4px 12px',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '0.8rem',
                        fontWeight: 800,
                        background: selectedUserForView?.academicCategory === 'O-Level/A-Level' ? 'rgba(168, 85, 247, 0.15)' : 'rgba(59, 130, 246, 0.15)',
                        color: selectedUserForView?.academicCategory === 'O-Level/A-Level' ? '#C084FC' : '#60A5FA',
                        border: selectedUserForView?.academicCategory === 'O-Level/A-Level' ? '1px solid rgba(168, 85, 247, 0.3)' : '1px solid rgba(59, 130, 246, 0.3)'
                      }}>
                        {selectedUserForView?.academicCategory === 'O-Level/A-Level' ? 'O-Level / A-Level (English Medium)' : 'SSC / HSC (General Board)'}
                      </span>
                    </div>
                  )}
                  <div>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem', display: 'block' }}>College / School / Institute</span>
                    <strong style={{ color: 'var(--text-main)' }}>{selectedUserForView?.college || selectedUserForView?.institute || 'N/A'}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem', display: 'block' }}>District / Address Location</span>
                    <strong style={{ color: 'var(--text-main)' }}>{selectedUserForView?.district || selectedUserForView?.address || 'N/A'}</strong>
                  </div>
                  <div style={{ gridColumn: 'span 2' }}>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem', display: 'block' }}>Preferred Target University / Goal Score</span>
                    <strong style={{ color: 'var(--cta-color)' }}>{selectedUserForView?.preferredUniversity || 'N/A'}</strong>
                  </div>
                </div>
              </div>

              {/* Role-specific details (Teacher Assigned Courses/Batches vs Student Enrollment) */}
              {selectedUserForView?.role === 'teacher' ? (
                <div style={{ background: 'rgba(59, 130, 246, 0.06)', border: '1px solid rgba(59, 130, 246, 0.3)', borderRadius: 'var(--radius-lg)', padding: '18px' }}>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#3B82F6', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <BookOpen size={16} /> Assigned Courses & Batches
                  </h4>
                  <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#FFFFFF' }}>
                    {getTeacherCourseAndBatchShort(selectedUserForView)}
                  </div>
                </div>
              ) : (
                <div style={{ background: 'rgba(34, 197, 94, 0.06)', border: '1px solid rgba(34, 197, 94, 0.3)', borderRadius: 'var(--radius-lg)', padding: '18px' }}>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--secondary-color)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <BookOpen size={16} /> Enrolled Course & Cohort Batch
                  </h4>
                  <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#FFFFFF' }}>
                    {getStudentCourseAndBatchShort(selectedUserForView)}
                  </div>
                </div>
              )}

            </div>

            {/* Action Footer Bar */}
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '28px', borderTop: '1px solid var(--border-color)', paddingTop: '18px' }}>
              <button 
                type="button" 
                onClick={() => setSelectedUserForView(null)} 
                className="btn btn-secondary" 
                style={{ padding: '10px 20px' }}
              >
                Close Window
              </button>
              <button 
                type="button" 
                onClick={() => {
                  const u = selectedUserForView;
                  setSelectedUserForView(null);
                  handleOpenUserModal(u);
                }} 
                className="btn btn-cta" 
                style={{ padding: '10px 24px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <Edit size={16} /> Edit Information
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ==========================================
          ISSUE TEACHER PAYMENT MODAL (ADMIN ONLY)
         ========================================== */}
      {selectedTeacherForPayout && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
          background: 'rgba(5, 7, 14, 0.88)', backdropFilter: 'blur(10px)',
          zIndex: 2600, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
        }}>
          <div className="glass-panel" style={{
            width: '100%', maxWidth: '580px', maxHeight: '90vh', overflowY: 'auto',
            padding: '28px', borderRadius: 'var(--radius-xl)', position: 'relative',
            border: '1.5px solid var(--secondary-color)', background: '#0D1426',
            boxShadow: '0 25px 50px rgba(0,0,0,0.8), var(--shadow-glow-emerald)'
          }}>
            <button 
              type="button"
              onClick={() => { setSelectedTeacherForPayout(null); setPayoutModalMsg(''); }} 
              style={{ position: 'absolute', top: '20px', right: '20px', background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <X size={16} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '18px' }}>
              {renderUserAvatar(selectedTeacherForPayout, 48)}
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 900, color: '#FFF', margin: 0 }}>
                  Issue Teacher Payment
                </h3>
                <div style={{ fontSize: '0.84rem', color: 'var(--secondary-color)', fontWeight: 700, marginTop: '2px' }}>
                  {selectedTeacherForPayout.name} • ({selectedTeacherForPayout.phoneNumber || selectedTeacherForPayout.email || 'Instructor'})
                </div>
              </div>
            </div>

            {payoutModalMsg && (
              <div style={{ padding: '12px 14px', borderRadius: 'var(--radius-md)', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#F87171', marginBottom: '18px', fontSize: '0.86rem', fontWeight: 600 }}>
                {payoutModalMsg}
              </div>
            )}

            <form onSubmit={handleReviewPayoutForm}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

                {/* 1. Payment Mode Toggle */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px', color: 'var(--text-main)' }}>
                    Payment Issuance Mode *
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <button
                      type="button"
                      onClick={() => setPayoutForm({ ...payoutForm, payoutType: 'Per Class' })}
                      style={{
                        padding: '10px',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '0.84rem',
                        fontWeight: 800,
                        border: payoutForm.payoutType === 'Per Class' ? '1.5px solid var(--secondary-color)' : '1px solid var(--border-color)',
                        background: payoutForm.payoutType === 'Per Class' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(255,255,255,0.03)',
                        color: payoutForm.payoutType === 'Per Class' ? 'var(--secondary-color)' : 'var(--text-muted)',
                        cursor: 'pointer'
                      }}
                    >
                      📚 Per Class Payout
                    </button>
                    <button
                      type="button"
                      onClick={() => setPayoutForm({ ...payoutForm, payoutType: 'Monthly', monthYear: payoutForm.monthYear || '' })}
                      style={{
                        padding: '10px',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '0.84rem',
                        fontWeight: 800,
                        border: payoutForm.payoutType === 'Monthly' ? '1.5px solid var(--secondary-color)' : '1px solid var(--border-color)',
                        background: payoutForm.payoutType === 'Monthly' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(255,255,255,0.03)',
                        color: payoutForm.payoutType === 'Monthly' ? 'var(--secondary-color)' : 'var(--text-muted)',
                        cursor: 'pointer'
                      }}
                    >
                      🗓️ Monthly Payout
                    </button>
                  </div>
                </div>

                {/* 2. Select Batch Cohort */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px', color: 'var(--text-main)' }}>
                    Target Batch Cohort
                  </label>
                  <select 
                    value={payoutForm.batchId}
                    onChange={e => setPayoutForm({ ...payoutForm, batchId: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)' }}
                  >
                    <option value="">-- General Payout / No Specific Batch --</option>
                    {(batches || []).map(b => (
                      <option key={b._id} value={b._id}>{b.name}</option>
                    ))}
                  </select>
                </div>

                {/* 3. Conditional Mode Inputs */}
                {payoutForm.payoutType === 'Per Class' ? (() => {
                  const teacherLectures = (() => {
                    if (!selectedTeacherForPayout) return [];
                    const tId = String(selectedTeacherForPayout._id);

                    // Only filter recorded class sessions (ignore PDF worksheets/slides)
                    const fromMaterials = (materials || []).filter(m => {
                      if (!m) return false;
                      const uId = String(typeof m.uploadedBy === 'object' && m.uploadedBy ? m.uploadedBy._id : m.uploadedBy);
                      const isTeacher = uId === tId;
                      const cat = (m.category || '').toLowerCase();
                      const isRecordedClass = cat.includes('recorded') || cat.includes('video');

                      if (payoutForm.batchId) {
                        const bId = String(typeof m.batch === 'object' && m.batch ? m.batch._id : m.batch);
                        return isTeacher && isRecordedClass && bId === String(payoutForm.batchId);
                      }
                      return isTeacher && isRecordedClass;
                    }).map(m => ({
                      id: String(m._id),
                      lectureNumber: m.lectureNumber || 1,
                      topic: m.topic || m.title || 'Recorded Class Session',
                      date: m.createdAt ? new Date(m.createdAt).toISOString().substring(0, 10) : new Date().toISOString().substring(0, 10),
                      batchId: m.batch ? (typeof m.batch === 'object' ? m.batch._id : m.batch) : payoutForm.batchId,
                      batchName: m.batch?.name || '',
                      source: 'Recorded Video'
                    }));

                    const fromSessions = (sessionLogs || []).filter(s => {
                      if (!s) return false;
                      const sTeacherId = String(typeof s.teacher === 'object' && s.teacher ? s.teacher._id : s.teacher || s.instructor);
                      const isTeacher = sTeacherId === tId;
                      if (payoutForm.batchId) {
                        const bId = String(typeof s.batch === 'object' && s.batch ? s.batch._id : s.batch);
                        return isTeacher && bId === String(payoutForm.batchId);
                      }
                      return isTeacher;
                    }).map(s => ({
                      id: String(s._id),
                      lectureNumber: s.lectureNumber || s.sessionIndex || 1,
                      topic: s.topic || s.title || 'Live Class Session',
                      date: s.sessionDate || s.startTime || s.createdAt ? new Date(s.sessionDate || s.startTime || s.createdAt).toISOString().substring(0, 10) : new Date().toISOString().substring(0, 10),
                      batchId: s.batch ? (typeof s.batch === 'object' ? s.batch._id : s.batch) : payoutForm.batchId,
                      batchName: s.batch?.name || '',
                      source: 'Live Session'
                    }));

                    const combined = [...fromMaterials, ...fromSessions];
                    const uniqueList = [];
                    const seenKeys = new Set();
                    for (const item of combined) {
                      const key = `${item.lectureNumber}-${(item.topic || '').toLowerCase()}`;
                      if (!seenKeys.has(key)) {
                        seenKeys.add(key);
                        uniqueList.push(item);
                      }
                    }
                    return uniqueList;
                  })();

                  return (
                    <div style={{ background: 'rgba(255,255,255,0.02)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--secondary-color)', textTransform: 'uppercase' }}>
                        Conducted Lecture Details:
                      </div>

                      {/* Conducted Lecture Dropdown Selector */}
                      <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px', color: 'var(--secondary-color)' }}>
                          Select Conducted Recorded Session from Log *
                        </label>
                        <select
                          value={payoutForm.selectedLectureId || ''}
                          onChange={(e) => {
                            const selectedId = e.target.value;
                            if (selectedId === 'custom' || !selectedId) {
                              setPayoutForm({
                                ...payoutForm,
                                selectedLectureId: selectedId,
                                lectureNumber: 1,
                                lectureTopic: '',
                                lectureDate: new Date().toISOString().substring(0, 10)
                              });
                            } else {
                              const selectedLec = teacherLectures.find(l => l.id === selectedId);
                              if (selectedLec) {
                                setPayoutForm({
                                  ...payoutForm,
                                  selectedLectureId: selectedId,
                                  batchId: selectedLec.batchId || payoutForm.batchId,
                                  lectureNumber: selectedLec.lectureNumber,
                                  lectureTopic: selectedLec.topic,
                                  lectureDate: selectedLec.date
                                });
                              }
                            }
                          }}
                          style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--secondary-color)', background: 'rgba(7,10,19,0.95)', color: '#FFFFFF', fontSize: '0.85rem', fontWeight: 700 }}
                        >
                          <option value="">-- Choose Recorded Session ({teacherLectures.length} Logged) --</option>
                          {teacherLectures.map(l => (
                            <option key={l.id} value={l.id}>
                              Lecture #{l.lectureNumber}: {l.topic} {l.batchName ? `[${l.batchName}]` : ''} ({l.date})
                            </option>
                          ))}
                          <option value="custom">✏️ Enter Custom / Unlisted Lecture Details Manually...</option>
                        </select>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '10px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px', color: 'var(--text-muted)' }}>Lecture No. *</label>
                          <input 
                            type="number" 
                            min="1" 
                            value={payoutForm.lectureNumber}
                            onChange={e => setPayoutForm({ ...payoutForm, lectureNumber: e.target.value })}
                            style={{ width: '100%', padding: '8px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px', color: 'var(--text-muted)' }}>Class Topic / Title</label>
                          <input 
                            type="text" 
                            placeholder="e.g. Grammar Session 03 / Reading Practice"
                            value={payoutForm.lectureTopic}
                            onChange={e => setPayoutForm({ ...payoutForm, lectureTopic: e.target.value })}
                            style={{ width: '100%', padding: '8px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                          />
                        </div>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px', color: 'var(--text-muted)' }}>Conducted Date</label>
                        <input 
                          type="date" 
                          value={payoutForm.lectureDate}
                          onChange={e => setPayoutForm({ ...payoutForm, lectureDate: e.target.value })}
                          style={{ width: '100%', padding: '8px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.9)', color: 'var(--text-main)' }}
                        />
                      </div>
                    </div>
                  );
                })() : (
                  <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 800, color: 'var(--secondary-color)', textTransform: 'uppercase' }}>
                      Select Compensation Month &amp; Year *
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '10px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 700, marginBottom: '4px', color: 'var(--text-muted)' }}>Month *</label>
                        <select
                          value={payoutForm.month || ''}
                          onChange={(e) => {
                            const m = e.target.value;
                            const y = payoutForm.year || new Date().getFullYear().toString();
                            const combined = m && y ? `${m} ${y}` : '';
                            setPayoutForm({ ...payoutForm, month: m, year: y, monthYear: combined });
                          }}
                          style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--secondary-color)', background: 'rgba(7,10,19,0.95)', color: '#FFFFFF', fontSize: '0.86rem', fontWeight: 700 }}
                        >
                          <option value="">-- Select Month --</option>
                          {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map(m => (
                            <option key={m} value={m}>{m}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 700, marginBottom: '4px', color: 'var(--text-muted)' }}>Year *</label>
                        <select
                          value={payoutForm.year || ''}
                          onChange={(e) => {
                            const y = e.target.value;
                            const m = payoutForm.month || '';
                            const combined = m && y ? `${m} ${y}` : '';
                            setPayoutForm({ ...payoutForm, year: y, monthYear: combined });
                          }}
                          style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--secondary-color)', background: 'rgba(7,10,19,0.95)', color: '#FFFFFF', fontSize: '0.86rem', fontWeight: 700 }}
                        >
                          <option value="">-- Year --</option>
                          {[2024, 2025, 2026, 2027, 2028].map(y => (
                            <option key={y} value={y.toString()}>{y}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {payoutForm.month && payoutForm.year && (
                      <div style={{ fontSize: '0.78rem', color: 'var(--secondary-color)', fontWeight: 800, marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <CheckCircle2 size={13} /> Selected Period: {payoutForm.month} {payoutForm.year}
                      </div>
                    )}
                  </div>
                )}

                {/* 4. Payment Amount (BDT) */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px', color: 'var(--text-main)' }}>
                    Payout Amount (BDT) *
                  </label>
                  <input 
                    type="number" 
                    min="1" 
                    required
                    value={payoutForm.amount}
                    onChange={e => setPayoutForm({ ...payoutForm, amount: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--secondary-color)', fontWeight: 900, fontSize: '1.1rem' }}
                  />
                </div>

                {/* 5. Admin Notes */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px', color: 'var(--text-main)' }}>
                    Admin Remarks / Reference Note
                  </label>
                  <input 
                    type="text" 
                    value={payoutForm.adminNotes}
                    onChange={e => setPayoutForm({ ...payoutForm, adminNotes: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-main)' }}
                  />
                </div>

                {/* Modal Footer Controls */}
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '10px' }}>
                  <button 
                    type="button"
                    onClick={() => setSelectedTeacherForPayout(null)}
                    className="btn btn-secondary"
                    style={{ padding: '10px 18px' }}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="btn btn-primary"
                    style={{ padding: '10px 22px', fontWeight: 800 }}
                  >
                    Review &amp; Issue Payment →
                  </button>
                </div>

              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==========================================
          PAYMENT ISSUANCE CONFIRMATION MODAL
         ========================================== */}
      {showPayoutConfirmModal && selectedTeacherForPayout && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
          background: 'rgba(5, 7, 14, 0.94)', backdropFilter: 'blur(16px)',
          zIndex: 2700, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
        }}>
          <div className="glass-panel" style={{
            width: '100%', maxWidth: '480px', padding: '28px', borderRadius: 'var(--radius-xl)',
            border: '2px solid var(--cta-color)', background: '#0D1426', textAlign: 'center'
          }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'rgba(245, 158, 11, 0.15)', border: '2px solid var(--cta-color)', color: 'var(--cta-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto' }}>
              <AlertTriangle size={28} />
            </div>

            <h3 style={{ fontSize: '1.25rem', fontWeight: 900, color: '#FFF', marginBottom: '8px' }}>
              Confirm Teacher Payment Issuance?
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.5, marginBottom: '20px' }}>
              Are you sure you want to issue a payment of <strong style={{ color: 'var(--secondary-color)', fontSize: '1rem' }}>৳ {Number(payoutForm.amount).toLocaleString()} BDT</strong> to <strong style={{ color: '#FFF' }}>{selectedTeacherForPayout.name}</strong> for {payoutForm.payoutType === 'Monthly' ? `Monthly Payout (${payoutForm.monthYear})` : `Class Lecture #${payoutForm.lectureNumber}`}?
            </p>

            <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: 'var(--radius-md)', padding: '12px', color: '#F87171', fontSize: '0.78rem', fontWeight: 700, marginBottom: '24px', textAlign: 'left' }}>
              ⚠️ Permanent Record Notice: Once issued, this teacher payout transaction will be recorded permanently in the financial database and cannot be modified or reversed afterwards.
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button 
                type="button"
                disabled={isSubmittingPayout}
                onClick={() => setShowPayoutConfirmModal(false)}
                className="btn btn-secondary"
                style={{ flex: 1, padding: '11px', fontWeight: 800 }}
              >
                No, Decline
              </button>
              <button 
                type="button"
                disabled={isSubmittingPayout}
                onClick={handleConfirmIssuePayout}
                className="btn btn-primary"
                style={{ flex: 1, padding: '11px', fontWeight: 900, background: '#22C55E', borderColor: '#22C55E', color: '#070A13' }}
              >
                {isSubmittingPayout ? 'Issuing Payment...' : 'Yes, Issue Payment'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          BATCH ANALYTICS & ROSTER REPORT MODAL
         ========================================== */}
      {isReportModalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
          background: 'rgba(5, 7, 14, 0.92)', backdropFilter: 'blur(14px)',
          zIndex: 2500, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
        }}>
          <div className="glass-panel" style={{
            width: '100%', maxWidth: '960px', maxHeight: '92vh', overflowY: 'auto',
            padding: '32px', borderRadius: 'var(--radius-xl)', position: 'relative',
            border: '1.5px solid var(--border-color)', boxShadow: '0 20px 60px rgba(0,0,0,0.9)'
          }}>
            {/* Header Close */}
            <button 
              onClick={() => { setIsReportModalOpen(false); setReportData(null); }} 
              style={{ position: 'absolute', top: '24px', right: '24px', background: 'none', border: 'none', color: 'var(--text-light)', cursor: 'pointer' }}
            >
              <X size={24} />
            </button>

            {reportLoading ? (
              <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
                <div style={{ width: '36px', height: '36px', border: '3px solid rgba(255,255,255,0.1)', borderTopColor: 'var(--secondary-color)', borderRadius: '50%', margin: '0 auto 16px auto', animation: 'spin 1s linear infinite' }} />
                <div style={{ fontSize: '1rem', fontWeight: 600 }}>Loading Batch Analytics & Report...</div>
              </div>
            ) : reportData ? (
              <div>
                {/* Header Title & Actions */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '20px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.73rem', background: 'rgba(59, 130, 246, 0.15)', color: '#3B82F6', padding: '3px 10px', borderRadius: 'var(--radius-full)', fontWeight: 800, border: '1px solid rgba(59, 130, 246, 0.3)' }}>
                        {reportData.batch?.course?.title || 'Academic Program'}
                      </span>
                      <span style={{ fontSize: '0.73rem', background: 'rgba(255, 255, 255, 0.05)', color: 'var(--text-muted)', padding: '3px 10px', borderRadius: 'var(--radius-full)', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                        📅 {reportData.batch?.schedule}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--text-main)', margin: '0 0 8px 0' }}>
                      {reportData.batch?.name}
                    </h3>

                    {/* Instructor Chip */}
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '4px 10px 4px 6px', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-full)', border: '1px solid rgba(255,255,255,0.07)' }}>
                      <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '0.7rem', fontWeight: 900 }}>
                        {(reportData.batch?.teacher?.name || 'U').charAt(0).toUpperCase()}
                      </div>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Instructor: <strong style={{ color: 'var(--text-main)' }}>{reportData.batch?.teacher?.name || 'Unassigned'}</strong>
                        {reportData.batch?.teacher?.email ? ` (${reportData.batch.teacher.email})` : ''}
                      </span>
                    </div>
                  </div>

                  <button 
                    onClick={() => window.print()} 
                    className="btn btn-secondary" 
                    style={{ padding: '9px 18px', fontSize: '0.84rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px', borderRadius: 'var(--radius-md)' }}
                  >
                    <FileText size={15} /> Export / Print Report
                  </button>
                </div>

                {/* TOP STAT METRIC CARDS */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '28px' }}>
                  
                  {/* Stat 1: Lectures Covered Progress */}
                  <div className="glass-panel" style={{ padding: '18px', borderRadius: 'var(--radius-xl)', borderTop: '3px solid #3B82F6' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        Lectures Covered
                      </div>
                      <BookOpen size={16} style={{ color: '#3B82F6' }} />
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--text-main)' }}>
                      {reportData.summary?.totalSessionsConducted || 0} <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)', fontWeight: 600 }}>/ {reportData.summary?.totalProgramClasses || 24} Classes</span>
                    </div>
                    <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: 'var(--radius-full)', marginTop: '10px', overflow: 'hidden' }}>
                      <div style={{ width: `${reportData.summary?.lecturesProgressPercent || 0}%`, height: '100%', background: 'linear-gradient(90deg, #3B82F6, #1D4ED8)', borderRadius: 'var(--radius-full)' }} />
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px', textAlign: 'right', fontWeight: 700 }}>
                      {reportData.summary?.lecturesProgressPercent || 0}% Completed
                    </div>
                  </div>

                  {/* Stat 2: Attendance Rate */}
                  <div className="glass-panel" style={{ padding: '18px', borderRadius: 'var(--radius-xl)', borderTop: '3px solid #22C55E' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        {user.role === 'student' ? 'My Attendance Rate' : 'Avg Batch Attendance'}
                      </div>
                      <CheckSquare size={16} style={{ color: '#22C55E' }} />
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 900, color: (user.role === 'student' ? (reportData.myPersonalStats?.attendanceRate || 100) : (reportData.summary?.averageBatchAttendanceRate || 100)) >= 80 ? '#22C55E' : '#EAB308' }}>
                      {user.role === 'student' ? `${reportData.myPersonalStats?.attendanceRate || 100}%` : `${reportData.summary?.averageBatchAttendanceRate || 100}%`}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '6px', fontWeight: 600 }}>
                      {user.role === 'student'
                        ? `${reportData.myPersonalStats?.presentCount || 0} Attended | ${reportData.myPersonalStats?.absentCount || 0} Missed`
                        : `${reportData.summary?.totalSessionsConducted || 0} Total Logged Sessions`}
                    </div>
                  </div>

                  {/* Stat 3: Enrolled Students */}
                  <div className="glass-panel" style={{ padding: '18px', borderRadius: 'var(--radius-xl)', borderTop: '3px solid #A855F7' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        {user.role === 'student' ? 'My Total Classes' : 'Enrolled Roster'}
                      </div>
                      <Users size={16} style={{ color: '#A855F7' }} />
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--text-main)' }}>
                      {user.role === 'student'
                        ? `${reportData.summary?.totalSessionsConducted || 0} Held`
                        : `${reportData.batch?.studentsCount || 0} ${(reportData.batch?.studentsCount === 1) ? 'Student' : 'Students'}`}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '6px', fontWeight: 600 }}>
                      {user.role === 'student' ? 'Active Enrolled Student' : 'Assigned Roster Cohort'}
                    </div>
                  </div>

                  {/* Stat 4: Resources Uploaded */}
                  <div className="glass-panel" style={{ padding: '18px', borderRadius: 'var(--radius-xl)', borderTop: '3px solid #EAB308' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        Batch Resources
                      </div>
                      <FileText size={16} style={{ color: '#EAB308' }} />
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--text-main)' }}>
                      {reportData.summary?.materialsCount || 0} <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)', fontWeight: 600 }}>Files</span>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '6px', fontWeight: 600 }}>
                      {reportData.summary?.recordedClassesCount || 0} Recorded Playbacks
                    </div>
                  </div>
                </div>

                {/* TAB NAVIGATION FOR ADMIN / TEACHER vs STUDENT */}
                {user.role !== 'student' ? (
                  <div>
                    <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-color)', marginBottom: '20px' }}>
                      <button
                        onClick={() => setReportActiveTab('summary')}
                        style={{
                          padding: '10px 18px', background: 'none', border: 'none',
                          borderBottom: reportActiveTab === 'summary' ? '2px solid #3B82F6' : '2px solid transparent',
                          color: reportActiveTab === 'summary' ? '#3B82F6' : 'var(--text-muted)',
                          fontWeight: 800, cursor: 'pointer', fontSize: '0.88rem'
                        }}
                      >
                        👥 Student Roster Analytics ({reportData.studentRoster?.length || 0})
                      </button>
                      <button
                        onClick={() => setReportActiveTab('sessions')}
                        style={{
                          padding: '10px 18px', background: 'none', border: 'none',
                          borderBottom: reportActiveTab === 'sessions' ? '2px solid #3B82F6' : '2px solid transparent',
                          color: reportActiveTab === 'sessions' ? '#3B82F6' : 'var(--text-muted)',
                          fontWeight: 800, cursor: 'pointer', fontSize: '0.88rem'
                        }}
                      >
                        📅 Class Session Log &amp; History ({(reportData.sessionLogs?.length || reportData.attendanceLogs?.length || 0)})
                      </button>
                    </div>

                    {/* TAB 1: STUDENT ROSTER ANALYTICS TABLE */}
                    {reportActiveTab === 'summary' && (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                          <div style={{ position: 'relative', width: '280px' }}>
                            <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                            <input 
                              type="text"
                              placeholder="Search student roster..."
                              value={reportSearchQuery}
                              onChange={e => setReportSearchQuery(e.target.value)}
                              style={{ width: '100%', padding: '8px 12px 8px 36px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.95)', color: 'var(--text-main)', fontSize: '0.84rem', fontWeight: 600 }}
                            />
                          </div>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                            Displaying {reportData.studentRoster?.length || 0} enrolled students
                          </span>
                        </div>

                        <div style={{ overflowX: 'auto', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-xl)', background: 'rgba(7,10,19,0.7)', boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}>
                          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem', textAlign: 'left' }}>
                            <thead>
                              <tr style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                                <th style={{ padding: '14px 20px', whiteSpace: 'nowrap' }}>Student Name</th>
                                <th style={{ padding: '14px 20px', whiteSpace: 'nowrap' }}>Email / Contact</th>
                                <th style={{ padding: '14px 20px', textAlign: 'center', whiteSpace: 'nowrap' }}>Presents</th>
                                <th style={{ padding: '14px 20px', textAlign: 'center', whiteSpace: 'nowrap' }}>Absents</th>
                                <th style={{ padding: '14px 20px', textAlign: 'center', whiteSpace: 'nowrap' }}>Attendance Rate</th>
                                <th style={{ padding: '14px 20px', textAlign: 'center', whiteSpace: 'nowrap' }}>Performance Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {(reportData.studentRoster || [])
                                .filter(r => (r.student?.name || '').toLowerCase().includes(reportSearchQuery.toLowerCase()) || (r.student?.email || '').toLowerCase().includes(reportSearchQuery.toLowerCase()))
                                .map((r, idx) => {
                                  const name = r.student?.name || 'Student';
                                  const email = r.student?.email || 'N/A';
                                  const initial = name.charAt(0).toUpperCase();

                                  const rate = r.attendanceRate || 0;
                                  const isExcellent = rate >= 85;
                                  const isSatisfactory = rate >= 70 && rate < 85;
                                  const statusLabel = isExcellent ? '🌟 Excellent' : isSatisfactory ? '⚡ Satisfactory' : '⚠️ Needs Support';

                                  const statusBg = isExcellent ? 'rgba(34, 197, 94, 0.15)' : isSatisfactory ? 'rgba(234, 179, 8, 0.15)' : 'rgba(239, 68, 68, 0.15)';
                                  const statusColor = isExcellent ? '#22C55E' : isSatisfactory ? '#EAB308' : '#EF4444';
                                  const statusBorder = isExcellent ? 'rgba(34, 197, 94, 0.3)' : isSatisfactory ? 'rgba(234, 179, 8, 0.3)' : 'rgba(239, 68, 68, 0.3)';

                                  return (
                                    <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'background 0.2s ease' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                      <td style={{ padding: '14px 20px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                          <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, rgba(59,130,246,0.3), rgba(37,99,235,0.15))', color: '#60A5FA', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.82rem', fontWeight: 900, border: '1px solid rgba(96,165,250,0.3)', flexShrink: 0 }}>
                                            {initial}
                                          </div>
                                          <span style={{ fontWeight: 800, color: 'var(--text-main)', fontSize: '0.92rem' }}>{name}</span>
                                        </div>
                                      </td>

                                      <td style={{ padding: '14px 20px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                                        {email}
                                      </td>

                                      <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                                        <span style={{ padding: '4px 12px', borderRadius: 'var(--radius-full)', background: 'rgba(34, 197, 94, 0.12)', color: '#22C55E', fontWeight: 800, fontSize: '0.8rem', border: '1px solid rgba(34, 197, 94, 0.25)', whiteSpace: 'nowrap' }}>
                                          {r.presentCount} Present
                                        </span>
                                      </td>

                                      <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                                        <span style={{ padding: '4px 12px', borderRadius: 'var(--radius-full)', background: 'rgba(239, 68, 68, 0.12)', color: '#EF4444', fontWeight: 800, fontSize: '0.8rem', border: '1px solid rgba(239, 68, 68, 0.25)', whiteSpace: 'nowrap' }}>
                                          {r.absentCount} Absent
                                        </span>
                                      </td>

                                      <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                                        <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                                          <span style={{ fontWeight: 900, color: statusColor, fontSize: '0.92rem' }}>
                                            {rate}%
                                          </span>
                                          <div style={{ width: '60px', height: '4px', background: 'rgba(255,255,255,0.08)', borderRadius: '2px', overflow: 'hidden' }}>
                                            <div style={{ width: `${Math.min(100, Math.max(0, rate))}%`, height: '100%', background: statusColor }} />
                                          </div>
                                        </div>
                                      </td>

                                      <td style={{ padding: '14px 20px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                                        <span style={{
                                          padding: '6px 14px', borderRadius: 'var(--radius-full)', fontSize: '0.76rem', fontWeight: 800,
                                          background: statusBg, color: statusColor, border: `1px solid ${statusBorder}`, whiteSpace: 'nowrap', display: 'inline-block'
                                        }}>
                                          {statusLabel}
                                        </span>
                                      </td>
                                    </tr>
                                  );
                                })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* TAB 2: CLASS SESSION LOG & ATTENDANCE HISTORY */}
                    {reportActiveTab === 'sessions' && (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                          <h4 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0 }}>
                            Session Duration Logs & Attendance History ({(reportData.sessionLogs?.length || reportData.attendanceLogs?.length || 0)} Recorded Lectures)
                          </h4>
                        </div>

                        {((reportData.sessionLogs?.length || 0) === 0 && (reportData.attendanceLogs?.length || 0) === 0) ? (
                          <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-lg)' }}>
                            No class sessions recorded yet. Start lectures from the batch card to record session duration and attendance logs.
                          </div>
                        ) : (reportData.sessionLogs && reportData.sessionLogs.length > 0) ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                            {reportData.sessionLogs.map((sess, idx) => {
                              const startD = sess.startTime ? new Date(sess.startTime) : null;
                              const endD = sess.endTime ? new Date(sess.endTime) : null;
                              const dateStr = startD ? startD.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A';
                              const startTimeStr = startD ? startD.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : 'N/A';
                              const endTimeStr = endD ? endD.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : (sess.status === 'Live' ? 'In Progress' : 'N/A');

                              const dur = sess.durationMinutes || 0;
                              const hours = Math.floor(dur / 60);
                              const mins = dur % 60;
                              const durStr = sess.status === 'Live' ? 'Live Now' : (hours > 0 ? `${hours} hr ${mins} mins` : `${mins} mins`);

                              return (
                                <div key={sess._id || idx} style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid var(--border-color)', padding: '18px 20px', borderRadius: 'var(--radius-lg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                                  <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                      <span style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--secondary-color)' }}>
                                        Lecture #{sess.lectureNumber}
                                      </span>
                                      {sess.topic && (
                                        <span style={{ fontSize: '0.85rem', color: 'var(--text-main)', fontWeight: 700 }}>
                                          • {sess.topic}
                                        </span>
                                      )}
                                      <span style={{
                                        fontSize: '0.72rem', fontWeight: 800, padding: '2px 8px', borderRadius: 'var(--radius-full)',
                                        background: sess.status === 'Live' ? 'rgba(239,68,68,0.2)' : 'rgba(34,197,94,0.15)',
                                        color: sess.status === 'Live' ? '#EF4444' : 'var(--secondary-color)'
                                      }}>
                                        {sess.status === 'Live' ? '● LIVE' : 'COMPLETED'}
                                      </span>
                                    </div>

                                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '6px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                                      <span>📅 Date: <strong style={{ color: 'var(--text-light)' }}>{dateStr}</strong> ({sess.dayOfWeek || 'Scheduled Day'})</span>
                                      <span>⏱️ Timings: <strong style={{ color: 'var(--text-light)' }}>{startTimeStr} – {endTimeStr}</strong></span>
                                      <span>⏳ Duration: <strong style={{ color: '#3B82F6' }}>{durStr}</strong></span>
                                    </div>
                                  </div>

                                  <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                                    <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--secondary-color)', background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.3)', padding: '4px 14px', borderRadius: 'var(--radius-full)' }}>
                                      👥 {sess.presentCount} / {sess.totalStudentsCount} Present ({sess.attendancePercent}%)
                                    </span>
                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                      Instructor: {sess.teacher?.name || reportData.batch?.teacher?.name || 'Assigned Instructor'}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {reportData.attendanceLogs.map((log, idx) => {
                              const presentStudents = (log.records || []).filter(r => r.status === 'Present').length;
                              const totalRecords = (log.records || []).length;
                              return (
                                <div key={idx} style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid var(--border-color)', padding: '16px 20px', borderRadius: 'var(--radius-lg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <div>
                                    <div style={{ fontSize: '0.92rem', fontWeight: 800, color: 'var(--text-main)' }}>
                                      Lecture Session #{reportData.attendanceLogs.length - idx}
                                    </div>
                                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                                      Date: {formatDateSafe(log.date)} | Marked by: <strong>{log.markedBy?.name || 'Instructor'}</strong>
                                    </div>
                                  </div>
                                  <div style={{ textAlign: 'right' }}>
                                    <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--secondary-color)', background: 'rgba(34,197,94,0.1)', padding: '4px 12px', borderRadius: 'var(--radius-full)' }}>
                                      {presentStudents} / {totalRecords} Present
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  /* STUDENT LIMITED PRIVACY VIEW */
                  <div>
                    <div style={{ background: 'rgba(34, 197, 94, 0.06)', border: '1px solid rgba(34, 197, 94, 0.3)', borderRadius: 'var(--radius-xl)', padding: '20px', marginBottom: '24px' }}>
                      <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--secondary-color)', marginBottom: '8px' }}>
                        My Attendance & Class Record
                      </h4>
                      <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', margin: 0 }}>
                        Here is your personalized attendance log for <strong>{reportData.batch?.name}</strong>.
                      </p>
                    </div>

                    {/* Student Personal Attendance History Table */}
                    <div style={{ border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                        <thead>
                          <tr style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--border-color)', textAlign: 'left', color: 'var(--text-light)', fontSize: '0.78rem', textTransform: 'uppercase' }}>
                            <th style={{ padding: '12px 16px' }}>Date</th>
                            <th style={{ padding: '12px 16px' }}>Class Session</th>
                            <th style={{ padding: '12px 16px' }}>Instructor Status</th>
                            <th style={{ padding: '12px 16px' }}>My Attendance</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(reportData.attendanceLogs || []).length === 0 ? (
                            <tr>
                              <td colSpan="4" style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                No sessions logged yet for this batch.
                              </td>
                            </tr>
                          ) : (
                            reportData.attendanceLogs.map((log, idx) => (
                              <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                                <td style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--text-main)' }}>
                                  {formatDateSafe(log.date)}
                                </td>
                                <td style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>
                                  Lecture #{reportData.attendanceLogs.length - idx}
                                </td>
                                <td style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>
                                  Teacher {log.teacherStatus || 'Present'}
                                </td>
                                <td style={{ padding: '12px 16px' }}>
                                  <span style={{
                                    padding: '3px 12px', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 800,
                                    background: log.myStatus === 'Present' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                                    color: log.myStatus === 'Present' ? 'var(--secondary-color)' : '#EF4444'
                                  }}>
                                    {log.myStatus || 'Present'}
                                  </span>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Modal Footer */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '28px', borderTop: '1px solid var(--border-color)', paddingTop: '18px' }}>
                  <button 
                    onClick={() => { setIsReportModalOpen(false); setReportData(null); }} 
                    className="btn btn-secondary" 
                    style={{ padding: '10px 24px', fontWeight: 700 }}
                  >
                    Close Report
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* ==========================================
          EDIT GOOGLE MEET / LIVE CLASS LINK MODAL
         ========================================== */}
      {editingLiveLinkBatch && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
          background: 'rgba(5, 7, 14, 0.92)', backdropFilter: 'blur(12px)',
          zIndex: 2600, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
        }}>
          <div className="glass-panel" style={{
            width: '100%', maxWidth: '520px', padding: '32px', borderRadius: 'var(--radius-xl)',
            position: 'relative', border: '1.5px solid var(--border-color)', boxShadow: '0 20px 60px rgba(0,0,0,0.9)'
          }}>
            <button 
              onClick={() => setEditingLiveLinkBatch(null)} 
              style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', color: 'var(--text-light)', cursor: 'pointer' }}
            >
              <X size={22} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
              <div style={{ padding: '10px', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.15)', color: '#3B82F6' }}>
                <Video size={24} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>Set Google Meet / Live Link</h3>
                <span style={{ fontSize: '0.82rem', color: 'var(--secondary-color)', fontWeight: 700 }}>{editingLiveLinkBatch.name}</span>
              </div>
            </div>

            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '20px', lineHeight: 1.5 }}>
              Paste your Google Meet or Zoom URL below. When saved, the glowing <strong>"Join Live Class"</strong> button will automatically appear for all enrolled students, teachers, and administrators.
            </p>

            {liveLinkMsg && (
              <div style={{
                padding: '10px 14px', borderRadius: 'var(--radius-md)', marginBottom: '18px', fontSize: '0.85rem', fontWeight: 700,
                background: liveLinkMsg.includes('successfully') ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                color: liveLinkMsg.includes('successfully') ? 'var(--secondary-color)' : '#EF4444',
                border: liveLinkMsg.includes('successfully') ? '1px solid rgba(34, 197, 94, 0.3)' : '1px solid rgba(239, 68, 68, 0.3)'
              }}>
                {liveLinkMsg}
              </div>
            )}

            <form onSubmit={handleSaveLiveClassLink} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px', color: 'var(--text-main)' }}>
                    Lecture # *
                  </label>
                  <input 
                    type="number"
                    min="1"
                    max={editingLiveLinkBatch.totalClasses || 24}
                    required
                    value={lectureNumberInput}
                    onChange={e => setLectureNumberInput(e.target.value)}
                    style={{
                      width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.9)',
                      color: 'var(--text-main)', fontSize: '0.9rem', fontWeight: 800
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px', color: 'var(--text-main)' }}>
                    Lecture Topic / Subject (Optional)
                  </label>
                  <input 
                    type="text"
                    placeholder="e.g. Grammar & Writing Task 2"
                    value={lectureTopicInput}
                    onChange={e => setLectureTopicInput(e.target.value)}
                    style={{
                      width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.9)',
                      color: 'var(--text-main)', fontSize: '0.9rem'
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px', color: 'var(--text-main)' }}>
                  Google Meet / Zoom URL *
                </label>
                <input 
                  type="url"
                  required
                  placeholder="https://meet.google.com/abc-defg-hij"
                  value={liveLinkInput}
                  onChange={e => setLiveLinkInput(e.target.value)}
                  style={{
                    width: '100%', padding: '12px 14px', borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)', background: 'rgba(7,10,19,0.9)',
                    color: 'var(--text-main)', fontSize: '0.9rem'
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '8px' }}>
                <button 
                  type="button" 
                  onClick={() => setEditingLiveLinkBatch(null)} 
                  className="btn btn-secondary"
                  style={{ padding: '10px 20px' }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  style={{ padding: '10px 24px', fontWeight: 800 }}
                >
                  Save Lecture & Live Link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==========================================
          FULL DETAILED COMPLAINT INSPECTOR POPUP MODAL (ADMIN)
         ========================================== */}
      {selectedComplaintDetail && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
          background: 'rgba(5, 7, 14, 0.88)', backdropFilter: 'blur(10px)',
          zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
        }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '680px', maxHeight: '90vh', overflowY: 'auto', padding: '32px', borderRadius: 'var(--radius-xl)', position: 'relative' }}>
            
            {/* Close Button */}
            <button 
              onClick={() => setSelectedComplaintDetail(null)} 
              style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', color: 'var(--text-light)', cursor: 'pointer' }}
            >
              <X size={24} />
            </button>

            {/* Header */}
            <div style={{ marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.75rem', background: 'rgba(255,255,255,0.08)', color: 'var(--text-main)', padding: '3px 10px', borderRadius: 'var(--radius-full)', fontWeight: 800 }}>
                  {selectedComplaintDetail.category}
                </span>
                <span style={{
                  fontSize: '0.75rem', fontWeight: 800, padding: '3px 12px', borderRadius: 'var(--radius-full)',
                  background: selectedComplaintDetail.status === 'Resolved' ? 'rgba(34,197,94,0.15)' : selectedComplaintDetail.status === 'Under Investigation' ? 'rgba(59,130,246,0.15)' : 'rgba(245,158,11,0.15)',
                  color: selectedComplaintDetail.status === 'Resolved' ? '#22C55E' : selectedComplaintDetail.status === 'Under Investigation' ? '#3B82F6' : '#F59E0B',
                  border: selectedComplaintDetail.status === 'Resolved' ? '1px solid rgba(34,197,94,0.3)' : selectedComplaintDetail.status === 'Under Investigation' ? '1px solid rgba(59,130,246,0.3)' : '1px solid rgba(245,158,11,0.3)'
                }}>
                  {selectedComplaintDetail.status}
                </span>
              </div>

              <h3 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '0 0 6px 0', color: 'var(--text-main)' }}>
                {selectedComplaintDetail.title}
              </h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
                Submitted on {new Date(selectedComplaintDetail.createdAt).toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>

            {/* Student Profile Card Details */}
            <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '16px 20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', marginBottom: '20px' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--secondary-color)', textTransform: 'uppercase', marginBottom: '10px' }}>
                👤 Student Account Information
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', fontSize: '0.85rem' }}>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>Student Name</span>
                  <strong style={{ color: 'var(--text-main)' }}>{selectedComplaintDetail.student?.name || 'N/A'}</strong>
                </div>

                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>Roll / ID Number</span>
                  <strong style={{ color: 'var(--secondary-color)' }}>{selectedComplaintDetail.student?.rollNumber || 'N/A'}</strong>
                </div>

                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>Contact Email</span>
                  <span style={{ color: 'var(--text-main)' }}>{selectedComplaintDetail.student?.email || 'N/A'}</span>
                </div>

                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>Phone Number</span>
                  <span style={{ color: 'var(--text-main)' }}>{selectedComplaintDetail.student?.phoneNumber || 'N/A'}</span>
                </div>

                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>Academic Category</span>
                  <span style={{ color: '#3B82F6', fontWeight: 700 }}>{selectedComplaintDetail.student?.academicCategory || 'SSC/HSC'}</span>
                </div>

                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>Assigned Batch Cohort</span>
                  <strong style={{ color: selectedComplaintDetail.studentBatch?.name ? 'var(--secondary-color)' : 'var(--text-muted)' }}>
                    {selectedComplaintDetail.studentBatch?.name ? `${selectedComplaintDetail.studentBatch.name} (${selectedComplaintDetail.studentBatch.courseTitle})` : 'None Assigned'}
                  </strong>
                </div>
              </div>
            </div>

            {/* Complaint Description */}
            <div style={{ marginBottom: '20px' }}>
              <h5 style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '6px', textTransform: 'uppercase' }}>
                Situation Description
              </h5>
              <div style={{ background: 'rgba(7, 10, 19, 0.5)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', fontSize: '0.9rem', color: 'var(--text-main)', lineHeight: 1.6, whiteSpace: 'pre-line' }}>
                {selectedComplaintDetail.description}
              </div>
            </div>

            {/* Attachments: Proof Photo & Link */}
            {(selectedComplaintDetail.proofImage || selectedComplaintDetail.externalLink) && (
              <div style={{ marginBottom: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {selectedComplaintDetail.proofImage && (
                  <div>
                    <h5 style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '6px', textTransform: 'uppercase' }}>
                      Screenshot / Proof Image Attachment
                    </h5>
                    <a href={resolveImageUrl(selectedComplaintDetail.proofImage)} target="_blank" rel="noopener noreferrer">
                      <img 
                        src={resolveImageUrl(selectedComplaintDetail.proofImage)} 
                        alt="Proof Screenshot" 
                        style={{ maxWidth: '100%', maxHeight: '250px', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--border-color)', objectFit: 'contain', background: '#000' }} 
                      />
                    </a>
                  </div>
                )}

                {selectedComplaintDetail.externalLink && (
                  <div>
                    <h5 style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase' }}>
                      Relevant Link
                    </h5>
                    <a href={selectedComplaintDetail.externalLink} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--secondary-color)', wordBreak: 'break-all', fontSize: '0.88rem' }}>
                      {selectedComplaintDetail.externalLink}
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* Admin Action Controls: Change Status & Delete */}
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '6px' }}>
                  Update Complaint Investigation Status
                </label>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {[
                    { id: 'Pending', label: '🟡 Pending', color: '#F59E0B' },
                    { id: 'Under Investigation', label: '🔵 Under Investigation', color: '#3B82F6' },
                    { id: 'Resolved', label: '🟢 Resolved', color: '#22C55E' }
                  ].map(st => (
                    <button
                      key={st.id}
                      onClick={() => handleUpdateComplaintStatus(selectedComplaintDetail._id, st.id)}
                      style={{
                        padding: '6px 14px',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '0.78rem',
                        fontWeight: 800,
                        border: selectedComplaintDetail.status === st.id ? `1.5px solid ${st.color}` : '1px solid var(--border-color)',
                        background: selectedComplaintDetail.status === st.id ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.02)',
                        color: selectedComplaintDetail.status === st.id ? st.color : 'var(--text-muted)',
                        cursor: 'pointer'
                      }}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setDeleteComplaintConfirmId(selectedComplaintDetail._id)}
                style={{ padding: '10px 18px', background: 'rgba(239, 68, 68, 0.12)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: 'var(--radius-md)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: 800 }}
              >
                <Trash2 size={16} /> Delete Complaint
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteComplaintConfirmId && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
          background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)',
          zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
        }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '440px', padding: '28px', borderRadius: 'var(--radius-xl)', border: '1px solid rgba(239, 68, 68, 0.3)', textAlign: 'center' }}>
            <AlertTriangle size={42} style={{ color: '#EF4444', marginBottom: '12px' }} />
            <h4 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>
              Confirm Deletion
            </h4>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '24px', lineHeight: 1.5 }}>
              Are you sure you want to permanently delete this complaint record from the database? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button 
                onClick={() => setDeleteComplaintConfirmId(null)} 
                className="btn btn-secondary"
                style={{ padding: '10px 20px', fontWeight: 700 }}
              >
                Cancel
              </button>
              <button 
                onClick={() => handleDeleteComplaint(deleteComplaintConfirmId)} 
                style={{ padding: '10px 22px', background: '#EF4444', color: '#FFFFFF', border: 'none', borderRadius: 'var(--radius-md)', fontWeight: 800, cursor: 'pointer' }}
              >
                Yes, Delete Record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Student Withdraw Complaint Confirmation Modal */}
      {withdrawComplaintConfirmId && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
          background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)',
          zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
        }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '440px', padding: '28px', borderRadius: 'var(--radius-xl)', border: '1px solid rgba(239, 68, 68, 0.3)', textAlign: 'center' }}>
            <AlertTriangle size={42} style={{ color: '#EF4444', marginBottom: '12px' }} />
            <h4 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>
              Withdraw Complaint?
            </h4>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '24px', lineHeight: 1.5 }}>
              Are you sure you want to withdraw this complaint? It will be permanently deleted from the database and any uploaded screenshot proof will be removed.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button 
                onClick={() => setWithdrawComplaintConfirmId(null)} 
                className="btn btn-secondary"
                style={{ padding: '10px 20px', fontWeight: 700 }}
              >
                Cancel
              </button>
              <button 
                onClick={() => handleWithdrawComplaint(withdrawComplaintConfirmId)} 
                style={{ padding: '10px 22px', background: '#EF4444', color: '#FFFFFF', border: 'none', borderRadius: 'var(--radius-md)', fontWeight: 800, cursor: 'pointer' }}
              >
                Yes, Withdraw Complaint
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Dashboard;
