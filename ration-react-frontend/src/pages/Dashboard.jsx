import React, { useState, useEffect } from 'react';
import axios from 'axios';
import NotificationBell from '../components/NotificationBell';
import { fetchPDSDashboard, broadcastNotification, getSharedData, createBackendBooking } from '../services/pdsData';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [bookingStep, setBookingStep] = useState(1);
  const [data, setData] = useState(getSharedData());
  const [selectedQtys, setSelectedQtys] = useState({ rice: 0, wheat: 0, sugar: 0 });

  // RESTORED STABLE MOCK LOGIC [REVERT]
  useEffect(() => {
    const handleStorage = () => {
       const shared = getSharedData();
       setData(shared);
    };
    handleStorage();
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // DYNAMIC FAMILY STATE [Step 7]
  const [familyMembers, setFamilyMembers] = useState([
    { name: "Murugan P", rel: "Head", birthYear: 1980 },
    { name: "Lakshmi M", rel: "Wife", birthYear: 1985 },
    { name: "Kavin M", rel: "Son", birthYear: 2006 }
  ]);

  const [currentService, setCurrentService] = useState(null);

  const addMember = () => {
    const newMember = { name: "New Member", rel: "Relative", birthYear: 2000 };
    setFamilyMembers([...familyMembers, newMember]);
    alert("New member added! Your monthly quota has been increased.");
  };

  const removeMember = (index) => {
    if(familyMembers.length <= 1) return;
    const updated = familyMembers.filter((_, i) => i !== index);
    setFamilyMembers(updated);
  };

  // LOGIC: Quota per person (Rice: 10kg, Wheat: 5kg, Sugar: 2kg)
  const getMaxQuota = (id) => {
    const memberCount = familyMembers.length;
    if (id === 'rice') return memberCount * 10;
    if (id === 'wheat') return memberCount * 5;
    if (id === 'sugar') return memberCount * 2;
    return 0;
  };

  const sharedData = getSharedData();
  const activeBooking = sharedData.bookings.find(b => {
    if (b.cardId !== "330011223344" || b.status === 'Cancelled' || b.status === 'Received') return false;
    const bookingDate = new Date(b.time);
    const today = new Date();
    return bookingDate.getMonth() === today.getMonth() && bookingDate.getFullYear() === today.getFullYear();
  });
  const hasBooked = !!activeBooking;

  const calculateAge = (birthYear) => {
    return new Date().getFullYear() - birthYear;
  };

  const getQty = (id) => {
    const sharedData = getSharedData();
    const activeBooking = sharedData.bookings.find(b => b.cardId === "330011223344" && b.status !== 'cancelled');
    if (activeBooking && activeBooking.receiptData) {
       return activeBooking.receiptData[id] || 0;
    }
    return selectedQtys[id] || 0;
  };

  const getItemPrice = (id) => {
    const item = data.stock.find(s => s.id === id);
    if (!item || item.price === 'Free') return 0;
    return parseInt(item.price.replace(/\D/g,'')) || 0;
  };

  const calculateGrandTotal = () => {
    let total = 0;
    data.stock.forEach(item => {
      const qty = getQty(item.id);
      const unitPrice = getItemPrice(item.id);
      total += qty * unitPrice;
    });
    return total.toFixed(2);
  };



  const handleBookingConfirm = (e) => {
    if(e) e.preventDefault();
    
    // 0. DATE VALIDATION [REVERT STATE]
    const today = new Date();
    today.setHours(0,0,0,0);
    const uploadDateObj = new Date(data.shopInfo.uploadDate);
    uploadDateObj.setHours(0,0,0,0);

    if (today < uploadDateObj) {
      const displayDate = new Date(data.shopInfo.uploadDate).toLocaleDateString('en-GB');
      alert(`🚫 Booking Not Yet Open: Rations for this month are scheduled for upload on ${displayDate}. Please come back on that date!`);
      return;
    }
    
    // 1. SHOP STATUS CHECK
    if (data.shopInfo.status !== 'OPEN') {
      alert(`⚠️ Cannot Book: The shop is currently ${data.shopInfo.status === 'LUNCH' ? 'on LUNCH BREAK' : 'CLOSED'}. Please wait until it is OPEN.`);
      return;
    }

    // 2. STOCK CHECK
    const outOfStockItems = [];
    data.stock.forEach(s => {
       if (selectedQtys[s.id] > 0 && s.available < selectedQtys[s.id]) {
          outOfStockItems.push(s.item);
       }
    });

    if (outOfStockItems.length > 0) {
      alert(`🚫 Out of Stock: The following items are no longer available in the requested quantity: ${outOfStockItems.join(', ')}`);
      return;
    }

    if (selectedQtys.rice === 0 && selectedQtys.wheat === 0 && selectedQtys.sugar === 0) {
      alert("Please select at least 1Kg of any item to book.");
      return;
    }
    setBookingStep(2); 
  };

  const handlePayment = async (method) => {
     // RESTORED STABLE FRONTEND BOOKING [REVERT]
      // GET REGISTERED IDENTITY [DYNAMIC]
      const session = JSON.parse(localStorage.getItem('pds_user_session') || '{}');
      const userName = session.name || "Demo User";
      const userCardId = session.cardId || "330011223344";

      const bookingData = {
         user: userName,
         cardId: userCardId,
         items: `${selectedQtys.rice}Kg Rice, ${selectedQtys.wheat}Kg Wheat, ${selectedQtys.sugar}Kg Sugar`,
         receiptData: { ...selectedQtys },
         totalAmount: calculateGrandTotal(),
         time: new Date().toLocaleString(),
         status: 'pending'
      };

     const currentData = getSharedData();
     const updatedStock = currentData.stock.map(s => ({
        ...s,
        available: Math.max(0, s.available - (selectedQtys[s.id] || 0))
     }));

     const updatedData = {
        ...currentData,
        stock: updatedStock,
        bookings: [bookingData, ...currentData.bookings]
     };

     localStorage.setItem('pds_shared_db', JSON.stringify(updatedData));
     setData(getSharedData());
     setBookingStep(3);
     broadcastNotification(`📦 Success: Ration booked via ${method}! Transaction ID: TN-RC-${Date.now().toString().slice(-6)}`);
     window.dispatchEvent(new Event('storage'));
  };

  // AUTO-EXPIRY CHECK [Real-time Guard]
  useEffect(() => {
    const timer = setInterval(() => {
       const currentData = getSharedData();
       const activeB = currentData.bookings.find(b => b.cardId === "330011223344" && b.status === 'pending');
       if (activeB) {
          const now = new Date();
          const [hour, min] = data.shopInfo.closeTime.split(':');
          const closeTime = new Date();
          closeTime.setHours(parseInt(hour), parseInt(min), 0);

          if (now > closeTime) {
             handleCancelBooking(); // Expire if shop is closed
             broadcastNotification("⏰ System Message: Shop hours ended. Uncollected booking automatically cancelled.");
          }
       }
    }, 10000); // Check every 10 seconds
    return () => clearInterval(timer);
  }, [data.shopInfo.closeTime]);

  const handleCancelBooking = () => {
    const currentData = getSharedData();
    const activeBooking = currentData.bookings.find(b => b.cardId === "330011223344" && b.status !== 'Cancelled');
    if (!activeBooking) return;

    // Restore stock logic
    const updatedStock = currentData.stock.map(s => {
       const refundAmt = activeBooking.receiptData ? (parseInt(activeBooking.receiptData[s.id]) || 0) : 0;
       return { ...s, available: s.available + refundAmt };
    });

    const updatedBookings = currentData.bookings.map(b => (b === activeBooking) ? { ...b, status: 'Cancelled' } : b);
    const updatedData = { ...currentData, stock: updatedStock, bookings: updatedBookings };
    
    localStorage.setItem('pds_shared_db', JSON.stringify(updatedData));
    setData(getSharedData()); // Update local state for instant UI refresh
    setBookingStep(1);
    setSelectedQtys({ rice: 0, wheat: 0, sugar: 0 });
    const session = JSON.parse(localStorage.getItem('pds_user_session') || '{}');
    const userName = session.name || "Murugan P";
    broadcastNotification(`⚠️ User Action: Monthly booking cancelled by ${userName}. Stock restored.`);
    alert("Booking cancelled successfully and quota restored.");
    window.dispatchEvent(new Event('storage'));
  };

  const submitComplaint = async (subject, desc) => {
     try {
        await axios.post('http://localhost:3000/api/complaint', {
           userId: "64c1234567890abcdef12345",
           subject,
           description: desc
        });
        alert("Complaint logged in backend successfully.");
        loadDashboardData();
     } catch (err) {
        console.error("Complaint failed", err);
     }
  };

  // Official TN PDS Sidebar Structure
  const sidebarMenu = [
    {
      title: "Common Services",
      links: [
        { icon: "🏠", label: "Main Dashboard", tab: "overview" },
        { icon: "📦", label: "Monthly Booking Terminal", tab: "booking" },
        { icon: "👨‍👩‍👧", label: "Family Members List", tab: "family" },
        { icon: "⚠️", label: "Raise Grievance", tab: "complaint" }
      ]
    },
    {
      title: "Smart Card Application Services",
      links: [
        { icon: "📄", label: "Apply New Smart Card", tab: "serviceRequest", serviceId: "NEW_CARD" },
        { icon: "🔍", label: "Application Status", tab: "serviceRequest", serviceId: "STATUS" }
      ]
    },
    {
      title: "Smart Card Related Services",
      links: [
        { icon: "➕", label: "Add Member", tab: "serviceRequest", serviceId: "ADD_MEMBER" },
        { icon: "🏠", label: "Change Address", tab: "serviceRequest", serviceId: "CHANGE_ADDR" },
        { icon: "👨", label: "Family Head Change", tab: "serviceRequest", serviceId: "HEAD_CHANGE" },
        { icon: "🔧", label: "Correction of Details", tab: "serviceRequest", serviceId: "CORRECTION" },
        { icon: "❌", label: "Card Surrender", tab: "serviceRequest", serviceId: "SURRENDER" }
      ]
    }
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0a0a0c', color: 'white', fontFamily: "'Outfit', sans-serif" }}>
      
      {/* ---------------- SIDEBAR ---------------- */}
      <aside style={{ width: '340px', background: 'rgba(15, 23, 42, 0.95)', borderRight: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', backdropFilter: 'blur(30px)', position: 'sticky', top: 0, height: '100vh', overflowY: 'auto' }}>
        
        <div style={{ padding: '3rem 2rem', textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
           <img src="https://upload.wikimedia.org/wikipedia/commons/8/81/TamilNadu_Logo.svg" alt="TN Govt" style={{ height: '70px', marginBottom: '1.5rem', filter: 'drop-shadow(0 0 10px rgba(16, 185, 129, 0.3))' }} />
           <h2 style={{ fontSize: '1.4rem', fontWeight: '800', margin: 0, background: 'linear-gradient(to right, #10b981, #38bdf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>TN PDS PORTAL</h2>
           <p style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '2px', marginTop: '0.5rem' }}>Public Distribution System</p>
        </div>

        <div style={{ padding: '2rem 1rem' }}>
          {sidebarMenu.map((group, idx) => (
            <div key={idx} style={{ marginBottom: '2.5rem' }}>
               <h4 style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', marginBottom: '1rem', paddingLeft: '1rem' }}>{group.title}</h4>
               <nav style={{ display: 'grid', gap: '0.5rem' }}>
                  {group.links.map((link, lIdx) => (
                    <button 
                      key={lIdx} 
                      className={`btn btn-block`} 
                      style={{ 
                        background: activeTab === link.tab ? 'rgba(16, 185, 129, 0.1)' : 'transparent',
                        color: activeTab === link.tab ? '#10b981' : 'rgba(255,255,255,0.7)',
                        border: activeTab === link.tab ? '1px solid rgba(16, 185, 129, 0.2)' : '1px solid transparent',
                        textAlign: 'left',
                        padding: '0.8rem 1rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px'
                      }}
                      onClick={() => {
                        if (link.tab) setActiveTab(link.tab);
                        if (link.serviceId) setCurrentService({ id: link.serviceId, label: link.label });
                      }}
                    >
                      <span style={{ fontSize: '1.1rem' }}>{link.icon}</span> {link.label}
                    </button>
                  ))}
               </nav>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 'auto', padding: '2rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
           <button className="btn btn-block" style={{ background: '#ef4444', color: 'white', fontWeight: 'bold' }} onClick={() => window.location.href='/login'}>Logout Session</button>
        </div>
      </aside>

      {/* ---------------- MAIN DASHBOARD ---------------- */}
      <main style={{ flex: 1, padding: '4rem', overflowX: 'hidden' }}>
        
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4rem' }}>
           <div>
              <h1 style={{ margin: 0, fontSize: '2.8rem', fontWeight: '800' }}>Welcome, <span style={{ color: '#38bdf8' }}>{localStorage.getItem('pds_user_session') ? JSON.parse(localStorage.getItem('pds_user_session')).name : 'Murugan P'}</span></h1>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '1.1rem' }}>Smart Card Number: <span style={{ color: '#38bdf8' }}>{localStorage.getItem('pds_user_session') ? JSON.parse(localStorage.getItem('pds_user_session')).cardId : '3300 1122 3344'}</span> | Member of Shop #TN-042</p>
           </div>
           <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
              <NotificationBell />
           </div>
        </header>

        {activeTab === 'overview' && (
          <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '2rem' }}>
            
            {/* SHOP STATUS CARD */}
            <div className="glass-panel" style={{ gridColumn: 'span 8', padding: '3rem', background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(15, 23, 42, 0.4) 100%)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                     <div style={{ width: '12px', height: '12px', background: '#10b981', borderRadius: '50%', boxShadow: '0 0 15px #10b981' }}></div>
                     <h3 style={{ margin: 0, fontSize: '1.5rem' }}>FAIR PRICE SHOP STATUS</h3>
                  </div>
                  <span style={{ background: '#10b981', padding: '6px 15px', borderRadius: '30px', fontWeight: '900', fontSize: '0.8rem' }}>{data.shopInfo.status}</span>
               </div>
               
               <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '2rem' }}>
                  <div><small style={{ color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontSize: '0.7rem' }}>Today's Date</small><div style={{ fontSize: '1.2rem', fontWeight: 'bold', marginTop: '5px', color: '#38bdf8' }}>{new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</div></div>
                  <div><small style={{ color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontSize: '0.7rem' }}>Opening Time</small><div style={{ fontSize: '1.2rem', fontWeight: 'bold', marginTop: '5px' }}>{data.shopInfo.openTime}</div></div>
                  <div><small style={{ color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontSize: '0.7rem' }}>Closing Time</small><div style={{ fontSize: '1.2rem', fontWeight: 'bold', marginTop: '5px' }}>{data.shopInfo.closeTime}</div></div>
                  <div><small style={{ color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontSize: '0.7rem' }}>Upload Date</small><div style={{ fontSize: '1.2rem', fontWeight: 'bold', marginTop: '5px', color: '#f97316' }}>{data.shopInfo.uploadDate ? new Date(data.shopInfo.uploadDate).toLocaleDateString('en-GB') : 'N/A'}</div></div>
                  <div><small style={{ color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontSize: '0.7rem' }}>Shop Location</small><div style={{ fontSize: '1.1rem', fontWeight: 'bold', marginTop: '5px' }}>Anna Nagar East, Chennai</div></div>
               </div>
            </div>

            {/* QUICK ACTIONS */}
            <div className="glass-panel" style={{ gridColumn: 'span 4', padding: '3rem' }}>
               <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem' }}>QUICK ACTIONS</h3>
               <button className="btn btn-primary btn-block" style={{ marginBottom: '1.2rem', padding: '1.2rem' }} onClick={() => setActiveTab('booking')}>⚡ Book Monthly Ration</button>
               <button className="btn btn-block" style={{ background: 'rgba(255,255,255,0.05)', padding: '1.2rem' }} onClick={() => setActiveTab('complaint')}>💬 Raise a Concern</button>
            </div>

            {/* STOCK GRID */}
            <div style={{ gridColumn: 'span 12', marginTop: '1rem' }}>
               <h3 style={{ marginBottom: '2rem', fontSize: '1.5rem' }}>Live Stock Inventory</h3>
               <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
                  {data.stock.map((s, idx) => (
                    <div key={idx} className="glass-panel" style={{ padding: '2.5rem', border: '1px solid rgba(255,255,255,0.05)', position: 'relative', overflow: 'hidden' }}>
                       <div style={{ position: 'absolute', top: 0, right: 0, padding: '10px 20px', background: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8', fontSize: '0.7rem', fontWeight: 'bold' }}>{s.price}</div>
                       <h4 style={{ color: 'rgba(255,255,255,0.5)', margin: '0 0 1rem 0', textTransform: 'uppercase', fontSize: '0.8rem' }}>{s.item}</h4>
                       <div style={{ fontSize: '3rem', fontWeight: '900' }}>{s.available} <span style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.3)' }}>Kg</span></div>
                       <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px dashed rgba(255,255,255,0.1)', color: '#10b981', fontWeight: 'bold', fontSize: '0.9rem' }}>
                          Available Total Allotment: {getMaxQuota(s.id)} Kg
                       </div>
                    </div>
                  ))}
               </div>
            </div>
          </div>
        )}

        {activeTab === 'booking' && (
           <div className="animate-fade-in glass-panel" style={{ padding: '4rem', maxWidth: '1000px' }}>
              <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Monthly Ration Terminal [Step 22]</h2>
              {data.shopInfo.status !== 'OPEN' && (
                 <div className="glass-panel" style={{ padding: '2rem', borderLeft: '5px solid #ef4444', background: 'rgba(239, 68, 68, 0.1)', marginBottom: '2rem' }}>
                    <h3 style={{ margin: 0, color: '#ef4444' }}>🔴 SHOP IS CURRENTLY {data.shopInfo.status}</h3>
                    <p style={{ margin: '10px 0 0 0' }}>The booking terminal is locked. Please come back when the shop status is <strong>OPEN</strong>.</p>
                 </div>
              )}
              <p style={{ color: 'rgba(255,255,255,0.5)', marginBottom: '3rem' }}>Configure your monthly collection based on family size ({familyMembers.length} members).</p>

              {hasBooked ? (
                 <div style={{ background: 'white', color: '#1e293b', padding: '4rem', borderRadius: '30px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)', position: 'relative', overflow: 'hidden' }}>
                    {/* OFFICIAL WATERMARK */}
                    <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%) rotate(-30deg)', fontSize: '8rem', fontWeight: '900', color: 'rgba(0,0,0,0.03)', pointerEvents: 'none', whiteSpace: 'nowrap', textTransform: 'uppercase' }}>
                       TN-PDS OFFICIAL
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4rem', borderBottom: '3px solid #1e293b', paddingBottom: '2rem' }}>
                       <div>
                          <h2 style={{ margin: 0, fontSize: '1.8rem', color: '#1e293b', fontWeight: '900' }}>E-RECEIPT: RATION BOOKING</h2>
                          <p style={{ color: '#64748b', margin: '0.5rem 0' }}>Civil Supplies & Consumer Protection Dept, Tamil Nadu</p>
                       </div>
                       <div style={{ textAlign: 'right' }}>
                          <div style={{ fontWeight: '900', color: '#1e293b' }}>TN-PDS PORTAL</div>
                          <div style={{ fontSize: '0.8rem', color: '#64748b' }}>TRANSACTION ID: RC-{activeBooking?.id || Date.now().toString().slice(-8)}</div>
                       </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '2rem', marginBottom: '3rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '2rem' }}>
                       <div>
                          <h5 style={{ color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '0.8rem' }}>BILL TO</h5>
                          <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>Murugan P</div>
                          <div style={{ color: '#64748b', fontSize: '0.9rem' }}>Smart Card: 3300-1122-3344<br/>Chennai, TN 600102</div>
                       </div>
                       <div>
                          <h5 style={{ color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '0.8rem' }}>SHOP ID</h5>
                          <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>TN-042 (Zone 5)</div>
                          <div style={{ color: '#64748b', fontSize: '0.9rem' }}>Provision Store #42A<br/>Authorized PDS Outlet</div>
                       </div>
                       <div style={{ textAlign: 'right' }}>
                          <div style={{ marginBottom: '0.5rem' }}><strong>RECEIPT #</strong> US-0{Math.floor(Math.random()*900 + 100)}</div>
                          <div style={{ marginBottom: '0.5rem' }}><strong>DATE</strong> {new Date().toLocaleDateString()}</div>
                          <div><strong>STATUS</strong> <span style={{ color: activeBooking?.status === 'Approved' || activeBooking?.status === 'Received' ? '#10b981' : (activeBooking?.status === 'Cancelled' ? '#ef4444' : '#f97316') }}>{(activeBooking?.status || 'PENDING').toUpperCase()}</span></div>
                       </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', padding: '1.5rem 0', borderBottom: '1px solid #f1f5f9', borderTop: '1px solid #f1f5f9', marginBottom: '2.5rem' }}>
                       <div>
                          <div style={{ color: '#64748b', fontSize: '0.7rem', textTransform: 'uppercase', marginBottom: '8px' }}>RICE TOTAL</div>
                          <div style={{ color: '#10b981', fontSize: '2.2rem', fontWeight: '900' }}>{getQty('rice')}.00 <span style={{ fontSize: '0.9rem' }}>KG</span></div>
                       </div>
                       <div>
                          <div style={{ color: '#64748b', fontSize: '0.7rem', textTransform: 'uppercase', marginBottom: '8px' }}>WHEAT TOTAL</div>
                          <div style={{ color: '#10b981', fontSize: '2.2rem', fontWeight: '900' }}>{getQty('wheat')}.00 <span style={{ fontSize: '0.9rem' }}>KG</span></div>
                       </div>
                       <div>
                          <div style={{ color: '#64748b', fontSize: '0.7rem', textTransform: 'uppercase', marginBottom: '8px' }}>SUGAR TOTAL</div>
                          <div style={{ color: '#10b981', fontSize: '2.2rem', fontWeight: '900' }}>{getQty('sugar')}.00 <span style={{ fontSize: '0.9rem' }}>KG</span></div>
                       </div>
                    </div>

                    <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', marginBottom: '3rem' }}>
                       <thead>
                          <tr style={{ color: '#64748b', fontSize: '0.8rem', borderBottom: '2px solid #f1f5f9' }}>
                             <th style={{ padding: '1rem 0' }}>QTY (KG)</th>
                             <th style={{ padding: '1rem 0' }}>DESCRIPTION</th>
                             <th style={{ padding: '1rem 0', textAlign: 'right' }}>UNIT PRICE</th>
                             <th style={{ padding: '1rem 0', textAlign: 'right' }}>AMOUNT</th>
                          </tr>
                       </thead>
                       <tbody style={{ fontWeight: 'bold' }}>
                          <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                             <td style={{ padding: '1.2rem 0' }}>{getQty('rice')}</td>
                             <td style={{ padding: '1.2rem 0' }}>Fine Quality Rice (PDS)</td>
                             <td style={{ padding: '1.2rem 0', textAlign: 'right' }}>₹{getItemPrice('rice')}.00</td>
                             <td style={{ padding: '1.2rem 0', textAlign: 'right' }}>₹{(getQty('rice') * getItemPrice('rice')).toFixed(2)}</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                             <td style={{ padding: '1.2rem 0' }}>{getQty('wheat')}</td>
                             <td style={{ padding: '1.2rem 0' }}>Fortified Wheat</td>
                             <td style={{ padding: '1.2rem 0', textAlign: 'right' }}>₹{getItemPrice('wheat')}.00</td>
                             <td style={{ padding: '1.2rem 0', textAlign: 'right' }}>₹{(getQty('wheat') * getItemPrice('wheat')).toFixed(2)}</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid #f8fafc' }}>
                             <td style={{ padding: '1.2rem 0' }}>{getQty('sugar')}</td>
                             <td style={{ padding: '1.2rem 0' }}>Sugarcane Refined Sugar</td>
                             <td style={{ padding: '1.2rem 0', textAlign: 'right' }}>₹{getItemPrice('sugar')}.00</td>
                             <td style={{ padding: '1.2rem 0', textAlign: 'right' }}>₹{(getQty('sugar') * getItemPrice('sugar')).toFixed(2)}</td>
                          </tr>
                       </tbody>
                    </table>

                    <div style={{ textAlign: 'right', fontWeight: 'bold', fontSize: '1.4rem', borderTop: '2px solid #1e293b', paddingTop: '1.5rem' }}>
                       <span style={{ color: '#64748b', marginRight: '2rem' }}>GRAND TOTAL PAYABLE</span>
                       <span style={{ color: '#1e293b' }}>₹{calculateGrandTotal()}</span>
                    </div>

                    <div style={{ marginTop: '4rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                       <button className="btn" style={{ background: '#1e293b', color: 'white', padding: '1.2rem 3rem', borderRadius: '15px', fontWeight: 'bold' }} onClick={() => window.print()}>🖨️ Print / Download PDF</button>
                       <button className="btn" style={{ background: 'transparent', color: '#ef4444', border: '2px solid #ef4444', padding: '1.2rem 2rem', borderRadius: '15px' }} onClick={handleCancelBooking}>Cancel Booking</button>
                    </div>
                </div>
              ) : (
                <>
                  {bookingStep === 1 && (
                    <div style={{ display: 'grid', gap: '1.5rem' }}>
                       {data.stock.map((item, i) => (
                         <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '2.5rem', background: 'rgba(255,255,255,0.03)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)' }}>
                            <div>
                               <h4 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '800' }}>{item.item}</h4>
                               <div style={{ color: 'rgba(255,255,255,0.4)', marginTop: '0.5rem' }}>Price: <span style={{ color: '#10b981' }}>{item.price}</span></div>
                            </div>
                            
                            <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                               <div style={{ textAlign: 'right' }}>
                                  <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', marginBottom: '5px' }}>Your Fixed Quota</div>
                                  <div style={{ background: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8', padding: '8px 15px', borderRadius: '10px', fontSize: '1.1rem', fontWeight: 'bold', border: '1px solid rgba(56, 189, 248, 0.2)' }}>
                                     {getMaxQuota(item.id)} Kg
                                  </div>
                               </div>

                              <div style={{ textAlign: 'center' }}>
                                 <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', marginBottom: '5px' }}>Enter Manual Kg</div>
                                 <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                    <input 
                                       type="number" 
                                       className="form-control" 
                                       style={{ width: '120px', height: '60px', fontSize: '1.8rem', background: 'rgba(0,0,0,0.5)', textAlign: 'center', borderRadius: '15px', border: '1px solid rgba(255,255,255,0.1)' }}
                                       min="0"
                                       max={Math.min(item.available, getMaxQuota(item.id))}
                                       value={selectedQtys[item.id]}
                                       onChange={(e) => setSelectedQtys({ ...selectedQtys, [item.id]: parseInt(e.target.value) || 0 })}
                                    />
                                    <div style={{ textAlign: 'left' }}>
                                       <span style={{ fontWeight: '900', fontSize: '1rem', color: 'rgba(255,255,255,0.5)', display: 'block' }}>KG</span>
                                       <div style={{ color: '#facc15', fontSize: '0.8rem', fontWeight: 'bold' }}>
                                          Total: ₹{(item.price === 'Free' ? 0 : parseInt(item.price.replace(/\D/g,'')) * selectedQtys[item.id]).toFixed(2)}
                                       </div>
                                    </div>
                                 </div>
                              </div>
                            </div>
                         </div>
                       ))}
                       <button className="btn btn-primary btn-block" style={{ marginTop: '2rem', height: '80px', fontSize: '1.5rem', fontWeight: '900', letterSpacing: '1px', boxShadow: '0 10px 40px rgba(16, 185, 129, 0.3)' }} onClick={handleBookingConfirm}>
                          CONFIRM BOOKING
                       </button>
                    </div>
                  )}
                  {bookingStep === 2 && (
                    <div style={{ textAlign: 'center', padding: '2rem' }}>
                       <h3 style={{ fontSize: '1.8rem', marginBottom: '2rem' }}>Digital Payment Authorization</h3>
                       <div style={{ background: 'rgba(255,255,255,0.03)', padding: '2.5rem', borderRadius: '20px', textAlign: 'left', marginBottom: '3rem' }}>
                          <p>Summary: <strong>{selectedQtys.rice}Kg Rice, {selectedQtys.wheat}Kg Wheat, {selectedQtys.sugar}Kg Sugar</strong></p>
                          <small style={{ color: 'rgba(255,255,255,0.3)' }}>* Authorization will deduct stock and lock your card for the remaining month.</small>
                       </div>
                       <button className="btn btn-primary btn-block" style={{ height: '75px', fontSize: '1.4rem' }} onClick={() => handlePayment('GPay')}>Authorize via GPay / UPI (Step 11)</button>
                    </div>
                  )}
                </>
              )}
           </div>
        )}

        {activeTab === 'serviceRequest' && currentService && (
           <div className="animate-fade-in glass-panel" style={{ padding: '4rem', maxWidth: '800px' }}>
              <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>{currentService.label}</h2>
              <p style={{ color: 'rgba(255,255,255,0.4)', marginBottom: '3rem' }}>Official Smart Card Service Portal | Request ID: TN-REQ-{Math.floor(Math.random()*9000+1000)}</p>

              <div className="form-group" style={{ marginBottom: '2rem' }}>
                 <label>Primary Beneficiary Name</label>
                 <input type="text" className="form-control" defaultValue="Murugan P" disabled style={{ background: 'rgba(255,255,255,0.02)', color: 'rgba(255,255,255,0.3)' }} />
              </div>

              {currentService.id === 'CHANGE_ADDR' && (
                 <div className="form-group" style={{ marginBottom: '2rem' }}>
                    <label>New Residential Address</label>
                    <textarea className="form-control" rows="4" placeholder="Enter complete new address with pincode..." style={{ background: 'rgba(0,0,0,0.3)', color: 'white' }}></textarea>
                 </div>
              )}

              {currentService.id === 'ADD_MEMBER' && (
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                    <div className="form-group">
                       <label>New Member Name</label>
                       <input type="text" className="form-control" style={{ background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                    </div>
                    <div className="form-group">
                       <label>Relationship</label>
                       <select className="form-control" style={{ background: 'rgba(0,0,0,0.3)', color: 'white' }}>
                          <option>Son</option>
                          <option>Daughter</option>
                          <option>Spouse</option>
                          <option>Parent</option>
                       </select>
                    </div>
                 </div>
              )}

              {(currentService.id === 'CORRECTION' || currentService.id === 'STATUS') && (
                 <div className="form-group" style={{ marginBottom: '2rem' }}>
                    <label>Reference Number / Details</label>
                    <input type="text" className="form-control" placeholder="Enter details to modify..." style={{ background: 'rgba(0,0,0,0.3)', color: 'white' }} />
                 </div>
              )}

              <div className="form-group" style={{ marginBottom: '3rem' }}>
                 <label>Upload Supporting Document (Proof)</label>
                 <div style={{ border: '2px dashed rgba(255,255,255,0.1)', padding: '2rem', textAlign: 'center', borderRadius: '15px' }}>
                    <span style={{ color: 'rgba(255,255,255,0.3)' }}>Drag & Drop PDF or Image | Size limit 2MB</span>
                 </div>
              </div>

              <button className="btn btn-primary btn-block" style={{ height: '70px', fontSize: '1.2rem', fontWeight: 'bold' }} onClick={() => alert(`${currentService.label} request submitted successfully!`)}>Submit Service Request</button>
           </div>
        )}

        {activeTab === 'family' && (
           <div className="animate-fade-in glass-panel" style={{ padding: '4rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
                 <h2 style={{ fontSize: '2rem', margin: 0 }}>Family Member Roster ({familyMembers.length}) [Step 7]</h2>
                 <button className="btn btn-primary" onClick={addMember}>+ Add Family Member</button>
              </div>
              <div style={{ display: 'grid', gap: '1.5rem' }}>
                 {familyMembers.map((m, idx) => (
                    <div key={idx} style={{ padding: '2.5rem', background: 'rgba(255,255,255,0.03)', borderRadius: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                       <div>
                          <h4 style={{ margin: 0, fontSize: '1.4rem' }}>{m.name}</h4>
                          <span style={{ color: 'rgba(255,255,255,0.4)' }}>{m.rel} | {calculateAge(m.birthYear)} Years</span>
                       </div>
                       <button className="btn" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }} onClick={() => removeMember(idx)}>Remove</button>
                    </div>
                 ))}
              </div>
           </div>
        )}

        {activeTab === 'complaint' && (
           <div className="animate-fade-in glass-panel" style={{ padding: '4rem' }}>
              <h2 style={{ marginBottom: '2rem' }}>Civil Grievance Redressal [Step 16]</h2>
              <p style={{ color: 'rgba(255,255,255,0.4)', marginBottom: '2rem' }}>Please describe your issue regarding stock quality, shop timing, or staff behavior.</p>
              
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '2.5rem', borderRadius: '20px', marginBottom: '3rem' }}>
                 <textarea id="complaintText" className="form-control" rows="6" placeholder="Type your complaint in detail..." style={{ background: 'rgba(0,0,0,0.3)', marginBottom: '1.5rem', color: 'white' }}></textarea>
                 <button className="btn btn-primary btn-block" style={{ height: '65px' }} onClick={() => {
                    const txt = document.getElementById('complaintText').value;
                    if(!txt) return;
                    const currentData = getSharedData();
                    const newComplaint = {
                       id: Date.now(),
                       user: "Murugan P",
                       text: txt,
                       date: new Date().toLocaleDateString(),
                       status: "Pending"
                    };
                    updateSharedData({ ...currentData, complaints: [newComplaint, ...(currentData.complaints || [])] });
                    setData(getSharedData());
                    document.getElementById('complaintText').value = "";
                    broadcastNotification("⚠️ New Complaint filed by Murugan P");
                    alert("Your grievance has been registered with the PDS Department.");
                 }}>Submit Complaint</button>
              </div>

              <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem' }}>PAST GRIEVANCES</h3>
              <div style={{ display: 'grid', gap: '1rem' }}>
                 {(data.complaints || []).map((c, i) => (
                    <div key={i} style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                       <div>
                          <div style={{ fontSize: '0.9rem', color: 'white' }}>{c.text}</div>
                          <small style={{ color: 'rgba(255,255,255,0.3)' }}>Filed on: {c.date}</small>
                       </div>
                       <div style={{ background: c.status === 'Resolved' ? '#10b981' : '#f97316', padding: '4px 10px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold' }}>{c.status}</div>
                    </div>
                 ))}
                 {(!data.complaints || data.complaints.length === 0) && (
                    <div style={{ color: 'rgba(255,255,255,0.2)', textAlign: 'center', padding: '2rem' }}>No past grievances found.</div>
                 )}
              </div>
           </div>
        )}

      </main>
    </div>
  );
}
