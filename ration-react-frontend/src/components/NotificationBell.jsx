import React, { useState, useEffect } from 'react';

const NotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Check for updates every 2 seconds
    const interval = setInterval(() => {
      const lastUpdate = localStorage.getItem('pds_broadcast');
      if (lastUpdate) {
        const updateData = JSON.parse(lastUpdate);
        // Only add if it's new (simple timestamp check)
        setNotifications(prev => {
          if (prev.find(n => n.timestamp === updateData.timestamp)) return prev;
          return [updateData, ...prev];
        });
      }
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ position: 'relative' }}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        style={{ 
          background: 'transparent', border: 'none', cursor: 'pointer', color: 'white',
          position: 'relative', display: 'flex', alignItems: 'center'
        }}
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
        </svg>
        {notifications.length > 0 && (
          <span style={{ 
            position: 'absolute', top: -5, right: -5, background: '#ef4444', 
            color: 'white', borderRadius: '50%', padding: '2px 6px', fontSize: '10px' 
          }}>
            {notifications.length}
          </span>
        )}
      </button>

      {isOpen && (
        <div style={{ 
          position: 'absolute', top: '100%', right: 0, width: '300px', 
          background: 'var(--bg-card)', border: '1px solid var(--border-color)',
          borderRadius: '8px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
          zIndex: 1000, marginTop: '10px', overflow: 'hidden'
        }}>
          <div style={{ padding: '10px', borderBottom: '1px solid var(--border-color)', fontWeight: 'bold' }}>Notifications</div>
          <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
            {notifications.length === 0 ? (
              <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>No new notifications</div>
            ) : (
              notifications.map((n, i) => (
                <div key={i} style={{ padding: '15px', borderBottom: '1px solid var(--border-color)', fontSize: '0.9rem' }}>
                  <div style={{ fontWeight: 'bold', color: '#10b981' }}>{n.type} Update</div>
                  <div style={{ marginTop: '5px' }}>{n.message}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '5px' }}>{new Date(n.timestamp).toLocaleTimeString()}</div>
                </div>
              ))
            )}
          </div>
          <button 
            onClick={() => { setNotifications([]); setIsOpen(false); }}
            style={{ width: '100%', padding: '10px', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '0.8rem' }}
          >
            Clear All
          </button>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
