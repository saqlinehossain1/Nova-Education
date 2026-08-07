import React, { useState, useContext, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AuthContext } from '../context/AuthContext';
import { API_BASE_URL } from '../apiConfig';
import { X, MessageSquare, Phone, Copy, Check, Sparkles, GraduationCap, Info, ExternalLink, ShieldCheck } from 'lucide-react';

const CheckoutModal = ({ course, onClose }) => {
  const { user } = useContext(AuthContext);

  const [coursesList, setCoursesList] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState(course?._id || '');
  
  const [studentName, setStudentName] = useState(user?.name || '');
  const [studentPhone, setStudentPhone] = useState(user?.phoneNumber || '');
  const [whatsappNumber, setWhatsappNumber] = useState(user?.whatsappNumber || user?.phoneNumber || '');
  const [guardianPhone, setGuardianPhone] = useState(user?.guardianPhone || '');
  const [academicCategory, setAcademicCategory] = useState(user?.academicCategory || 'SSC/HSC');
  const [district, setDistrict] = useState(user?.district || '');
  const [college, setCollege] = useState(user?.college || user?.institute || '');

  const [selectedTimeSlots, setSelectedTimeSlots] = useState([]);
  const [copied, setCopied] = useState(false);

  const TIME_SLOT_GROUPS = [
    {
      groupName: "Saturday / Monday / Wednesday",
      slots: [
        "11:00 AM – 1:00 PM",
        "1:00 PM – 3:00 PM",
        "3:00 PM – 5:00 PM",
        "5:00 PM – 7:00 PM",
        "7:00 PM – 9:00 PM",
        "9:00 PM – 11:00 PM"
      ]
    },
    {
      groupName: "Sunday / Tuesday / Thursday",
      slots: [
        "11:00 AM – 1:00 PM",
        "1:00 PM – 3:00 PM",
        "3:00 PM – 5:00 PM",
        "5:00 PM – 7:00 PM",
        "7:00 PM – 9:00 PM",
        "9:00 PM – 11:00 PM"
      ]
    }
  ];

  const handleToggleSlot = (groupName, slotText) => {
    const slotString = `${groupName}: ${slotText}`;
    setSelectedTimeSlots(prev => 
      prev.includes(slotString)
        ? prev.filter(s => s !== slotString)
        : [...prev, slotString]
    );
  };

  // Fetch active courses list for dropdown
  useEffect(() => {
    const fetchAllCourses = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/courses`);
        if (res.ok) {
          const data = await res.json();
          const paidPrograms = data.filter(c => c.isActive !== false && c.price > 0 && !c.isTestModule);
          setCoursesList(paidPrograms);
          
          if (!course || course.price === 0 || course.isTestModule) {
            if (paidPrograms.length > 0) {
              setSelectedCourseId(paidPrograms[0]._id);
            }
          }
        }
      } catch (err) {
        console.error('Error fetching courses:', err);
      }
    };
    fetchAllCourses();
  }, []);

  useEffect(() => {
    if (course?._id && course.price > 0 && !course.isTestModule) {
      setSelectedCourseId(course._id);
    }
  }, [course]);

  const activeCourse = coursesList.find(c => c._id === selectedCourseId) || (coursesList.length > 0 ? coursesList[0] : null);

  const payableAmount = activeCourse 
    ? (activeCourse.discountPercent > 0 
        ? Math.round(activeCourse.price * (1 - activeCourse.discountPercent / 100)) 
        : activeCourse.price)
    : 0;

  // Generate the formatted enrollment message text
  const generateFormattedMessage = () => {
    const title = activeCourse?.title || 'Selected Course Program';
    const priceText = activeCourse ? (activeCourse.price === 0 ? 'FREE' : `${payableAmount.toLocaleString()} BDT`) : 'N/A';
    const nameStr = studentName.trim() || '[Your Name]';
    const phoneStr = studentPhone.trim() || '[Your Phone]';
    const waStr = whatsappNumber.trim() || phoneStr;
    const gStr = guardianPhone.trim() || '[Guardian Phone]';
    const acadStr = academicCategory === 'O-Level/A-Level' ? 'O-Level / A-Level (English Medium)' : 'SSC / HSC (General Board)';
    const colStr = college.trim() || '[College/Institution]';
    const distStr = district.trim() || '[District]';

    const timingLines = selectedTimeSlots.length > 0
      ? selectedTimeSlots.map(slot => `• ${slot}`).join('\n')
      : '• Flexible / Any Available Batch';

    return `Hello Nova Education! I would like to enroll in the following course:

📌 ENROLLMENT REQUEST
• Course: ${title}
• Payable Fee: ${priceText}

👤 STUDENT DETAILS
• Name: ${nameStr}
• Phone: ${phoneStr}
• WhatsApp Number: ${waStr}
• Guardian Phone: ${gStr}
• Academic Level: ${acadStr}
• College / Institute: ${colStr}
• District: ${distStr}

⏰ PREFERRED BATCH DAYS & TIME
${timingLines}

Please send me the manual payment instructions / confirmation details to reserve my seat. Thank you!`;
  };

  const handleCopyText = () => {
    const text = generateFormattedMessage();
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleOpenWhatsApp = () => {
    const text = generateFormattedMessage();
    const whatsappUrl = `https://wa.me/8801330063423?text=${encodeURIComponent(text)}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCallDesk = () => {
    window.location.href = 'tel:01330063423';
  };

  return createPortal(
    <div className="modal-overlay active" style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      backgroundColor: 'rgba(5, 7, 14, 0.88)',
      backdropFilter: 'blur(12px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      opacity: 1,
      pointerEvents: 'all',
      padding: '20px'
    }}>
      <div className="modal-content" style={{
        background: 'rgba(13, 20, 38, 0.96)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)',
        width: '100%',
        maxWidth: '540px',
        padding: '28px',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6), var(--shadow-glow-emerald)',
        position: 'relative',
        maxHeight: '90vh',
        overflowY: 'auto',
        color: '#FFFFFF'
      }}>
        
        {/* Close Button */}
        <button onClick={onClose} style={{
          position: 'absolute',
          top: '20px',
          right: '20px',
          background: 'rgba(255, 255, 255, 0.05)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '50%',
          width: '36px',
          height: '36px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--text-muted)',
          cursor: 'pointer',
          zIndex: 10,
          transition: 'all 0.2s ease'
        }} className="close-modal-btn">
          <X size={20} />
        </button>

        {/* Modal Header */}
        <div style={{ marginBottom: '20px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(34, 197, 94, 0.12)', border: '1px solid rgba(34, 197, 94, 0.25)', padding: '4px 12px', borderRadius: 'var(--radius-full)', color: '#22C55E', fontSize: '0.78rem', fontWeight: 700, marginBottom: '10px' }}>
            <Sparkles size={14} /> Course Enrollment Desk
          </div>
          <h2 style={{ fontSize: '1.45rem', fontWeight: 800, margin: '0 0 6px 0', color: 'var(--text-main)' }}>
            Direct Course Enrollment
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: 1.5, margin: 0 }}>
            Automated bKash & Online Payment Gateway is coming soon! Contact our official team via WhatsApp or Phone Call to complete your enrollment directly.
          </p>
        </div>

        {/* Course Dropdown */}
        <div style={{ marginBottom: '18px' }}>
          <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--secondary-color)', marginBottom: '6px', fontWeight: 800, letterSpacing: '0.5px' }}>
            Select Course Program *
          </label>
          <select 
            value={selectedCourseId} 
            onChange={(e) => setSelectedCourseId(e.target.value)}
            style={{ 
              width: '100%', 
              padding: '12px 14px', 
              background: 'rgba(7, 10, 19, 0.95)', 
              border: '1.5px solid var(--secondary-color)', 
              borderRadius: 'var(--radius-sm)', 
              color: '#FFFFFF', 
              fontSize: '0.92rem',
              fontWeight: 600,
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="" style={{ background: '#0D1426', color: '#94A3B8' }}>-- Select Course Program --</option>
            {coursesList.map(c => {
              const p = c.discountPercent > 0 ? Math.round(c.price * (1 - c.discountPercent / 100)) : c.price;
              return (
                <option key={c._id} value={c._id} style={{ background: '#0D1426', color: '#FFFFFF' }}>
                  {c.title} ({c.price === 0 ? 'FREE' : `${p.toLocaleString()} BDT`})
                </option>
              );
            })}
          </select>
        </div>

        {/* Active Course Pricing Summary Badge */}
        {activeCourse && (
          <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '14px 16px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-main)' }}>{activeCourse.title}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {activeCourse.discountPercent > 0 && (
                  <span style={{ textDecoration: 'line-through', marginRight: '8px' }}>{activeCourse.price.toLocaleString()} BDT</span>
                )}
                {activeCourse.discountPercent > 0 && <span style={{ color: '#EF4444' }}>({activeCourse.discountPercent}% OFF)</span>}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--secondary-color)' }}>
                {activeCourse.price === 0 ? 'FREE' : `${payableAmount.toLocaleString()} BDT`}
              </div>
            </div>
          </div>
        )}

        {/* Student Registration Info Fields */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
          <div style={{ gridColumn: 'span 2' }}>
            <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: 700 }}>Student Full Name *</label>
            <input 
              type="text" 
              value={studentName} 
              onChange={(e) => setStudentName(e.target.value)} 
              placeholder="Full Name" 
              style={{ width: '100%', padding: '10px 12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: '#FFF', fontSize: '0.85rem', outline: 'none' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: 700 }}>Student Phone Number</label>
            <input 
              type="text" 
              value={studentPhone} 
              onChange={(e) => setStudentPhone(e.target.value)} 
              placeholder="017..." 
              style={{ width: '100%', padding: '10px 12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: '#FFF', fontSize: '0.85rem', outline: 'none' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: 700 }}>WhatsApp Number</label>
            <input 
              type="text" 
              value={whatsappNumber} 
              onChange={(e) => setWhatsappNumber(e.target.value)} 
              placeholder="017... (WhatsApp)" 
              style={{ width: '100%', padding: '10px 12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: '#FFF', fontSize: '0.85rem', outline: 'none' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: 700 }}>Guardian Phone Number</label>
            <input 
              type="text" 
              value={guardianPhone} 
              onChange={(e) => setGuardianPhone(e.target.value)} 
              placeholder="017... (Guardian Phone)" 
              style={{ width: '100%', padding: '10px 12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: '#FFF', fontSize: '0.85rem', outline: 'none' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: 700 }}>Academic Category</label>
            <select 
              value={academicCategory} 
              onChange={(e) => setAcademicCategory(e.target.value)} 
              style={{ width: '100%', padding: '10px 12px', background: 'rgba(7, 10, 19, 0.95)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: '#FFF', fontSize: '0.82rem', outline: 'none' }}
            >
              <option value="SSC/HSC">SSC / HSC (General Board)</option>
              <option value="O-Level/A-Level">O-Level / A-Level (English Medium)</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: 700 }}>District / Location</label>
            <input 
              type="text" 
              value={district} 
              onChange={(e) => setDistrict(e.target.value)} 
              placeholder="e.g. Dhaka" 
              style={{ width: '100%', padding: '10px 12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: '#FFF', fontSize: '0.85rem', outline: 'none' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: 700 }}>College / Institution</label>
            <input 
              type="text" 
              value={college} 
              onChange={(e) => setCollege(e.target.value)} 
              placeholder="e.g. Notre Dame College" 
              style={{ width: '100%', padding: '10px 12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: '#FFF', fontSize: '0.85rem', outline: 'none' }}
            />
          </div>
        </div>

        {/* Preferred Batch Days & Time Selection */}
        <div style={{ marginBottom: '20px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.07)', borderRadius: 'var(--radius-md)', padding: '14px' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '4px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>Preferred Batch Days & Time <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600 }}>(Select One, Multiple, or None)</span></span>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', margin: '0 0 12px 0' }}>
            Check your convenient class schedule. Selected slots will be included in your WhatsApp enrollment request.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {TIME_SLOT_GROUPS.map((group, gIdx) => (
              <div key={gIdx} style={{ background: 'rgba(7, 10, 19, 0.6)', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255, 255, 255, 0.04)' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#3B82F6', marginBottom: '8px' }}>
                  📅 {group.groupName}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '6px' }}>
                  {group.slots.map((slot, sIdx) => {
                    const slotKey = `${group.groupName}: ${slot}`;
                    const isChecked = selectedTimeSlots.includes(slotKey);
                    return (
                      <label 
                        key={sIdx} 
                        style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '8px', 
                          fontSize: '0.78rem', 
                          color: isChecked ? '#22C55E' : 'var(--text-muted)',
                          fontWeight: isChecked ? 700 : 500,
                          cursor: 'pointer',
                          padding: '4px 8px',
                          borderRadius: '4px',
                          background: isChecked ? 'rgba(34, 197, 94, 0.1)' : 'transparent',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        <input 
                          type="checkbox" 
                          checked={isChecked} 
                          onChange={() => handleToggleSlot(group.groupName, slot)} 
                          style={{ accentColor: '#22C55E', cursor: 'pointer' }}
                        />
                        <span>{slot}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Formatted Information Box */}
        <div style={{ marginBottom: '22px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <span style={{ fontSize: '0.78rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700 }}>
              Generated Information Format
            </span>
            <button 
              type="button" 
              onClick={handleCopyText} 
              style={{ background: 'none', border: 'none', color: copied ? '#22C55E' : 'var(--secondary-color)', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied to Clipboard!' : 'Copy Text'}
            </button>
          </div>
          <div style={{
            background: 'rgba(7, 10, 19, 0.95)',
            border: '1px dashed rgba(34, 197, 94, 0.3)',
            borderRadius: 'var(--radius-md)',
            padding: '14px',
            fontFamily: 'monospace, sans-serif',
            fontSize: '0.82rem',
            color: '#E2E8F0',
            whiteSpace: 'pre-wrap',
            lineHeight: 1.5,
            userSelect: 'all'
          }}>
            {generateFormattedMessage()}
          </div>
        </div>

        {/* Call to Action Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button 
            type="button" 
            onClick={handleOpenWhatsApp} 
            style={{
              width: '100%',
              padding: '14px',
              background: '#22C55E',
              color: '#070A13',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              fontWeight: 800,
              fontSize: '0.98rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(34, 197, 94, 0.3)',
              transition: 'transform var(--transition-fast)'
            }}
            className="btn-whatsapp-enroll"
          >
            <MessageSquare size={20} /> Send via WhatsApp (01330063423)
          </button>

          <button 
            type="button" 
            onClick={handleCallDesk} 
            style={{
              width: '100%',
              padding: '14px',
              background: 'rgba(255, 255, 255, 0.06)',
              color: '#FFFFFF',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              fontWeight: 700,
              fontSize: '0.92rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              cursor: 'pointer'
            }}
          >
            <Phone size={18} style={{ color: 'var(--secondary-color)' }} /> Call Official Desk (01330063423)
          </button>
        </div>

        {/* Bottom Advisory */}
        <div style={{ marginTop: '18px', textAlign: 'center', fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
          <ShieldCheck size={14} style={{ color: '#22C55E' }} /> Fast Manual Processing & Instant Access
        </div>

      </div>
    </div>,
    document.body
  );
};

export default CheckoutModal;

