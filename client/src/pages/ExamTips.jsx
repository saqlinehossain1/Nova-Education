import React, { useState, useEffect, useContext, useMemo } from 'react';
import { AuthContext } from '../context/AuthContext';
import { API_BASE_URL } from '../apiConfig';
import { 
  Sparkles, BookOpen, GraduationCap, Plus, Edit3, Trash2, 
  Search, Filter, CheckCircle2, Copy, Check, ShieldCheck, 
  Layers, ArrowUpDown, ChevronRight, HelpCircle, X, AlertCircle,
  Lightbulb, Share2, Award, Zap, Bookmark
} from 'lucide-react';

const COMMON_UNIVERSITIES = [
  'BRAC University',
  'North South University (NSU)',
  'IBA - University of Dhaka',
  'Independent University Bangladesh (IUB)',
  'American International University-Bangladesh (AIUB)',
  'United International University (UIU)',
  'East West University (EWU)',
  'Ahsanullah University of Science and Technology (AUST)',
  'General / All Universities'
];

const ExamTips = () => {
  const { user, token } = useContext(AuthContext);
  const isPrivileged = user && (user.role === 'admin' || user.role === 'coordinator');

  const [tips, setTips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Active section tab: 'all' | 'ielts' | 'admission'
  const [activeTab, setActiveTab] = useState('all');

  // Admission filters & search
  const [selectedUniversity, setSelectedUniversity] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('order_asc'); // 'order_asc' | 'uni_asc' | 'uni_desc' | 'newest'

  // Modal for Add / Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTip, setEditingTip] = useState(null);
  const [modalFormData, setModalFormData] = useState({
    category: 'ielts',
    university: '',
    title: '',
    moduleType: 'all',
    points: [''],
    tags: '',
    order: 0
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Delete modal
  const [deletingTipId, setDeletingTipId] = useState(null);

  // Feedback copied state
  const [copiedId, setCopiedId] = useState(null);

  // Fetch Tips from backend
  const fetchTips = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`${API_BASE_URL}/exam-tips`);
      if (!res.ok) {
        throw new Error('Failed to load exam tips from server');
      }
      const data = await res.json();
      setTips(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Could not fetch exam tips');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTips();
  }, []);

  // Separate IELTS and Admission tips
  const ieltsTips = useMemo(() => {
    return tips.filter(t => t.category === 'ielts');
  }, [tips]);

  const admissionTips = useMemo(() => {
    return tips.filter(t => t.category === 'admission');
  }, [tips]);

  // Extract unique universities from admission tips
  const availableUniversities = useMemo(() => {
    const unis = new Set(['All']);
    admissionTips.forEach(t => {
      if (t.university && t.university.trim()) {
        unis.add(t.university.trim());
      }
    });
    return Array.from(unis);
  }, [admissionTips]);

  // Filtered & Sorted Admission Tips
  const filteredAdmissionTips = useMemo(() => {
    let result = [...admissionTips];

    // University filter
    if (selectedUniversity !== 'All') {
      result = result.filter(t => (t.university || '').toLowerCase() === selectedUniversity.toLowerCase());
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(t => 
        (t.title || '').toLowerCase().includes(q) ||
        (t.university || '').toLowerCase().includes(q) ||
        (t.points || []).some(p => p.toLowerCase().includes(q)) ||
        (t.tags || []).some(tag => tag.toLowerCase().includes(q))
      );
    }

    // Sorting
    result.sort((a, b) => {
      if (sortBy === 'uni_asc') {
        return (a.university || '').localeCompare(b.university || '');
      }
      if (sortBy === 'uni_desc') {
        return (b.university || '').localeCompare(a.university || '');
      }
      if (sortBy === 'newest') {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }
      // default: order_asc
      return (a.order || 0) - (b.order || 0);
    });

    return result;
  }, [admissionTips, selectedUniversity, searchQuery, sortBy]);

  // Handle open Create modal
  const handleOpenCreateModal = (defaultCategory = 'ielts') => {
    setEditingTip(null);
    setModalFormData({
      category: defaultCategory,
      university: defaultCategory === 'admission' ? 'BRAC University' : '',
      title: '',
      moduleType: 'all',
      points: [''],
      tags: '',
      order: tips.length + 1
    });
    setFormError('');
    setIsModalOpen(true);
  };

  // Handle open Edit modal
  const handleOpenEditModal = (tip) => {
    setEditingTip(tip);
    setModalFormData({
      category: tip.category || 'ielts',
      university: tip.university || '',
      title: tip.title || '',
      moduleType: tip.moduleType || 'all',
      points: tip.points && tip.points.length > 0 ? [...tip.points] : [''],
      tags: Array.isArray(tip.tags) ? tip.tags.join(', ') : '',
      order: tip.order || 0
    });
    setFormError('');
    setIsModalOpen(true);
  };

  // Point management inside Modal
  const handlePointChange = (index, value) => {
    const updated = [...modalFormData.points];
    updated[index] = value;
    setModalFormData({ ...modalFormData, points: updated });
  };

  const handleAddPointField = () => {
    setModalFormData({ ...modalFormData, points: [...modalFormData.points, ''] });
  };

  const handleRemovePointField = (index) => {
    if (modalFormData.points.length <= 1) {
      setModalFormData({ ...modalFormData, points: [''] });
      return;
    }
    const updated = modalFormData.points.filter((_, i) => i !== index);
    setModalFormData({ ...modalFormData, points: updated });
  };

  // Save Tip (Create / Update)
  const handleSubmitTip = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!modalFormData.title.trim()) {
      setFormError('Please provide a title or topic for this tip.');
      return;
    }

    const cleanPoints = modalFormData.points
      .map(p => p.trim())
      .filter(Boolean);

    if (cleanPoints.length === 0) {
      setFormError('Please add at least one valid point or tip description.');
      return;
    }

    if (modalFormData.category === 'admission' && !modalFormData.university.trim()) {
      setFormError('Please specify the university name for admission tips.');
      return;
    }

    const tagsArray = modalFormData.tags
      .split(',')
      .map(t => t.trim())
      .filter(Boolean);

    const payload = {
      category: modalFormData.category,
      university: modalFormData.category === 'admission' ? modalFormData.university.trim() : '',
      title: modalFormData.title.trim(),
      moduleType: modalFormData.moduleType,
      points: cleanPoints,
      tags: tagsArray,
      order: Number(modalFormData.order) || 0
    };

    try {
      setFormSubmitting(true);
      const url = editingTip 
        ? `${API_BASE_URL}/exam-tips/${editingTip._id}` 
        : `${API_BASE_URL}/exam-tips`;
      
      const method = editingTip ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to save tip');
      }

      setIsModalOpen(false);
      fetchTips();
    } catch (err) {
      setFormError(err.message || 'Failed to submit tip');
    } finally {
      setFormSubmitting(false);
    }
  };

  // Delete Tip
  const handleDeleteTip = async (id) => {
    try {
      const res = await fetch(`${API_BASE_URL}/exam-tips/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Failed to delete tip');
      }
      setDeletingTipId(null);
      setTips(prev => prev.filter(t => t._id !== id));
    } catch (err) {
      alert(err.message || 'Failed to delete tip');
    }
  };

  // Copy Tip text to clipboard
  const handleCopyTip = (tip) => {
    const formatted = `📌 ${tip.title} ${tip.university ? `(${tip.university})` : ''}\n\n` +
      tip.points.map((p, idx) => `${idx + 1}. ${p}`).join('\n\n') +
      `\n\n— Nova Education Exam Mastery Desk`;

    navigator.clipboard.writeText(formatted);
    setCopiedId(tip._id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="exam-tips-page" style={{ minHeight: '100vh', padding: '100px 20px 80px', color: 'var(--text-main)' }}>
      <div className="container" style={{ maxWidth: '1200px', margin: '0 auto' }}>
        
        {/* Page Hero Header */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(34, 197, 94, 0.12)',
            border: '1px solid rgba(34, 197, 94, 0.3)',
            color: '#22C55E',
            padding: '6px 16px',
            borderRadius: 'var(--radius-full)',
            fontSize: '0.85rem',
            fontWeight: 800,
            marginBottom: '16px',
            letterSpacing: '0.5px'
          }}>
            <Sparkles size={16} />
            <span>OFFICIAL CURATED STRATEGIES</span>
          </div>

          <h1 style={{
            fontSize: 'clamp(2rem, 4vw, 3rem)',
            fontWeight: 900,
            lineHeight: 1.15,
            marginBottom: '16px',
            background: 'linear-gradient(135deg, #FFFFFF 0%, #E2E8F0 60%, #94A3B8 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Exam Tips & High-Yield Blueprint
          </h1>

          <p style={{
            maxWidth: '720px',
            margin: '0 auto',
            color: 'var(--text-muted)',
            fontSize: '1.05rem',
            lineHeight: 1.6
          }}>
            Tested strategies, section blueprints, and high-scoring techniques curated by Nova Education faculty and academic coordinators for <strong style={{ color: '#22C55E' }}>IELTS</strong> and <strong style={{ color: '#3B82F6' }}>Top University Admissions</strong>.
          </p>

          {/* Admin / Coordinator Status Notice */}
          {isPrivileged && (
            <div style={{
              maxWidth: '760px',
              margin: '24px auto 0',
              padding: '12px 20px',
              borderRadius: 'var(--radius-lg)',
              background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.12) 0%, rgba(59, 130, 246, 0.12) 100%)',
              border: '1px solid rgba(34, 197, 94, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <ShieldCheck size={20} style={{ color: '#22C55E', flexShrink: 0 }} />
                <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)' }}>
                  Logged in as <span style={{ color: '#22C55E', textTransform: 'capitalize' }}>{user?.role}</span> — Full live tip editing and point management enabled.
                </span>
              </div>
              <button
                onClick={() => handleOpenCreateModal(activeTab === 'admission' ? 'admission' : 'ielts')}
                className="btn btn-primary"
                style={{ padding: '8px 18px', fontSize: '0.85rem', fontWeight: 800, borderRadius: 'var(--radius-full)' }}
              >
                <Plus size={16} />
                <span>Add New Tip</span>
              </button>
            </div>
          )}
        </div>

        {/* Section Navigation Tabs */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '10px',
          marginBottom: '36px',
          flexWrap: 'wrap'
        }}>
          <button
            onClick={() => setActiveTab('all')}
            style={{
              padding: '10px 24px',
              borderRadius: 'var(--radius-full)',
              border: activeTab === 'all' ? '1px solid #22C55E' : '1px solid rgba(255, 255, 255, 0.1)',
              background: activeTab === 'all' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(255, 255, 255, 0.03)',
              color: activeTab === 'all' ? '#22C55E' : 'var(--text-muted)',
              fontSize: '0.95rem',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.2s ease'
            }}
          >
            <Layers size={16} />
            <span>All Sections</span>
            <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>({tips.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('ielts')}
            style={{
              padding: '10px 24px',
              borderRadius: 'var(--radius-full)',
              border: activeTab === 'ielts' ? '1px solid #22C55E' : '1px solid rgba(255, 255, 255, 0.1)',
              background: activeTab === 'ielts' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(255, 255, 255, 0.03)',
              color: activeTab === 'ielts' ? '#22C55E' : 'var(--text-muted)',
              fontSize: '0.95rem',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.2s ease'
            }}
          >
            <BookOpen size={16} />
            <span>IELTS Exam Tips</span>
            <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>({ieltsTips.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('admission')}
            style={{
              padding: '10px 24px',
              borderRadius: 'var(--radius-full)',
              border: activeTab === 'admission' ? '1px solid #3B82F6' : '1px solid rgba(255, 255, 255, 0.1)',
              background: activeTab === 'admission' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(255, 255, 255, 0.03)',
              color: activeTab === 'admission' ? '#60A5FA' : 'var(--text-muted)',
              fontSize: '0.95rem',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.2s ease'
            }}
          >
            <GraduationCap size={16} />
            <span>University Admission Exam Tips</span>
            <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>({admissionTips.length})</span>
          </button>
        </div>

        {/* Loading Spinner */}
        {loading && (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
            <div className="spinner" style={{ margin: '0 auto 16px', width: '36px', height: '36px', border: '3px solid rgba(34, 197, 94, 0.2)', borderTopColor: '#22C55E', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
            <p>Loading curated exam tips...</p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div style={{
            maxWidth: '600px',
            margin: '0 auto 40px',
            padding: '20px',
            borderRadius: 'var(--radius-lg)',
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            textAlign: 'center',
            color: '#F87171'
          }}>
            <AlertCircle size={24} style={{ margin: '0 auto 8px' }} />
            <p style={{ margin: 0, fontWeight: 600 }}>{error}</p>
            <button onClick={fetchTips} className="btn btn-secondary" style={{ marginTop: '12px', padding: '6px 16px', fontSize: '0.85rem' }}>
              Retry
            </button>
          </div>
        )}

        {!loading && !error && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '48px' }}>
            
            {/* ======================================================== */}
            {/* SECTION 1: IELTS EXAM MASTER BOX                         */}
            {/* ======================================================== */}
            {(activeTab === 'all' || activeTab === 'ielts') && (
              <section id="ielts-section" style={{ position: 'relative' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '20px',
                  flexWrap: 'wrap',
                  gap: '12px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '12px',
                      background: 'rgba(34, 197, 94, 0.15)',
                      border: '1px solid rgba(34, 197, 94, 0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#22C55E'
                    }}>
                      <BookOpen size={20} />
                    </div>
                    <div>
                      <h2 style={{ fontSize: '1.45rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                        Section 1: IELTS Exam Master Tips
                      </h2>
                      <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                        Masterclass points for Band 7.5+ in Listening, Reading, Writing & Speaking
                      </span>
                    </div>
                  </div>

                  {isPrivileged && (
                    <button
                      onClick={() => handleOpenCreateModal('ielts')}
                      className="btn btn-secondary"
                      style={{ padding: '8px 16px', fontSize: '0.85rem', fontWeight: 700 }}
                    >
                      <Plus size={14} style={{ color: '#22C55E' }} />
                      <span>Add IELTS Tip Box</span>
                    </button>
                  )}
                </div>

                {/* IELTS Master Box Display */}
                {ieltsTips.length === 0 ? (
                  <div className="glass-panel" style={{ padding: '36px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    <Lightbulb size={32} style={{ opacity: 0.3, margin: '0 auto 10px' }} />
                    <p style={{ margin: 0 }}>No IELTS tips published yet.</p>
                    {isPrivileged && (
                      <button onClick={() => handleOpenCreateModal('ielts')} className="btn btn-primary" style={{ marginTop: '14px', padding: '8px 18px', fontSize: '0.85rem' }}>
                        Create First IELTS Tip
                      </button>
                    )}
                  </div>
                ) : (
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                    gap: '20px'
                  }}>
                    {ieltsTips.map((tip) => (
                      <div
                        key={tip._id}
                        className="glass-panel"
                        style={{
                          padding: '24px',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          position: 'relative',
                          border: '1px solid rgba(34, 197, 94, 0.25)',
                          background: 'linear-gradient(180deg, rgba(34, 197, 94, 0.04) 0%, rgba(15, 23, 42, 0.6) 100%)',
                          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.3)'
                        }}
                      >
                        <div>
                          {/* Card Top Meta */}
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px', gap: '10px' }}>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                              <span style={{
                                background: 'rgba(34, 197, 94, 0.15)',
                                color: '#22C55E',
                                fontSize: '0.72rem',
                                fontWeight: 800,
                                padding: '3px 9px',
                                borderRadius: 'var(--radius-full)',
                                border: '1px solid rgba(34, 197, 94, 0.3)',
                                textTransform: 'uppercase',
                                letterSpacing: '0.5px'
                              }}>
                                IELTS Masterclass
                              </span>
                              {(tip.tags || []).map((tag, idx) => (
                                <span
                                  key={idx}
                                  style={{
                                    background: 'rgba(255, 255, 255, 0.05)',
                                    color: 'var(--text-light)',
                                    fontSize: '0.72rem',
                                    fontWeight: 600,
                                    padding: '3px 8px',
                                    borderRadius: 'var(--radius-full)'
                                  }}
                                >
                                  #{tag}
                                </span>
                              ))}
                            </div>

                            {/* Privileged Controls */}
                            {isPrivileged && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <button
                                  onClick={() => handleOpenEditModal(tip)}
                                  title="Edit this tip box"
                                  style={{
                                    background: 'rgba(59, 130, 246, 0.12)',
                                    border: '1px solid rgba(59, 130, 246, 0.3)',
                                    color: '#60A5FA',
                                    width: '30px',
                                    height: '30px',
                                    borderRadius: '8px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer'
                                  }}
                                >
                                  <Edit3 size={13} />
                                </button>
                                <button
                                  onClick={() => setDeletingTipId(tip._id)}
                                  title="Delete this tip box"
                                  style={{
                                    background: 'rgba(239, 68, 68, 0.12)',
                                    border: '1px solid rgba(239, 68, 68, 0.3)',
                                    color: '#F87171',
                                    width: '30px',
                                    height: '30px',
                                    borderRadius: '8px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer'
                                  }}
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            )}
                          </div>

                          {/* Tip Title */}
                          <h3 style={{
                            fontSize: '1.2rem',
                            fontWeight: 800,
                            color: 'var(--text-main)',
                            marginBottom: '16px',
                            lineHeight: 1.35
                          }}>
                            {tip.title}
                          </h3>

                          {/* Points List */}
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                            {tip.points.map((point, pIdx) => (
                              <div
                                key={pIdx}
                                style={{
                                  display: 'flex',
                                  alignItems: 'flex-start',
                                  gap: '10px',
                                  fontSize: '0.88rem',
                                  lineHeight: 1.55,
                                  color: 'var(--text-muted)'
                                }}
                              >
                                <div style={{
                                  minWidth: '20px',
                                  height: '20px',
                                  borderRadius: '50%',
                                  background: 'rgba(34, 197, 94, 0.15)',
                                  color: '#22C55E',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontSize: '0.72rem',
                                  fontWeight: 900,
                                  marginTop: '2px',
                                  flexShrink: 0
                                }}>
                                  {pIdx + 1}
                                </div>
                                <div>
                                  {point}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Card Footer Actions */}
                        <div style={{
                          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                          paddingTop: '12px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontSize: '0.76rem',
                          color: 'var(--text-light)'
                        }}>
                          <span>{tip.points.length} Key Points</span>

                          <button
                            onClick={() => handleCopyTip(tip)}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              color: copiedId === tip._id ? '#22C55E' : 'var(--text-muted)',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '5px',
                              fontSize: '0.76rem',
                              fontWeight: 700,
                              padding: '4px 8px',
                              borderRadius: '4px',
                              transition: 'color 0.2s ease'
                            }}
                          >
                            {copiedId === tip._id ? (
                              <>
                                <Check size={13} style={{ color: '#22C55E' }} />
                                <span>Copied!</span>
                              </>
                            ) : (
                              <>
                                <Copy size={13} />
                                <span>Copy Points</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* ======================================================== */}
            {/* SECTION 2: ADMISSION EXAM TIPS WITH UNIVERSITY FILTER    */}
            {/* ======================================================== */}
            {(activeTab === 'all' || activeTab === 'admission') && (
              <section id="admission-section" style={{ position: 'relative' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '20px',
                  flexWrap: 'wrap',
                  gap: '12px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '12px',
                      background: 'rgba(59, 130, 246, 0.15)',
                      border: '1px solid rgba(59, 130, 246, 0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#60A5FA'
                    }}>
                      <GraduationCap size={20} />
                    </div>
                    <div>
                      <h2 style={{ fontSize: '1.45rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                        Section 2: University Admission Exam Tips
                      </h2>
                      <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                        Targeted entrance test techniques for BRAC University, NSU, IBA (DU), IUB & more
                      </span>
                    </div>
                  </div>

                  {isPrivileged && (
                    <button
                      onClick={() => handleOpenCreateModal('admission')}
                      className="btn btn-secondary"
                      style={{ padding: '8px 16px', fontSize: '0.85rem', fontWeight: 700 }}
                    >
                      <Plus size={14} style={{ color: '#3B82F6' }} />
                      <span>Add University Tip</span>
                    </button>
                  )}
                </div>

                {/* Filter and Search Controls Bar */}
                <div className="glass-panel" style={{ padding: '16px 20px', marginBottom: '24px' }}>
                  <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '14px'
                  }}>
                    {/* Search Input */}
                    <div style={{ position: 'relative', flex: '1 1 260px' }}>
                      <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                      <input
                        type="text"
                        placeholder="Search by university, topic, or keyword..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '9px 12px 9px 36px',
                          background: 'rgba(255, 255, 255, 0.04)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          borderRadius: 'var(--radius-full)',
                          color: 'var(--text-main)',
                          fontSize: '0.88rem',
                          outline: 'none'
                        }}
                      />
                      {searchQuery && (
                        <button
                          onClick={() => setSearchQuery('')}
                          style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>

                    {/* Sort Dropdown */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <ArrowUpDown size={15} style={{ color: 'var(--text-muted)' }} />
                      <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}>Sort by:</span>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        style={{
                          background: 'rgba(255, 255, 255, 0.05)',
                          border: '1px solid rgba(255, 255, 255, 0.12)',
                          color: 'var(--text-main)',
                          padding: '8px 14px',
                          borderRadius: 'var(--radius-full)',
                          fontSize: '0.84rem',
                          outline: 'none',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="order_asc" style={{ background: '#0F172A', color: '#FFF' }}>Default Order</option>
                        <option value="uni_asc" style={{ background: '#0F172A', color: '#FFF' }}>University (A - Z)</option>
                        <option value="uni_desc" style={{ background: '#0F172A', color: '#FFF' }}>University (Z - A)</option>
                        <option value="newest" style={{ background: '#0F172A', color: '#FFF' }}>Newest Published</option>
                      </select>
                    </div>
                  </div>

                  {/* University Quick Filter Chips / Pills */}
                  <div style={{
                    marginTop: '14px',
                    paddingTop: '12px',
                    borderTop: '1px solid rgba(255, 255, 255, 0.06)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    overflowX: 'auto',
                    paddingBottom: '4px'
                  }}>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-light)', fontWeight: 700, flexShrink: 0, textTransform: 'uppercase' }}>
                      Filter by University:
                    </span>
                    {availableUniversities.map((uni) => {
                      const isSelected = selectedUniversity.toLowerCase() === uni.toLowerCase();
                      return (
                        <button
                          key={uni}
                          onClick={() => setSelectedUniversity(uni)}
                          style={{
                            padding: '5px 14px',
                            borderRadius: 'var(--radius-full)',
                            fontSize: '0.78rem',
                            fontWeight: isSelected ? 800 : 600,
                            background: isSelected ? 'rgba(59, 130, 246, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                            border: isSelected ? '1px solid #3B82F6' : '1px solid rgba(255, 255, 255, 0.08)',
                            color: isSelected ? '#60A5FA' : 'var(--text-muted)',
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                            transition: 'all 0.2s ease',
                            flexShrink: 0
                          }}
                        >
                          {uni}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Admission Tips Cards Grid */}
                {filteredAdmissionTips.length === 0 ? (
                  <div className="glass-panel" style={{ padding: '40px 24px', textAlign: 'center', color: 'var(--text-muted)', borderRadius: 'var(--radius-lg)' }}>
                    <GraduationCap size={38} style={{ opacity: 0.35, color: '#3B82F6', margin: '0 auto 12px' }} />
                    {admissionTips.length === 0 ? (
                      <>
                        <h4 style={{ margin: '0 0 6px', color: 'var(--text-main)', fontSize: '1.05rem', fontWeight: 800 }}>
                          No University Admission Tips Published Yet
                        </h4>
                        <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-muted)', maxWidth: '440px', marginInline: 'auto', lineHeight: 1.5 }}>
                          Expert admission hacks, subject strategies (Math & English), and university-specific exam guides will appear here soon.
                        </p>
                        {isPrivileged && (
                          <button
                            onClick={() => handleOpenCreateModal('admission')}
                            className="btn btn-primary"
                            style={{ marginTop: '16px', padding: '8px 20px', fontSize: '0.85rem' }}
                          >
                            <Plus size={14} /> Create First Admission Tip
                          </button>
                        )}
                      </>
                    ) : (
                      <>
                        <h4 style={{ margin: '0 0 6px', color: 'var(--text-main)', fontSize: '1.02rem', fontWeight: 800 }}>
                          No Matching Admission Tips Found
                        </h4>
                        <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                          No tips found matching your filter criteria {selectedUniversity !== 'All' ? `(${selectedUniversity})` : ''} {searchQuery ? `"${searchQuery}"` : ''}.
                        </p>
                        <button
                          onClick={() => { setSelectedUniversity('All'); setSearchQuery(''); }}
                          className="btn btn-secondary"
                          style={{ marginTop: '14px', padding: '7px 18px', fontSize: '0.82rem' }}
                        >
                          Clear Filters & Search
                        </button>
                      </>
                    )}
                  </div>
                ) : (
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
                    gap: '20px'
                  }}>
                    {filteredAdmissionTips.map((tip) => (
                      <div
                        key={tip._id}
                        className="glass-panel"
                        style={{
                          padding: '24px',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          position: 'relative',
                          border: '1px solid rgba(59, 130, 246, 0.25)',
                          background: 'linear-gradient(180deg, rgba(59, 130, 246, 0.04) 0%, rgba(15, 23, 42, 0.6) 100%)',
                          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.3)'
                        }}
                      >
                        <div>
                          {/* Card Header: University Badge & Privileged Controls */}
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px', gap: '10px' }}>
                            <div>
                              <span style={{
                                background: 'rgba(59, 130, 246, 0.15)',
                                color: '#60A5FA',
                                fontSize: '0.75rem',
                                fontWeight: 900,
                                padding: '4px 10px',
                                borderRadius: 'var(--radius-full)',
                                border: '1px solid rgba(59, 130, 246, 0.3)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px'
                              }}>
                                <GraduationCap size={13} />
                                {tip.university || 'General University'}
                              </span>
                            </div>

                            {/* Privileged Controls */}
                            {isPrivileged && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <button
                                  onClick={() => handleOpenEditModal(tip)}
                                  title="Edit this tip box"
                                  style={{
                                    background: 'rgba(59, 130, 246, 0.12)',
                                    border: '1px solid rgba(59, 130, 246, 0.3)',
                                    color: '#60A5FA',
                                    width: '30px',
                                    height: '30px',
                                    borderRadius: '8px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer'
                                  }}
                                >
                                  <Edit3 size={13} />
                                </button>
                                <button
                                  onClick={() => setDeletingTipId(tip._id)}
                                  title="Delete this tip box"
                                  style={{
                                    background: 'rgba(239, 68, 68, 0.12)',
                                    border: '1px solid rgba(239, 68, 68, 0.3)',
                                    color: '#F87171',
                                    width: '30px',
                                    height: '30px',
                                    borderRadius: '8px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer'
                                  }}
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            )}
                          </div>

                          {/* Tip Title */}
                          <h3 style={{
                            fontSize: '1.2rem',
                            fontWeight: 800,
                            color: 'var(--text-main)',
                            marginBottom: '10px',
                            lineHeight: 1.35
                          }}>
                            {tip.title}
                          </h3>

                          {/* Tags */}
                          {(tip.tags || []).length > 0 && (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '16px' }}>
                              {tip.tags.map((tag, idx) => (
                                <span
                                  key={idx}
                                  style={{
                                    background: 'rgba(255, 255, 255, 0.04)',
                                    color: 'var(--text-light)',
                                    fontSize: '0.7rem',
                                    fontWeight: 600,
                                    padding: '2px 7px',
                                    borderRadius: '4px'
                                  }}
                                >
                                  #{tag}
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Points List underneath */}
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                            {tip.points.map((point, pIdx) => (
                              <div
                                key={pIdx}
                                style={{
                                  display: 'flex',
                                  alignItems: 'flex-start',
                                  gap: '10px',
                                  fontSize: '0.88rem',
                                  lineHeight: 1.55,
                                  color: 'var(--text-muted)'
                                }}
                              >
                                <div style={{
                                  minWidth: '20px',
                                  height: '20px',
                                  borderRadius: '50%',
                                  background: 'rgba(59, 130, 246, 0.15)',
                                  color: '#60A5FA',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontSize: '0.72rem',
                                  fontWeight: 900,
                                  marginTop: '2px',
                                  flexShrink: 0
                                }}>
                                  {pIdx + 1}
                                </div>
                                <div>
                                  {point}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Card Footer Actions */}
                        <div style={{
                          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                          paddingTop: '12px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontSize: '0.76rem',
                          color: 'var(--text-light)'
                        }}>
                          <span>{tip.points.length} Action Points</span>

                          <button
                            onClick={() => handleCopyTip(tip)}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              color: copiedId === tip._id ? '#22C55E' : 'var(--text-muted)',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '5px',
                              fontSize: '0.76rem',
                              fontWeight: 700,
                              padding: '4px 8px',
                              borderRadius: '4px',
                              transition: 'color 0.2s ease'
                            }}
                          >
                            {copiedId === tip._id ? (
                              <>
                                <Check size={13} style={{ color: '#22C55E' }} />
                                <span>Copied!</span>
                              </>
                            ) : (
                              <>
                                <Copy size={13} />
                                <span>Copy Points</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

          </div>
        )}

      </div>

      {/* ======================================================== */}
      {/* MODAL: ADD / EDIT EXAM TIP (ADMIN & COORDINATOR ONLY)    */}
      {/* ======================================================== */}
      {isModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0, 0, 0, 0.8)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}>
          <div
            className="glass-panel"
            style={{
              width: '100%',
              maxWidth: '680px',
              maxHeight: '90vh',
              overflowY: 'auto',
              background: '#0F172A',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: 'var(--radius-xl)',
              padding: '28px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)'
            }}
          >
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', paddingBottom: '14px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                  {editingTip ? 'Edit Exam Tip Box' : 'Add New Exam Tip Box'}
                </h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Set by Faculty / Coordinators for students
                </span>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                style={{
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  color: 'var(--text-muted)',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <X size={16} />
              </button>
            </div>

            {formError && (
              <div style={{
                padding: '10px 14px',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: '#F87171',
                fontSize: '0.85rem',
                marginBottom: '16px'
              }}>
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmitTip} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              
              {/* Category Selector */}
              <div>
                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: '6px', color: 'var(--text-main)' }}>
                  Tip Category *
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setModalFormData({ ...modalFormData, category: 'ielts', university: '' })}
                    style={{
                      padding: '10px',
                      borderRadius: 'var(--radius-lg)',
                      border: modalFormData.category === 'ielts' ? '2px solid #22C55E' : '1px solid rgba(255, 255, 255, 0.1)',
                      background: modalFormData.category === 'ielts' ? 'rgba(34, 197, 94, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                      color: modalFormData.category === 'ielts' ? '#22C55E' : 'var(--text-muted)',
                      fontWeight: 800,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px'
                    }}
                  >
                    <BookOpen size={16} />
                    <span>IELTS Exam</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setModalFormData({ ...modalFormData, category: 'admission', university: modalFormData.university || 'BRAC University' })}
                    style={{
                      padding: '10px',
                      borderRadius: 'var(--radius-lg)',
                      border: modalFormData.category === 'admission' ? '2px solid #3B82F6' : '1px solid rgba(255, 255, 255, 0.1)',
                      background: modalFormData.category === 'admission' ? 'rgba(59, 130, 246, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                      color: modalFormData.category === 'admission' ? '#60A5FA' : 'var(--text-muted)',
                      fontWeight: 800,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px'
                    }}
                  >
                    <GraduationCap size={16} />
                    <span>Admission Exam</span>
                  </button>
                </div>
              </div>

              {/* If Admission Category: University Input & Quick Selector */}
              {modalFormData.category === 'admission' && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: '6px', color: 'var(--text-main)' }}>
                    Target University *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. BRAC University, NSU, IBA DU..."
                    value={modalFormData.university}
                    onChange={(e) => setModalFormData({ ...modalFormData, university: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      borderRadius: 'var(--radius-md)',
                      color: 'var(--text-main)',
                      fontSize: '0.9rem',
                      outline: 'none',
                      marginBottom: '8px'
                    }}
                    required
                  />
                  {/* Common University Suggestions */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {COMMON_UNIVERSITIES.slice(0, 5).map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setModalFormData({ ...modalFormData, university: u })}
                        style={{
                          background: modalFormData.university === u ? 'rgba(59, 130, 246, 0.25)' : 'rgba(255, 255, 255, 0.04)',
                          border: modalFormData.university === u ? '1px solid #3B82F6' : '1px solid rgba(255, 255, 255, 0.08)',
                          color: modalFormData.university === u ? '#60A5FA' : 'var(--text-muted)',
                          padding: '3px 9px',
                          borderRadius: 'var(--radius-full)',
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          cursor: 'pointer'
                        }}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Title / Topic */}
              <div>
                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: '6px', color: 'var(--text-main)' }}>
                  Tip Title / Heading *
                </label>
                <input
                  type="text"
                  placeholder="e.g. BRAC Admission Math & Problem Solving Techniques"
                  value={modalFormData.title}
                  onChange={(e) => setModalFormData({ ...modalFormData, title: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    borderRadius: 'var(--radius-md)',
                    color: 'var(--text-main)',
                    fontSize: '0.9rem',
                    outline: 'none'
                  }}
                  required
                />
              </div>

              {/* Dynamic Points Builder */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <label style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
                    Strategy & Exam Tips (Point-by-Point) *
                  </label>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>
                    Add actionable bullet tips
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {modalFormData.points.map((point, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                      <div style={{
                        minWidth: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        background: 'rgba(255, 255, 255, 0.08)',
                        color: 'var(--text-main)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.75rem',
                        fontWeight: 800,
                        marginTop: '8px',
                        flexShrink: 0
                      }}>
                        {idx + 1}
                      </div>

                      <textarea
                        rows={2}
                        placeholder={`Write tip point #${idx + 1}...`}
                        value={point}
                        onChange={(e) => handlePointChange(idx, e.target.value)}
                        style={{
                          flex: 1,
                          padding: '8px 12px',
                          background: 'rgba(255, 255, 255, 0.04)',
                          border: '1px solid rgba(255, 255, 255, 0.12)',
                          borderRadius: 'var(--radius-md)',
                          color: 'var(--text-main)',
                          fontSize: '0.88rem',
                          lineHeight: 1.4,
                          resize: 'vertical',
                          outline: 'none'
                        }}
                      />

                      <button
                        type="button"
                        onClick={() => handleRemovePointField(idx)}
                        title="Remove point"
                        style={{
                          background: 'rgba(239, 68, 68, 0.1)',
                          border: '1px solid rgba(239, 68, 68, 0.25)',
                          color: '#F87171',
                          width: '32px',
                          height: '32px',
                          borderRadius: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          marginTop: '6px',
                          flexShrink: 0
                        }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleAddPointField}
                  className="btn btn-secondary"
                  style={{
                    marginTop: '12px',
                    width: '100%',
                    padding: '8px',
                    fontSize: '0.84rem',
                    fontWeight: 700,
                    borderRadius: 'var(--radius-md)'
                  }}
                >
                  <Plus size={14} />
                  <span>+ Add Another Point</span>
                </button>
              </div>

              {/* Tags & Order */}
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: '6px', color: 'var(--text-main)' }}>
                    Tags (Comma separated)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. High Yield, Math, Time Management"
                    value={modalFormData.tags}
                    onChange={(e) => setModalFormData({ ...modalFormData, tags: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      borderRadius: 'var(--radius-md)',
                      color: 'var(--text-main)',
                      fontSize: '0.86rem',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: '6px', color: 'var(--text-main)' }}>
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={modalFormData.order}
                    onChange={(e) => setModalFormData({ ...modalFormData, order: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      borderRadius: 'var(--radius-md)',
                      color: 'var(--text-main)',
                      fontSize: '0.86rem',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              {/* Submit Buttons */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn btn-secondary"
                  style={{ padding: '10px 20px', fontSize: '0.88rem' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="btn btn-primary"
                  style={{ padding: '10px 24px', fontSize: '0.88rem', fontWeight: 800 }}
                >
                  {formSubmitting ? 'Saving...' : editingTip ? 'Update Tip Box' : 'Publish Tip Box'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* DELETE CONFIRMATION DIALOG                               */}
      {/* ======================================================== */}
      {deletingTipId && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0, 0, 0, 0.8)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '420px', padding: '24px', textAlign: 'center', background: '#0F172A', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              background: 'rgba(239, 68, 68, 0.15)',
              color: '#F87171',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 14px'
            }}>
              <Trash2 size={24} />
            </div>
            <h4 style={{ margin: '0 0 8px 0', fontSize: '1.1rem', fontWeight: 800 }}>Delete this exam tip box?</h4>
            <p style={{ margin: '0 0 20px 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              This will permanently remove the tip points from the student portal.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
              <button onClick={() => setDeletingTipId(null)} className="btn btn-secondary" style={{ padding: '8px 18px', fontSize: '0.85rem' }}>
                Cancel
              </button>
              <button
                onClick={() => handleDeleteTip(deletingTipId)}
                style={{
                  background: '#EF4444',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: 'var(--radius-full)',
                  padding: '8px 20px',
                  fontSize: '0.85rem',
                  fontWeight: 800,
                  cursor: 'pointer'
                }}
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default ExamTips;
