import React, { useState, useEffect } from 'react';

const GlobalToast = () => {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const handleBroadcast = () => {
      const data = localStorage.getItem('pds_broadcast');
      if (data) {
        const parsed = JSON.parse(data);
        // Only show if it's within the last 5 seconds (new)
        if (Date.now() - parsed.timestamp < 5000) {
          setToast(parsed);
          setTimeout(() => setToast(null), 5000);
        }
      }
    };

    // Poll for changes
    const interval = setInterval(handleBroadcast, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!toast) return null;

  return (
    <div style={{
      position: 'fixed', bottom: '2rem', left: '2rem',
      background: 'rgba(16, 185, 129, 0.95)', color: 'white',
      padding: '1rem 2rem', borderRadius: '12px',
      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)',
      zIndex: 2000, display: 'flex', alignItems: 'center', gap: '1rem',
      animation: 'slideIn 0.3s ease-out'
    }}>
      <style>{`
        @keyframes slideIn { from { transform: translateX(-100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
      `}</style>
      <div style={{ background: 'white', borderRadius: '50%', width: '30px', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981' }}>
        ✓
      </div>
      <div>
        <div style={{ fontWeight: 'bold' }}>Update Distributed</div>
        <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.8)' }}>{toast.message}</div>
      </div>
      <button onClick={() => setToast(null)} style={{ background: 'transparent', border: 'none', color: 'white', fontSize: '1.2rem', cursor: 'pointer', padding: '0 0.5rem' }}>×</button>
    </div>
  );
};

export default GlobalToast;
