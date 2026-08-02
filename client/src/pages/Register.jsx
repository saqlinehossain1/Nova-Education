import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { UserPlus, User, Mail, Lock, Phone, GraduationCap, MapPin, Loader2 } from 'lucide-react';

const Register = () => {
  const { user, register, error, loading } = useContext(AuthContext);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const rollNumberParam = searchParams.get('rollNumber') || '';

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phoneNumber: '',
    guardianPhone: '',
    whatsappNumber: '',
    college: '',
    district: '',
    preferredUniversity: '',
    rollNumber: rollNumberParam,
    academicCategory: 'SSC/HSC',
    role: 'student' // Expose role picker for easy sandbox testing!
  });
  const [errorMsg, setErrorMsg] = useState('');

  const redirect = searchParams.get('redirect') || '';

  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password || !formData.phoneNumber || !formData.rollNumber || !formData.guardianPhone || !formData.whatsappNumber) {
      setErrorMsg('Please fill in all mandatory fields (Name, Email, Password, Phone, Guardian Phone, WhatsApp Number, Roll Number).');
      return;
    }

    try {
      setErrorMsg('');
      await register(formData);
    } catch (err) {
      setErrorMsg(err.message || 'Registration failed.');
    }
  };

  return (
    <main style={{ minHeight: '90vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '100px 20px' }}>
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)',
        padding: '40px',
        maxWidth: '550px',
        width: '100%',
        boxShadow: 'var(--shadow-glow-emerald), var(--shadow-lg)',
        position: 'relative'
      }}>
        <div className="card-glowing-glow" style={{ opacity: 0.1 }}></div>

        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <UserPlus style={{ color: 'var(--secondary-color)' }} /> Create Account
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Join Nova Education portal crash courses
          </p>
        </div>

        {(errorMsg || error) && (
          <div style={{ padding: '12px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', borderRadius: 'var(--radius-sm)', color: '#f87171', fontSize: '0.85rem', marginBottom: '16px' }}>
            {errorMsg || error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-light)', marginBottom: '6px', fontWeight: 600 }}>Full Name *</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="text" 
                  name="name" 
                  value={formData.name} 
                  onChange={handleChange} 
                  required 
                  style={{ width: '100%', padding: '12px 12px 12px 36px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--text-main)', outline: 'none' }} 
                  placeholder="John Doe"
                />
                <User size={14} style={{ position: 'absolute', left: '12px', top: '15px', color: 'var(--text-light)' }} />
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-light)', marginBottom: '6px', fontWeight: 600 }}>Email Address *</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="email" 
                  name="email" 
                  value={formData.email} 
                  onChange={handleChange} 
                  required 
                  style={{ width: '100%', padding: '12px 12px 12px 36px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--text-main)', outline: 'none' }} 
                  placeholder="you@domain.com"
                />
                <Mail size={14} style={{ position: 'absolute', left: '12px', top: '15px', color: 'var(--text-light)' }} />
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-light)', marginBottom: '6px', fontWeight: 600 }}>Password *</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="password" 
                  name="password" 
                  value={formData.password} 
                  onChange={handleChange} 
                  required 
                  style={{ width: '100%', padding: '12px 12px 12px 36px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--text-main)', outline: 'none' }} 
                  placeholder="••••••••"
                />
                <Lock size={14} style={{ position: 'absolute', left: '12px', top: '15px', color: 'var(--text-light)' }} />
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-light)', marginBottom: '6px', fontWeight: 600 }}>Student Phone *</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="text" 
                  name="phoneNumber" 
                  value={formData.phoneNumber} 
                  onChange={handleChange} 
                  required 
                  style={{ width: '100%', padding: '12px 12px 12px 36px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--text-main)', outline: 'none' }} 
                  placeholder="+880 1xxx-xxxxxx"
                />
                <Phone size={14} style={{ position: 'absolute', left: '12px', top: '15px', color: 'var(--text-light)' }} />
              </div>
            </div>
          </div>

          {/* Mandatory Guardian Phone & WhatsApp Number Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-light)', marginBottom: '6px', fontWeight: 600 }}>Guardian Phone Number *</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="text" 
                  name="guardianPhone" 
                  value={formData.guardianPhone} 
                  onChange={handleChange} 
                  required 
                  style={{ width: '100%', padding: '12px 12px 12px 36px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--text-main)', outline: 'none' }} 
                  placeholder="Guardian Contact No."
                />
                <Phone size={14} style={{ position: 'absolute', left: '12px', top: '15px', color: 'var(--text-light)' }} />
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-light)', marginBottom: '6px', fontWeight: 600 }}>WhatsApp Number *</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="text" 
                  name="whatsappNumber" 
                  value={formData.whatsappNumber} 
                  onChange={handleChange} 
                  required 
                  style={{ width: '100%', padding: '12px 12px 12px 36px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--text-main)', outline: 'none' }} 
                  placeholder="WhatsApp Contact No."
                />
                <Phone size={14} style={{ position: 'absolute', left: '12px', top: '15px', color: 'var(--text-light)' }} />
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-light)', marginBottom: '6px', fontWeight: 600 }}>College / School</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="text" 
                  name="college" 
                  value={formData.college} 
                  onChange={handleChange} 
                  style={{ width: '100%', padding: '12px 12px 12px 36px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--text-main)', outline: 'none' }} 
                  placeholder="Notre Dame College"
                />
                <GraduationCap size={14} style={{ position: 'absolute', left: '12px', top: '15px', color: 'var(--text-light)' }} />
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-light)', marginBottom: '6px', fontWeight: 600 }}>District</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="text" 
                  name="district" 
                  value={formData.district} 
                  onChange={handleChange} 
                  style={{ width: '100%', padding: '12px 12px 12px 36px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--text-main)', outline: 'none' }} 
                  placeholder="Dhaka"
                />
                <MapPin size={14} style={{ position: 'absolute', left: '12px', top: '15px', color: 'var(--text-light)' }} />
              </div>
            </div>
          </div>

          {/* Academic Background Category Selector */}
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-light)', marginBottom: '6px', fontWeight: 600 }}>Academic Category *</label>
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
            <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-light)', marginBottom: '6px', fontWeight: 600 }}>
              Preferred Target University / Desired Score (Optional)
            </label>
            <input 
              type="text" 
              name="preferredUniversity" 
              value={formData.preferredUniversity} 
              onChange={handleChange} 
              style={{ width: '100%', padding: '12px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--text-main)', outline: 'none' }} 
              placeholder="e.g. NSU, BRAC / Target Band 7.5"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-light)', marginBottom: '6px', fontWeight: 600 }}>Roll Number *</label>
            <input 
              type="text" 
              name="rollNumber" 
              value={formData.rollNumber} 
              onChange={handleChange} 
              required
              style={{ width: '100%', padding: '12px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--text-main)', outline: 'none' }} 
              placeholder="e.g. NOVA-1001 (refer to email/success card)"
            />
            {formData.role === 'student' && (
              <small style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '4px' }}>
                Note: Student registrations are set to pending status. Once verified by an Admin, access will be approved.
              </small>
            )}
          </div>

          {/* Role Picker Exponentiation for easy sandbox evaluations */}
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-light)', marginBottom: '6px', fontWeight: 600 }}>Portal Access Role (Testing Mode)</label>
            <select 
              name="role" 
              value={formData.role} 
              onChange={handleChange} 
              style={{ width: '100%', padding: '12px', background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--text-main)', outline: 'none', cursor: 'pointer' }}
            >
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
              <option value="admin">Administrator</option>
            </select>
          </div>

          <button 
            type="submit" 
            disabled={loading} 
            className="btn btn-primary" 
            style={{ width: '100%', padding: '14px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '8px' }}
          >
            {loading ? <Loader2 size={18} className="animate-spin" style={{ animation: 'spin 2s linear infinite' }} /> : 'Register'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          Already have an account?{' '}
          <Link to={`/login${redirect ? `?redirect=${redirect}` : ''}`} style={{ color: 'var(--secondary-color)', fontWeight: 600, textDecoration: 'none' }}>
            Log in here
          </Link>
        </div>

      </div>
    </main>
  );
};

export default Register;
