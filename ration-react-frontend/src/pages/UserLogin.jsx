import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { auth, RecaptchaVerifier, signInWithPhoneNumber } from '../firebase';

export default function UserLogin() {
  const navigate = useNavigate();
  const [userMobile, setUserMobile] = useState('');
  const [otpMode, setOtpMode] = useState(false);
  const [otp, setOtp] = useState('');
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const setupRecaptcha = () => {
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        'size': 'invisible',
      });
    }
  };

  const sendOtp = async (e) => {
    e.preventDefault();
    if (!userMobile) return alert("Please enter mobile number.");
    setLoading(true);
    setupRecaptcha();
    
    // Add country code if missing
    const phone = userMobile.startsWith('+') ? userMobile : `+91${userMobile}`;
    
    try {
      const result = await signInWithPhoneNumber(auth, phone, window.recaptchaVerifier);
      setConfirmationResult(result);
      alert("OTP sent successfully to " + phone);
    } catch (err) {
      console.error(err);
      alert("Error sending OTP: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (e) => {
    e.preventDefault();
    if (!otp) return;
    setLoading(true);
    try {
      await confirmationResult.confirm(otp);
      alert("OTP Verified! Logging in...");
      navigate('/dashboard');
    } catch (err) {
      alert("Wrong OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div id="recaptcha-container"></div>
      <div className="glass-panel auth-card animate-fade-in" style={{ maxWidth: '450px', borderTop: '4px solid #10b981' }}>
        
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
           <h2 className="text-gradient" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Citizen Portal</h2>
           <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Choose your login method below</p>
        </div>

        {/* MODE TOGGLE */}
        <div style={{ display: 'flex', gap: '5px', background: 'rgba(255,255,255,0.05)', padding: '5px', borderRadius: '10px', marginBottom: '2rem' }}>
           <button 
             onClick={() => setOtpMode(false)}
             style={{ flex: 1, padding: '10px', border: 'none', borderRadius: '8px', background: !otpMode ? '#10b981' : 'transparent', color: 'white', cursor: 'pointer', transition: '0.3s' }}
           >Password</button>
           <button 
             onClick={() => setOtpMode(true)}
             style={{ flex: 1, padding: '10px', border: 'none', borderRadius: '8px', background: otpMode ? '#10b981' : 'transparent', color: 'white', cursor: 'pointer', transition: '0.3s' }}
           >OTP Login</button>
        </div>

        <form onSubmit={otpMode ? (confirmationResult ? verifyOtp : sendOtp) : (e => { e.preventDefault(); navigate('/dashboard'); })} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div className="form-group">
            <label>Mobile Number</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="e.g. 9876543210"
              value={userMobile}
              onChange={e => setUserMobile(e.target.value)}
              required
              disabled={!!confirmationResult}
            />
          </div>

          {!otpMode ? (
            <div className="form-group">
              <label>Smart Card PIN</label>
              <input 
                type="password" 
                className="form-control" 
                placeholder="••••••"
                required
              />
            </div>
          ) : (
            confirmationResult && (
              <div className="form-group animate-fade-in">
                <label>Enter 6-Digit OTP</label>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="000000"
                  value={otp}
                  onChange={e => setOtp(e.target.value)}
                  required
                />
              </div>
            )
          )}

          <button type="submit" className="btn btn-primary btn-block" style={{ padding: '1rem', fontWeight: 'bold' }} onClick={(e) => {
              if (otpMode && !confirmationResult) return; // Allow Firebase send logic to run if sending OTP
              if (otpMode && confirmationResult && !otp) return; // Allow basic validation
              
              if (!otpMode) {
                 e.preventDefault();
                 // REGISTERED USER CHECK
                 const registry = JSON.parse(localStorage.getItem('pds_registry') || '[]');
                 const isDemo = userMobile === '9876543210';
                 const userMatch = registry.find(u => u.mobile === userMobile);

                 if (userMatch || isDemo) {
                    const sessionUser = userMatch || { name: 'Murugan P', cardId: '330011223344', mobile: '9876543210' };
                    localStorage.setItem('pds_user_session', JSON.stringify(sessionUser));
                    alert(`Welcome back, ${sessionUser.name}! Access Granted.`);
                    navigate('/dashboard');
                 } else {
                    alert("🛑 Not Registered: This mobile number was not found in the PDS Registry. Please register your Smart Card first.");
                    navigate('/register/user');
                 }
              }
          }} disabled={loading}>
            {loading ? 'Processing...' : (otpMode ? (confirmationResult ? 'Verify OTP' : 'Send OTP') : 'Login to Dashboard')}
          </button>
        </form>

        <div style={{ marginTop: '2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
           <Link to="/register/user" style={{ color: '#10b981', textDecoration: 'none', fontWeight: 'bold' }}>New User? Register here</Link>
           <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
              <Link to="/login" style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>&larr; Switch Portal Type</Link>
           </div>
        </div>

      </div>
    </div>
  );
}
