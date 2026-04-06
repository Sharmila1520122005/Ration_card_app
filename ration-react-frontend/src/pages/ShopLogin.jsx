import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ShopLogin() {
  const navigate = useNavigate();
  const [shopId, setShopId] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setMsg('');
    if (!shopId || !password) {
        setMsg("Enter both Shop ID and Password");
        return;
    }
    
    // Simulate API Login
    console.log("Logging in Shopkeeper:", shopId);
    navigate('/shop-dashboard'); 
  };

  return (
    <div className="auth-container">
      <div className="glass-panel auth-card animate-fade-in" style={{ maxWidth: '450px' }}>
        <h2 className="text-gradient" style={{ textAlign: 'center', marginBottom: '2rem' }}>Shopkeeper Portal</h2>
        
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Shop ID / License Code *</label>
            <input 
              type="text" 
              name="shopId" 
              className="form-control" 
              value={shopId}
              onChange={(e) => setShopId(e.target.value)} 
              required 
            />
          </div>

          <div className="form-group">
            <label>Master Password *</label>
            <input 
              type="password" 
              name="password" 
              className="form-control" 
              value={password}
              onChange={(e) => setPassword(e.target.value)} 
              required 
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: '1rem', background: '#10b981' }}>
            Login to Portal
          </button>
          {msg && <div style={{ color: '#ef4444', marginTop: '1rem', textAlign: 'center' }}>{msg}</div>}
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          <p>
            New Shop? <a href="/register/shop" style={{ fontWeight: '500' }}>Register Here</a>
          </p>
          <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
            <a href="/login">&larr; Back to User Login</a>
          </div>
        </div>
      </div>
    </div>
  );
}
