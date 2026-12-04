import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ForgotPassword() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { requestPasswordReset, resetPassword } = useAuth();
  const navigate = useNavigate();

  const handleRequestCode = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const result = await requestPasswordReset(email);
    setSubmitting(false);

    if (result.success) {
      if (result.data?.resetCode) {
        setGeneratedCode(result.data.resetCode);
      }
      setStep(2);
    } else {
      setError(result.error);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 8 || new TextEncoder().encode(newPassword).length > 72) {
      setError('New password must be at least 8 characters and no more than 72 bytes.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const result = await resetPassword(email, code, newPassword);
    setSubmitting(false);

    if (result.success) {
      navigate('/login');
    } else {
      setError(result.error);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', padding: '24px' }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: '420px', padding: '40px' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px', color: 'var(--primary-color)' }}>
          <KeyRound size={32} />
        </div>
        <h2 style={{ textAlign: 'center', marginBottom: '12px', fontSize: '1.8rem' }}>
          {step === 1 ? 'FORGOT PASSWORD' : 'RESET PASSWORD'}
        </h2>
        <p style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '24px' }}>
          {step === 1
            ? 'Enter your account email to generate a 6-digit reset verification code.'
            : `Enter the 6-digit verification code for ${email} and choose a new password.`}
        </p>

        {error && (
          <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.2)', border: '1px solid var(--danger-color)', color: 'var(--danger-color)', padding: '12px', borderRadius: '4px', marginBottom: '20px', textAlign: 'center', fontSize: '0.9rem' }}>
            {error}
          </div>
        )}

        {step === 2 && generatedCode && (
          <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.14)', border: '1px solid rgba(16, 185, 129, 0.45)', color: '#d1fae5', padding: '12px 14px', borderRadius: '6px', marginBottom: '20px', fontSize: '0.85rem', textAlign: 'center' }}>
            Verification Code: <strong style={{ letterSpacing: '0.2em', fontSize: '1rem', color: '#ffffff' }}>{generatedCode}</strong>
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleRequestCode}>
            <div className="input-group" style={{ marginBottom: '24px' }}>
              <label>Account Email</label>
              <input
                type="email"
                required
                className="input-field"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <button type="submit" disabled={submitting} className="btn btn-primary" style={{ width: '100%', padding: '12px' }}>
              {submitting ? 'GENERATING CODE...' : 'GET RESET CODE'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetSubmit}>
            <div className="input-group">
              <label>6-Digit Verification Code</label>
              <input
                type="text"
                required
                maxLength={6}
                pattern="[0-9]{6}"
                inputMode="numeric"
                className="input-field"
                placeholder="Enter 6-digit code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </div>
            <div className="input-group">
              <label>New Password</label>
              <input
                type="password"
                required
                minLength={8}
                maxLength={72}
                className="input-field"
                placeholder="Minimum 8 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <div className="input-group" style={{ marginBottom: '24px' }}>
              <label>Confirm New Password</label>
              <input
                type="password"
                required
                minLength={8}
                maxLength={72}
                className="input-field"
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
            <button type="submit" disabled={submitting} className="btn btn-primary" style={{ width: '100%', padding: '12px' }}>
              {submitting ? 'UPDATING PASSWORD...' : 'RESET PASSWORD'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ width: '100%', marginTop: '12px', padding: '10px' }}
              onClick={() => {
                setStep(1);
                setCode('');
                setGeneratedCode('');
                setError('');
              }}
            >
              REQUEST NEW CODE
            </button>
          </form>
        )}

        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          <Link to="/login" style={{ color: 'var(--primary-color)', textDecoration: 'none', fontWeight: 'bold', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <ArrowLeft size={14} /> BACK TO LOG IN
          </Link>
        </div>
      </div>
    </div>
  );
}
