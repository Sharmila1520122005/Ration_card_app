import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api'; // we will use this later

export default function ShopRegister() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    shopId: '',
    shopName: '',
    location: '',
    password: ''
  });
  const [msg, setMsg] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setMsg('');
    if (!formData.shopId || !formData.password) {
        setMsg("Fill all required fields");
        return;
    }
    
    // Simulating completion for MVP
    alert('Shopkeeper module registration requested.');
    navigate('/login');
  };

  return (
    <div className="auth-container">
      <div className="glass-panel auth-card animate-fade-in" style={{ maxWidth: '500px' }}>
        <h2 className="text-gradient" style={{ textAlign: 'center', marginBottom: '2rem' }}>Shopkeeper Registration</h2>
        
        <form onSubmit={handleRegister}>
          <div className="form-group">
            <label>Shop ID / License Code *</label>
            <input type="text" name="shopId" className="form-control" onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label>Shop Name</label>
            <input type="text" name="shopName" className="form-control" onChange={handleChange} />
          </div>

          <div className="form-group">
            <label>Location Area</label>
            <input type="text" name="location" className="form-control" onChange={handleChange} />
          </div>

          <div className="form-group">
            <label>Master Password *</label>
            <input type="password" name="password" className="form-control" onChange={handleChange} required />
          </div>

          <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: '1rem', background: '#10b981' }}>
            Register Shop
          </button>
          {msg && <div style={{ color: '#ef4444', marginTop: '1rem', textAlign: 'center' }}>{msg}</div>}
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
          <a href="/login" style={{ fontSize: '0.9rem' }}>&larr; Back to Login Dashboard</a>
        </div>
      </div>
    </div>
  );
}
