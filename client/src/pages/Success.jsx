import React from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle, Mail, ArrowRight, Download, Printer, FileText } from 'lucide-react';
import { jsPDF } from 'jspdf';

const getBase64ImageFromUrl = async (imageUrl) => {
  const res = await fetch(imageUrl);
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

const Success = () => {
  const [searchParams] = useSearchParams();
  const courseTitle = searchParams.get('courseTitle') || 'Selected Course';
  const transactionId = searchParams.get('transactionId') || 'N/A';
  const amount = searchParams.get('amount') || '0';
  const email = searchParams.get('email') || 'your email';
  const rollNumber = searchParams.get('rollNumber') || '';
  const password = searchParams.get('password') || '';

  const handleDownloadReceipt = async () => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    let logoIconBase64 = null;
    try {
      logoIconBase64 = await getBase64ImageFromUrl('/assets/images/favicon.png');
    } catch (e) {
      try {
        logoIconBase64 = await getBase64ImageFromUrl('/assets/images/logo_dark.png');
      } catch (err) {}
    }

    const isFree = amount === '0';
    const issueDate = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    const receiptNo = `NOVA-REC-${rollNumber || '001'}-${Math.floor(1000 + Math.random() * 9000)}`;

    // Brand Header Bar (Dark emerald accent bar)
    doc.setFillColor(7, 10, 19);
    doc.rect(0, 0, 210, 44, 'F');

    // Embed Infinity Star Icon Logo
    if (logoIconBase64) {
      try {
        doc.addImage(logoIconBase64, 'PNG', 16, 8, 28, 28);
      } catch (err) {
        console.warn('Error embedding logo icon:', err);
      }
    }

    // Title / Brand Name beside infinity star logo
    doc.setTextColor(34, 197, 94); // Emerald green
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.text('NOVA EDUCATION', logoIconBase64 ? 48 : 16, 21);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Official Admission & Enrollment Receipt', logoIconBase64 ? 48 : 16, 29);

    doc.setTextColor(148, 163, 184);
    doc.setFontSize(9);
    doc.text(`Receipt No: ${receiptNo}`, 142, 21);
    doc.text(`Issued: ${issueDate}`, 142, 29);

    // Green Accent Line below Header Bar
    doc.setFillColor(34, 197, 94);
    doc.rect(0, 44, 210, 2, 'F');

    // Status Banner Box
    doc.setFillColor(240, 253, 244);
    doc.setDrawColor(34, 197, 94);
    doc.roundedRect(16, 48, 178, 18, 2, 2, 'FD');

    doc.setTextColor(22, 101, 52);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('STATUS: SEAT CONFIRMED & ENROLLED', 22, 60);

    // Section 1: Transaction & Program Details
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('ENROLLMENT DETAILS', 16, 78);

    doc.setDrawColor(226, 232, 240);
    doc.line(16, 81, 194, 81);

    // Table rows helper
    const drawRow = (label, value, y, isBold = false) => {
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.setFontSize(10);
      doc.text(label, 20, y);

      doc.setFont('helvetica', isBold ? 'bold' : 'normal');
      doc.setTextColor(15, 23, 42);
      doc.text(String(value), 190, y, { align: 'right' });
    };

    drawRow('Course Program', courseTitle, 90, true);
    drawRow('Transaction Reference ID', transactionId, 98);
    drawRow('Payment Gateway Method', isFree ? 'Free Product Access' : 'bKash Merchant Wallet', 106);
    drawRow('Total Fee Paid', isFree ? 'FREE (0 BDT)' : `${amount} BDT`, 114, true);

    // Section 2: Student Portal Account Credentials
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('STUDENT PORTAL LOGIN CREDENTIALS', 16, 132);
    doc.line(16, 135, 194, 135);

    // Credential Highlight Box
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(16, 142, 178, 42, 2, 2, 'FD');

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text('Assigned Roll / ID Number:', 24, 153);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(245, 158, 11); // Amber
    doc.text(rollNumber || 'N/A', 184, 153, { align: 'right' });

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text('Portal Login Email:', 24, 163);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(email, 184, 163, { align: 'right' });

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text('Generated Portal Password:', 24, 173);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(34, 197, 94);
    doc.text(password || '(Your existing password)', 184, 173, { align: 'right' });

    // Portal Access Note
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9);
    const loginUrl = typeof window !== 'undefined' ? `${window.location.origin}/login` : 'https://novaeducationmain.netlify.app/login';
    doc.text(`Sign in to your student dashboard anytime at: ${loginUrl}`, 16, 194);

    // Footer Security Notice
    doc.setDrawColor(226, 232, 240);
    doc.line(16, 260, 194, 260);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text('Nova Education Ltd. • Admission & Academic Preparation Center', 105, 266, { align: 'center' });
    doc.text('This is a verified computer-generated PDF document. No physical signature is required.', 105, 271, { align: 'center' });

    // Save generated PDF
    doc.save(`Nova_Receipt_${rollNumber || 'Admission'}.pdf`);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <main style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '100px 20px' }}>
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)',
        padding: '40px',
        maxWidth: '550px',
        width: '100%',
        textAlign: 'center',
        boxShadow: 'var(--shadow-glow-emerald), var(--shadow-lg)',
        position: 'relative'
      }}>
        
        {/* Animated glow */}
        <div className="card-glowing-glow" style={{ opacity: 0.15 }}></div>

        {/* Success Icon */}
        <div style={{
          width: '72px',
          height: '72px',
          borderRadius: '50%',
          backgroundColor: 'rgba(34, 197, 94, 0.1)',
          border: '2px solid var(--secondary-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 24px auto',
          color: 'var(--secondary-color)'
        }}>
          <CheckCircle size={36} />
        </div>

        <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '12px', color: 'var(--text-main)' }}>
          {amount === '0' ? 'Registration Confirmed!' : 'Seat Confirmed!'}
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '32px' }}>
          {amount === '0' 
            ? 'Your registration is complete, and your free program access is ready to activate.' 
            : 'Thank you for your purchase. Your payment is complete, and your enrollment request has been registered.'}
        </p>

        {/* Transaction Summary Box */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.02)',
          border: '1px solid rgba(255, 255, 255, 0.05)',
          borderRadius: 'var(--radius-md)',
          padding: '24px',
          textAlign: 'left',
          marginBottom: '32px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
          fontSize: '0.9rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-light)' }}>Program</span>
            <strong style={{ color: 'var(--text-main)', textAlign: 'right' }}>{courseTitle}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '12px' }}>
            <span style={{ color: 'var(--text-light)' }}>Transaction ID</span>
            <code style={{ color: 'var(--secondary-color)', fontWeight: 700 }}>{transactionId}</code>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '12px' }}>
            <span style={{ color: 'var(--text-light)' }}>{amount === '0' ? 'Fee' : 'Amount Paid'}</span>
            <strong style={{ color: 'var(--text-main)' }}>{amount === '0' ? 'FREE' : `${amount} BDT`}</strong>
          </div>
          {rollNumber && (
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '12px' }}>
              <span style={{ color: 'var(--text-light)' }}>Assigned Roll Number</span>
              <strong style={{ color: 'var(--cta-color)', fontSize: '1rem' }}>{rollNumber}</strong>
            </div>
          )}
          {password && (
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '12px' }}>
              <span style={{ color: 'var(--text-light)' }}>Generated Password</span>
              <strong style={{ color: 'var(--secondary-color)', fontSize: '1rem' }}>{password}</strong>
            </div>
          )}
        </div>

        {/* Info Alerts */}
        <div style={{ display: 'flex', gap: '12px', alignItems: 'start', textAlign: 'left', padding: '16px', background: 'rgba(34, 197, 94, 0.05)', border: '1px solid rgba(34, 197, 94, 0.1)', borderRadius: 'var(--radius-md)', marginBottom: '32px' }}>
          <Mail size={20} style={{ color: 'var(--secondary-color)', flexShrink: 0, marginTop: '2px' }} />
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
            {password ? (
              <span>Your account is fully activated. Log in immediately using your email (<strong>{email}</strong>) and the generated password shown above. You can change your password anytime from your dashboard profile.</span>
            ) : (
              <span>Your enrollment has been successfully completed. If you don't see your login credentials, check your email inbox or contact admin support.</span>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <button onClick={handleDownloadReceipt} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px', fontWeight: 700 }}>
              <Download size={16} /> Download PDF Receipt
            </button>
            <button onClick={handlePrint} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px' }}>
              <Printer size={16} /> Print Receipt
            </button>
          </div>
          <Link to="/login" className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', textDecoration: 'none', padding: '12px' }}>
            Proceed to Login <ArrowRight size={16} />
          </Link>
          <Link to="/" className="btn btn-secondary" style={{ textDecoration: 'none', padding: '12px' }}>
            Return to Store
          </Link>
        </div>

      </div>
    </main>
  );
};

export default Success;
