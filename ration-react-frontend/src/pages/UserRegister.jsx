import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function UserRegister() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: Form, 2: OTP, 3: PIN Setup
  const [formData, setFormData] = useState({
    cardId: '',
    mobile: '',
    pin: '',
    familyHeadName: '',
    address: '',
    familyMembers: []
  });
  const [otp, setOtp] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNext = (e) => {
    e.preventDefault();
    setStep(step + 1);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // 1. SAVE TO REGISTRY FOR LOGIN CHECK
    const registry = JSON.parse(localStorage.getItem('pds_registry') || '[]');
    const newUser = {
       name: formData.familyHeadName,
       cardId: formData.cardId,
       mobile: formData.mobile,
       pin: formData.pin
    };
    registry.push(newUser);
    localStorage.setItem('pds_registry', JSON.stringify(registry));

    // 2. SAVE TO ACTIVE SESSION FOR DASHBOARD
    localStorage.setItem('pds_user_session', JSON.stringify(newUser));
    
    alert("Registration Successful! Your details have been secured. You can now login with your mobile number.");
    navigate('/login/user');
  };

  return (
    <div className="auth-container">
      <div className="glass-panel auth-card animate-fade-in" style={{ maxWidth: '600px' }}>
        
        {/* Step Indicator */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
          <div style={{ color: step >= 1 ? '#10b981' : 'var(--text-muted)' }}>1. Profile</div>
          <div style={{ color: step >= 2 ? '#10b981' : 'var(--text-muted)' }}>2. OTP</div>
          <div style={{ color: step >= 3 ? '#10b981' : 'var(--text-muted)' }}>3. PIN Setup</div>
        </div>

        <h2 className="text-gradient" style={{ textAlign: 'center', marginBottom: '2rem' }}>
          {step === 1 && "New User Registration"}
          {step === 2 && "Mobile Verification"}
          {step === 3 && "Secure PIN Setup"}
        </h2>
        
        {step === 1 && (
          <form onSubmit={handleNext} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Smart Card Number (12-digit)</label>
              <input type="text" name="cardId" className="form-control" placeholder="33xxxxxxxxxx" onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label>Phone Number (OTP will be sent)</label>
              <input type="text" name="mobile" className="form-control" placeholder="9876543210" onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label>Head of Family Name</label>
              <input type="text" name="familyHeadName" className="form-control" placeholder="Full Name" onChange={handleChange} required />
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Document Upload (ID Proof / Old Card)</label>
              <input type="file" className="form-control" style={{ background: 'rgba(255,255,255,0.05)' }} />
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Residential Address</label>
              <textarea name="address" className="form-control" rows="2" onChange={handleChange} required></textarea>
            </div>

            <button type="submit" className="btn btn-primary btn-block" style={{ gridColumn: '1 / -1' }}>
              Send OTP Verification
            </button>
          </form>
        )}

        {step === 2 && (
          <div style={{ textAlign: 'center' }}>
            <p style={{ marginBottom: '1.5rem', color: 'var(--text-muted)' }}>Enter the 6-digit code sent to your mobile number ending in ...{formData.mobile.slice(-4)}</p>
            <input 
              type="text" 
              className="form-control" 
              style={{ letterSpacing: '10px', fontSize: '1.5rem', textAlign: 'center', width: '250px', background: 'rgba(0,0,0,0.3)' }} 
              maxLength="6"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="000000"
            />
            <button className="btn btn-primary btn-block" style={{ marginTop: '2rem' }} onClick={() => otp.length === 6 && setStep(3)}>
              Verify OTP
            </button>
          </div>
        )}

        {step === 3 && (
          <div>
            <p style={{ marginBottom: '1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>Setup a 4-digit PIN for instant future logins (No more OTPs needed).</p>
            <div className="form-group">
              <label>New Secure PIN</label>
              <input type="password" name="pin" className="form-control" style={{ textAlign: 'center', fontSize: '1.2rem' }} placeholder="****" onChange={handleChange} maxLength="4" required />
            </div>
            <div className="form-group">
              <label>Confirm PIN</label>
              <input type="password" className="form-control" style={{ textAlign: 'center', fontSize: '1.2rem' }} placeholder="****" maxLength="4" required />
            </div>
            <button className="btn btn-primary btn-block" style={{ marginTop: '1rem', background: '#10b981' }} onClick={handleSubmit}>
              Activate Account
            </button>
          </div>
        )}

        <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
          <a href="/login" style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>← Back to Login</a>
        </div>
      </div>
    </div>
  );
}
