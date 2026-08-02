import React, { useState, useContext, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { API_BASE_URL } from '../apiConfig';
import { X, CreditCard, Sparkles, Loader2, Key, Smartphone, Lock } from 'lucide-react';

const CheckoutModal = ({ course, onClose }) => {
  const { user, refreshUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const [coursesList, setCoursesList] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState(course?._id || '');

  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phoneNumber: user?.phoneNumber || '',
    guardianPhone: user?.guardianPhone || '',
    whatsappNumber: user?.whatsappNumber || '',
    college: user?.college || '',
    district: user?.district || '',
    preferredUniversity: user?.preferredUniversity || '',
    academicCategory: user?.academicCategory || 'SSC/HSC',
  });

  // bKash simulation inputs
  const [bkashData, setBkashData] = useState({
    walletNumber: user?.phoneNumber || '',
    otp: '123456',
    pin: '12345',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentStep, setPaymentStep] = useState(1); // 1: info form, 2: bkash gateway, 3: processing, 4: success
  const [errorMsg, setErrorMsg] = useState('');

  // Fetch all available course programs for the dropdown bar
  useEffect(() => {
    const fetchAllCourses = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/courses`);
        if (res.ok) {
          const data = await res.json();
          setCoursesList(data);
        }
      } catch (err) {
        console.error('Error fetching courses for checkout dropdown:', err);
      }
    };
    fetchAllCourses();
  }, []);

  // Update selected course ID when `course` prop changes
  useEffect(() => {
    if (course?._id) {
      setSelectedCourseId(course._id);
    } else {
      setSelectedCourseId('');
    }
  }, [course]);

  // Resolve currently active course object from dropdown selection or prop
  const activeCourse = coursesList.find(c => c._id === selectedCourseId) || (course && course._id === selectedCourseId ? course : null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleBkashChange = (e) => {
    setBkashData({ ...bkashData, [e.target.name]: e.target.value });
  };

  const handleCourseDropdownChange = (e) => {
    const newId = e.target.value;
    setSelectedCourseId(newId);
    setErrorMsg('');
  };

  // Step 1: Submit info form
  const handleProceedToPayment = (e) => {
    e.preventDefault();
    if (!selectedCourseId || !activeCourse) {
      setErrorMsg('Please select a course program from the dropdown bar.');
      return;
    }

    if (!formData.fullName || !formData.email || !formData.phoneNumber || !formData.guardianPhone || !formData.whatsappNumber) {
      setErrorMsg('Please fill in all mandatory fields (Name, Email, Student Phone, Guardian Phone, and WhatsApp Number).');
      return;
    }
    setErrorMsg('');

    if (activeCourse.price === 0) {
      // Free program: bypass bKash payment gateway screen entirely
      handleSubmitPayment('Free', activeCourse);
    } else {
      // Paid program: transition to mock bKash gateway portal screen
      setBkashData(prev => ({ ...prev, walletNumber: formData.phoneNumber }));
      setPaymentStep(2);
    }
  };

  // Step 2: Confirm mock payment
  const handleConfirmBkash = (e) => {
    e.preventDefault();
    if (!bkashData.walletNumber || !bkashData.otp || !bkashData.pin) {
      setErrorMsg('Please enter your bKash wallet number, OTP, and PIN to simulate the transaction.');
      return;
    }
    setErrorMsg('');
    handleSubmitPayment('bKash', activeCourse);
  };

  // Backend integration
  const handleSubmitPayment = async (method, targetCourse) => {
    if (!targetCourse) return;
    setIsSubmitting(true);
    setPaymentStep(3); // Show spinner loader screen

    const payableAmount = targetCourse.discountPercent > 0 
      ? Math.round(targetCourse.price * (1 - targetCourse.discountPercent / 100)) 
      : targetCourse.price;

    const latency = targetCourse.price === 0 ? 500 : 1800; // simulated gateway auth delay
    setTimeout(async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/enroll/checkout`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            courseId: targetCourse._id,
            paymentMethod: method,
            amount: payableAmount,
            name: formData.fullName,
            email: formData.email,
            phoneNumber: formData.phoneNumber,
            college: formData.college,
            district: formData.district,
            preferredUniversity: formData.preferredUniversity,
            academicCategory: formData.academicCategory
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Enrollment simulation failed');
        }

        if (user) {
          await refreshUser(); // Update global user enrolledCourses state if logged in
        }
        
        setPaymentStep(4); // Show green success checkmark

        setTimeout(() => {
          onClose();
          const autoPassword = data.credentials ? data.credentials.password : '';
          const roll = data.credentials ? data.credentials.rollNumber : data.enrollment.rollNumber;
          navigate(`/success?courseTitle=${encodeURIComponent(targetCourse.title)}&transactionId=${data.enrollment.paymentDetails.transactionId}&amount=${targetCourse.price}&email=${encodeURIComponent(formData.email)}&rollNumber=${roll}&password=${encodeURIComponent(autoPassword)}`);
        }, 1200);

      } catch (err) {
        setErrorMsg(err.message);
        setPaymentStep(1); // Return to step 1 on failure
        setIsSubmitting(false);
      }
    }, latency);
  };

  return createPortal(
    <div className="modal-overlay active" style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      backgroundColor: 'rgba(5, 7, 14, 0.85)',
      backdropFilter: 'blur(10px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      opacity: 1,
      pointerEvents: 'all'
    }}>
      <div className="modal-content" style={{
        background: 'rgba(13, 20, 38, 0.95)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)',
        width: '90%',
        maxWidth: '520px',
        padding: paymentStep === 2 ? '0' : '32px',
        boxShadow: 'var(--shadow-glow-emerald), var(--shadow-lg)',
        position: 'relative',
        maxHeight: '90vh',
        overflowY: 'auto',
        overflowX: 'hidden'
      }}>
        
        {/* Close Button */}
        {paymentStep <= 2 && (
          <button onClick={onClose} style={{
            position: 'absolute',
            top: paymentStep === 2 ? '15px' : '20px',
            right: paymentStep === 2 ? '15px' : '20px',
            background: 'none',
            border: 'none',
            color: paymentStep === 2 ? '#FFFFFF' : 'var(--text-muted)',
            cursor: 'pointer',
            zIndex: 20,
            transition: 'color var(--transition-fast)'
          }} className="close-modal-btn">
            <X size={24} />
          </button>
        )}

        {/* STEP 1: Academic Information & Course Selection Form */}
        {paymentStep === 1 && (
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '6px', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles style={{ color: 'var(--secondary-color)' }} /> Instant Enrollment
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '22px', lineHeight: 1.5 }}>
              Please enter your academic information to sign up for {activeCourse ? <strong style={{ color: 'var(--secondary-color)' }}>{activeCourse.title}</strong> : 'your chosen course program'}.
            </p>

            {errorMsg && (
              <div style={{ padding: '12px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', borderRadius: 'var(--radius-sm)', color: '#f87171', fontSize: '0.85rem', marginBottom: '16px' }}>
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleProceedToPayment} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              {/* Course Selection Dropdown Bar */}
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', textTransform: 'uppercase', color: 'var(--secondary-color)', marginBottom: '6px', fontWeight: 800, letterSpacing: '0.5px' }}>
                  Select Course Program *
                </label>
                <select 
                  value={selectedCourseId} 
                  onChange={handleCourseDropdownChange}
                  required
                  style={{ 
                    width: '100%', 
                    padding: '12px 14px', 
                    background: 'rgba(7, 10, 19, 0.95)', 
                    border: '1.5px solid var(--secondary-color)', 
                    borderRadius: 'var(--radius-sm)', 
                    color: '#FFFFFF', 
                    fontSize: '0.95rem',
                    fontWeight: 600,
                    outline: 'none',
                    boxShadow: '0 0 12px rgba(34, 197, 94, 0.15)',
                    cursor: 'pointer'
                  }}
                >
                  <option value="" style={{ background: '#0D1426', color: '#94A3B8' }}>
                    -- Select Course Program --
                  </option>
                  {coursesList.map(c => (
                    <option key={c._id} value={c._id} style={{ background: '#0D1426', color: '#FFFFFF' }}>
                      {c.title} ({c.price === 0 ? 'FREE' : `${c.price} BDT`})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-light)', marginBottom: '6px', fontWeight: 600 }}>Full Name *</label>
                <input type="text" name="fullName" value={formData.fullName} onChange={handleChange} required style={{ width: '100%', padding: '12px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--text-main)', outline: 'none' }} placeholder="John Doe" />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-light)', marginBottom: '6px', fontWeight: 600 }}>Email Address *</label>
                  <input type="email" name="email" value={formData.email} onChange={handleChange} required style={{ width: '100%', padding: '12px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--text-main)', outline: 'none' }} placeholder="student@example.com" />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-light)', marginBottom: '6px', fontWeight: 600 }}>Student Phone *</label>
                  <input type="text" name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} required style={{ width: '100%', padding: '12px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--text-main)', outline: 'none' }} placeholder="01712345678" />
                </div>
              </div>

              {/* Mandatory Guardian Phone & WhatsApp Number Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-light)', marginBottom: '6px', fontWeight: 600 }}>Guardian Phone Number *</label>
                  <input type="text" name="guardianPhone" value={formData.guardianPhone} onChange={handleChange} required style={{ width: '100%', padding: '12px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--text-main)', outline: 'none' }} placeholder="Guardian Contact No." />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-light)', marginBottom: '6px', fontWeight: 600 }}>WhatsApp Number *</label>
                  <input type="text" name="whatsappNumber" value={formData.whatsappNumber} onChange={handleChange} required style={{ width: '100%', padding: '12px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--text-main)', outline: 'none' }} placeholder="WhatsApp Contact No." />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-light)', marginBottom: '6px', fontWeight: 600 }}>College / School</label>
                  <input type="text" name="college" value={formData.college} onChange={handleChange} style={{ width: '100%', padding: '12px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--text-main)', outline: 'none' }} placeholder="Notre Dame College" />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-light)', marginBottom: '6px', fontWeight: 600 }}>Current District</label>
                  <input type="text" name="district" value={formData.district} onChange={handleChange} style={{ width: '100%', padding: '12px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--text-main)', outline: 'none' }} placeholder="Dhaka" />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-light)', marginBottom: '6px', fontWeight: 600 }}>Academic Category *</label>
                <select 
                  name="academicCategory" 
                  value={formData.academicCategory} 
                  onChange={handleChange}
                  required 
                  style={{ width: '100%', padding: '12px', background: 'rgba(7, 10, 19, 0.95)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--text-main)', outline: 'none', cursor: 'pointer' }}
                >
                  <option value="SSC/HSC" style={{ background: '#0D1426', color: '#FFFFFF' }}>SSC / HSC (General Board)</option>
                  <option value="O-Level/A-Level" style={{ background: '#0D1426', color: '#FFFFFF' }}>O-Level / A-Level (English Medium)</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-light)', marginBottom: '6px', fontWeight: 600 }}>
                  Preferred Target University / Desired Score (Optional)
                </label>
                <input 
                  type="text" 
                  name="preferredUniversity" 
                  value={formData.preferredUniversity} 
                  onChange={handleChange} 
                  placeholder="e.g. NSU, BRAC, IUB / Target Band 7.5" 
                  style={{ width: '100%', padding: '12px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--text-main)', outline: 'none' }} 
                />
              </div>

              {/* Dynamic Payment Box */}
              <div style={{ marginTop: '8px', padding: '16px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Payment Gateway</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', fontWeight: 700, color: !activeCourse ? 'var(--text-muted)' : activeCourse.price === 0 ? 'var(--secondary-color)' : '#E2136E' }}>
                    <CreditCard size={16} /> {!activeCourse ? 'Select a course' : activeCourse.price === 0 ? 'Free Access' : 'bKash Wallet'}
                  </span>
                </div>

                {activeCourse && activeCourse.discountPercent > 0 && (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Original Fee</span>
                      <span style={{ fontSize: '0.9rem', textDecoration: 'line-through', color: 'var(--text-muted)' }}>
                        {activeCourse.price.toLocaleString()} BDT
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <span style={{ fontSize: '0.85rem', color: '#EF4444', fontWeight: 700 }}>Special Discount ({activeCourse.discountPercent}% OFF)</span>
                      <span style={{ fontSize: '0.9rem', color: '#EF4444', fontWeight: 700 }}>
                        - {Math.round(activeCourse.price * (activeCourse.discountPercent / 100)).toLocaleString()} BDT
                      </span>
                    </div>
                  </>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Amount Payable</span>
                  <span style={{ fontSize: '1.35rem', fontWeight: 800, color: !activeCourse ? 'var(--text-muted)' : 'var(--secondary-color)' }}>
                    {!activeCourse 
                      ? '-- BDT' 
                      : activeCourse.price === 0 
                        ? 'FREE' 
                        : `${(activeCourse.discountPercent > 0 ? Math.round(activeCourse.price * (1 - activeCourse.discountPercent / 100)) : activeCourse.price).toLocaleString()} BDT`}
                  </span>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={!activeCourse}
                className="btn btn-cta" 
                style={{ 
                  width: '100%', 
                  padding: '14px', 
                  fontWeight: 800, 
                  fontSize: '1rem',
                  borderRadius: 'var(--radius-md)', 
                  cursor: !activeCourse ? 'not-allowed' : 'pointer', 
                  marginTop: '8px',
                  opacity: !activeCourse ? 0.6 : 1
                }}
              >
                {!activeCourse 
                  ? 'Select a Course Program' 
                  : activeCourse.price === 0 
                    ? 'Confirm Free Enrollment' 
                    : 'Proceed to Payment'}
              </button>
            </form>
          </div>
        )}

        {/* STEP 2: Realistic bKash Payment Overlay */}
        {paymentStep === 2 && (
          <div style={{ background: '#E2136E', color: '#FFFFFF', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
            
            {/* bKash Gateway Header */}
            <div style={{ background: '#D11162', padding: '24px', textAlign: 'center', position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ background: '#FFFFFF', padding: '6px 16px', borderRadius: '4px', display: 'inline-block', marginBottom: '10px' }}>
                <strong style={{ color: '#E2136E', fontSize: '1.5rem', fontWeight: '900', letterSpacing: '-1.5px' }}>bKash</strong>
              </div>
              <div style={{ fontSize: '0.85rem', color: '#FFD1E3', fontWeight: 500 }}>Merchant Checkout Portal</div>
            </div>

            {/* Merchant Details Row */}
            <div style={{ background: '#E2136E', padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.15)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem' }}>
              <div>
                <span style={{ color: '#FFD1E3', display: 'block', fontSize: '0.75rem' }}>Merchant</span>
                <strong>Nova Education Ltd.</strong>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ color: '#FFD1E3', display: 'block', fontSize: '0.75rem' }}>Amount</span>
                <strong>{(activeCourse?.discountPercent > 0 ? Math.round(activeCourse.price * (1 - activeCourse.discountPercent / 100)) : activeCourse?.price).toLocaleString()} BDT</strong>
              </div>
            </div>

            {/* Wallet Submission Form */}
            <form onSubmit={handleConfirmBkash} style={{ padding: '32px 24px 24px 24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', textTransform: 'uppercase', color: '#FFD1E3', marginBottom: '8px', fontWeight: 600 }}>
                  <Smartphone size={14} /> bKash Account Number
                </label>
                <input 
                  type="text" 
                  name="walletNumber" 
                  value={bkashData.walletNumber} 
                  onChange={handleBkashChange} 
                  required 
                  placeholder="e.g. 017XXXXXXXX"
                  style={{ width: '100%', padding: '12px', background: '#FFFFFF', border: 'none', borderRadius: '4px', color: '#070A13', fontSize: '1rem', outline: 'none', fontWeight: 600 }} 
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', textTransform: 'uppercase', color: '#FFD1E3', marginBottom: '8px', fontWeight: 600 }}>
                    <Key size={14} /> Verification Code (OTP)
                  </label>
                  <input 
                    type="text" 
                    name="otp" 
                    value={bkashData.otp} 
                    onChange={handleBkashChange} 
                    required 
                    style={{ width: '100%', padding: '12px', background: '#FFFFFF', border: 'none', borderRadius: '4px', color: '#070A13', fontSize: '1rem', outline: 'none', textAlign: 'center', letterSpacing: '4px', fontWeight: 600 }} 
                  />
                </div>
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', textTransform: 'uppercase', color: '#FFD1E3', marginBottom: '8px', fontWeight: 600 }}>
                    <Lock size={14} /> bKash PIN
                  </label>
                  <input 
                    type="password" 
                    name="pin" 
                    value={bkashData.pin} 
                    onChange={handleBkashChange} 
                    required 
                    maxLength={5}
                    style={{ width: '100%', padding: '12px', background: '#FFFFFF', border: 'none', borderRadius: '4px', color: '#070A13', fontSize: '1.2rem', outline: 'none', textAlign: 'center', letterSpacing: '6px', fontWeight: 600 }} 
                  />
                </div>
              </div>

              {/* Security Advisory */}
              <div style={{ display: 'flex', gap: '10px', background: 'rgba(255,255,255,0.08)', padding: '12px', borderRadius: '4px', fontSize: '0.75rem', color: '#FFD1E3', lineHeight: '1.4' }}>
                <div style={{ flexShrink: 0, marginTop: '2px' }}>🔒</div>
                <div>This is a simulated sandbox. Your actual bKash balance will not be deducted. Do not share your real PIN code.</div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <button type="button" onClick={onClose} style={{ flex: 1, padding: '14px', background: '#D11162', color: '#FFFFFF', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 700 }}>
                  Cancel
                </button>
                <button type="submit" style={{ flex: 1.5, padding: '14px', background: '#FFFFFF', color: '#E2136E', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 900 }}>
                  Confirm Payment
                </button>
              </div>

            </form>
          </div>
        )}

        {/* STEP 3: Payment Processing Spinner */}
        {paymentStep === 3 && (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <Loader2 className="animate-spin" size={64} style={{ color: 'var(--secondary-color)', margin: '0 auto 24px auto', animation: 'spin 2s linear infinite' }} />
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '8px', color: 'var(--text-main)' }}>Processing Payment</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Communicating with bKash API node. Please do not refresh the page.
            </p>
          </div>
        )}

        {/* STEP 4: Success Checkmark Redirection */}
        {paymentStep === 4 && (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: 'rgba(34, 197, 94, 0.1)',
              border: '2px solid var(--secondary-color)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px auto',
              color: 'var(--secondary-color)',
              fontSize: '2rem',
              fontWeight: 'bold'
            }}>✓</div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '8px', color: 'var(--text-main)' }}>Payment Approved!</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Redirecting you to the success confirmation portal...
            </p>
          </div>
        )}

      </div>
    </div>,
    document.body
  );
};

export default CheckoutModal;
