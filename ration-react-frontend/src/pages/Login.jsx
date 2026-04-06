import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const navigate = useNavigate();

  return (
    <div className="auth-container" style={{ flexDirection: 'column', textAlign: 'center' }}>
      
      <div className="animate-fade-in" style={{ marginBottom: '4rem' }}>
        <img src="https://upload.wikimedia.org/wikipedia/commons/8/81/TamilNadu_Logo.svg" alt="TN Logo" style={{ height: '100px', marginBottom: '1.5rem', filter: 'drop-shadow(0 0 15px rgba(16, 185, 129, 0.4))' }} />
        <h1 className="text-gradient" style={{ fontSize: '3rem', margin: '0 0 0.5rem 0' }}>Tamil Nadu PDS</h1>
        <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)', letterSpacing: '1px' }}>Welcome to the Digital Ration Card Portal</p>
      </div>

      <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2.5rem', width: '100%', maxWidth: '850px' }}>
        
        {/* CITIZEN PORTAL CHOICE */}
        <div 
          className="glass-panel" 
          style={{ padding: '3rem 2rem', cursor: 'pointer', transition: 'all 0.3s ease', border: '1px solid rgba(16, 185, 129, 0.2)' }}
          onClick={() => navigate('/login/user')}
          onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-10px)'; e.currentTarget.style.boxShadow = '0 20px 40px rgba(16, 185, 129, 0.1)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
        >
          <div style={{ fontSize: '4rem', marginBottom: '1.5rem' }}>👨‍👩‍👧‍👦</div>
          <h2 style={{ fontSize: '1.8rem', marginBottom: '1rem', color: '#10b981' }}>Citizen Portal</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.6' }}>Log in to view family quota, book rations, and manage your smart card services.</p>
          <button className="btn btn-primary" style={{ marginTop: '2rem', width: '100%' }}>Proceed to Login</button>
        </div>

        {/* SHOPKEEPER PORTAL CHOICE */}
        <div 
          className="glass-panel" 
          style={{ padding: '3rem 2rem', cursor: 'pointer', transition: 'all 0.3s ease', border: '1px solid rgba(249, 115, 22, 0.2)' }}
          onClick={() => navigate('/login/shop')}
          onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-10px)'; e.currentTarget.style.boxShadow = '0 20px 40px rgba(249, 115, 22, 0.1)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
        >
          <div style={{ fontSize: '4rem', marginBottom: '1.5rem' }}>🏢</div>
          <h2 style={{ fontSize: '1.8rem', marginBottom: '1rem', color: '#f97316' }}>Shopkeeper Desk</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.6' }}>Log in to manage shop stock, update timings, and track community bookings.</p>
          <button className="btn" style={{ marginTop: '2rem', width: '100%', background: '#f97316', color: 'white' }}>Proceed to Desk</button>
        </div>

      </div>

      <div style={{ marginTop: '4rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
        Official Portal of Civil Supplies and Consumer Protection Department, Government of Tamil Nadu.
      </div>

    </div>
  );
}
