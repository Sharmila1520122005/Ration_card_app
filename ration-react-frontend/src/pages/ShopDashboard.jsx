import React, { useState, useEffect } from 'react';
import axios from 'axios';
import NotificationBell from '../components/NotificationBell';
import { getSharedData, fetchPDSDashboard, syncShopInfo, broadcastNotification } from '../services/pdsData';

export default function ShopDashboard() {
  const [activeTab, setActiveTab] = useState('inventory');
  const [data, setData] = useState(getSharedData());
  const [selectedQtys, setSelectedQtys] = useState({ rice: 0, wheat: 0, sugar: 0 });
  const [manualClient, setManualClient] = useState({ name: '', cardId: '' });

  const loadDashboardData = async () => {
    const dashboard = await fetchPDSDashboard();
    setData(dashboard);
  };

  useEffect(() => {
    // RESTORED STABLE MOCK LOGIC [REVERT]
    const handleStorage = () => {
       const shared = getSharedData();
       setData(shared);
    };
    handleStorage();
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const handleStockChange = (id, newAmount) => {
    const currentData = getSharedData();
    const updatedStock = currentData.stock.map(s => s.id === id ? { ...s, available: parseInt(newAmount) || 0 } : s);
    const updatedData = { ...currentData, stock: updatedStock };
    localStorage.setItem('pds_shared_db', JSON.stringify(updatedData));
    broadcastNotification(`📢 Shop Stock Updated: ${id} now has ${newAmount} Units Available`);
    window.dispatchEvent(new Event('storage'));
  };

  const handleTimeChange = (key, value) => {
    const currentData = getSharedData();
    const updatedInfo = { ...currentData.shopInfo, [key]: value };
    const updatedData = { ...currentData, shopInfo: updatedInfo };
    localStorage.setItem('pds_shared_db', JSON.stringify(updatedData));
    broadcastNotification(`📢 Shop ${key} updated to: ${value}`);
    window.dispatchEvent(new Event('storage'));
  };

  const broadcastChanges = () => {
    broadcastNotification(`📢 Shop Updates: Stock levels and timings have been refreshed.`);
    alert("Updates broadcasted to all citizens!");
  };

  const getItemPrice = (id) => {
    const item = data.stock.find(s => s.id === id);
    if (!item || item.price === 'Free') return 0;
    return parseInt(item.price.replace(/\D/g,'')) || 0;
  };

  const calculateTotal = () => {
    let total = 0;
    data.stock.forEach(item => {
      total += (selectedQtys[item.id] || 0) * getItemPrice(item.id);
    });
    return total.toFixed(2);
  };

  const handleManualBooking = () => {
    if(!manualClient.name || !manualClient.cardId) {
      alert("Please enter Citizen Name and Card ID.");
      return;
    }
    const currentData = getSharedData();
    const updatedStock = currentData.stock.map(s => ({
      ...s,
      available: Math.max(0, s.available - (selectedQtys[s.id] || 0))
    }));
    
    const bookingData = {
      user: manualClient.name,
      cardId: manualClient.cardId,
      items: `${selectedQtys.rice}Kg Rice, ${selectedQtys.wheat}Kg Wheat, ${selectedQtys.sugar}Kg Sugar`,
      totalAmount: calculateTotal(),
      time: new Date().toLocaleString(),
      status: 'collected'
    };

    const updatedData = {
      ...currentData,
      stock: updatedStock,
      bookings: [bookingData, ...currentData.bookings]
    };

    localStorage.setItem('pds_shared_db', JSON.stringify(updatedData));
    setSelectedQtys({ rice: 0, wheat: 0, sugar: 0 });
    setManualClient({ name: '', cardId: '' });
    broadcastNotification(`📝 Manual Log: Ration distribution completed for ${manualClient.name} (Offline).`);
    window.dispatchEvent(new Event('storage'));
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-dark)' }}>
      {/* SIDEBAR */}
      <div style={{ width: '320px', background: 'var(--glass-bg)', borderRight: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh' }}>
        <div style={{ padding: '2rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', textAlign: 'center' }}>
          <h2 style={{ margin: 0, color: '#f97316', fontSize: '1.4rem' }}>Shopkeeper Portal</h2>
          <small style={{ color: 'var(--text-muted)' }}>Shop #TN-042-S</small>
        </div>
        <div style={{ padding: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <button className={`btn btn-block`} style={{ background: activeTab === 'inventory' ? '#f97316' : 'transparent', color: activeTab === 'inventory' ? 'white' : 'var(--text-main)', textAlign: 'left', marginBottom: '0.5rem' }} onClick={() => setActiveTab('inventory')}>📈 Manage Stock & Timings</button>
          <button className={`btn btn-block`} style={{ background: activeTab === 'bookings' ? '#f97316' : 'transparent', color: activeTab === 'bookings' ? 'white' : 'var(--text-main)', textAlign: 'left', marginBottom: '0.5rem' }} onClick={() => setActiveTab('bookings')}>📋 User Bookings</button>
          <button className={`btn btn-block`} style={{ background: activeTab === 'manual' ? '#f97316' : 'transparent', color: activeTab === 'manual' ? 'white' : 'var(--text-main)', textAlign: 'left' }} onClick={() => setActiveTab('manual')}>✍️ Manual Offline Booking</button>
        </div>
        <div style={{ padding: '1rem', marginTop: 'auto' }}>
            <button className="btn btn-block" style={{ background: '#ef4444', color: 'white' }} onClick={() => window.location.href='/login'}>Sign Out</button>
        </div>
      </div>

      {/* MAIN VIEW */}
      <div style={{ flex: 1, padding: '3rem', overflowY: 'auto' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '2rem' }}>Shop Operations Desk</h1>
            <p style={{ color: 'var(--text-muted)' }}>Updates you make here go live to citizens instantly.</p>
          </div>
          <NotificationBell />
        </header>

        {activeTab === 'inventory' && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div className="glass-panel" style={{ padding: '2rem', borderLeft: '4px solid #f97316' }}>
               <h3 style={{ marginBottom: '1.5rem', color: '#f97316' }}>Shop Timings & Status</h3>
               <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                 <div className="form-group">
                   <label>Status</label>
                   <select className="form-control" value={data.shopInfo.status} onChange={e => handleTimeChange('status', e.target.value)}>
                     <option value="OPEN">OPEN ✅</option>
                     <option value="LUNCH">LUNCH BREAK ⏳</option>
                     <option value="CLOSED">CLOSED ❌</option>
                   </select>
                 </div>
                 <div className="form-group">
                   <label>Opening Time (24h Format)</label>
                   <input type="text" className="form-control" value={data.shopInfo.openTime} onChange={e => handleTimeChange('openTime', e.target.value)} placeholder="09:00" />
                 </div>
                 <div className="form-group">
                   <label>Closing Time (24h Format)</label>
                   <input type="text" className="form-control" value={data.shopInfo.closeTime} onChange={e => handleTimeChange('closeTime', e.target.value)} placeholder="18:00" />
                 </div>
                 <div className="form-group">
                   <label>Ration Upload Date</label>
                   <input 
                     type="date" 
                     className="form-control" 
                     value={data.shopInfo.uploadDate || ''} 
                     onChange={e => {
                       handleTimeChange('uploadDate', e.target.value);
                       broadcastNotification(`📅 New Ration Upload Date: ${e.target.value}. Please check your quota.`);
                     }} 
                   />
                 </div>
               </div>
            </div>

            <div className="glass-panel" style={{ padding: '2rem' }}>
               <h3 style={{ marginBottom: '1.5rem', color: '#38bdf8' }}>Live Stock Management</h3>
               <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
                 <thead>
                   <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-muted)' }}>
                     <th>Commodity</th>
                     <th>Live Available</th>
                     <th>Status</th>
                   </tr>
                 </thead>
                 <tbody>
                   {data.stock.map((s) => (
                     <tr key={s.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                       <td style={{ padding: '1.2rem 0' }}>{s.item}</td>
                       <td>
                         <input type="number" className="form-control" style={{ width: '150px' }} value={s.available} onChange={(e) => handleStockChange(s.id, e.target.value)} />
                       </td>
                       <td>
                          {s.available === 0 ? <span style={{ color: '#ef4444', fontWeight: 'bold' }}>SOLD OUT ❌</span> : <span style={{ color: '#10b981' }}>IN STOCK ✅</span>}
                       </td>
                     </tr>
                   ))}
                 </tbody>
               </table>
            </div>

            <button className="btn" style={{ background: '#10b981', color: 'white', padding: '1rem 2rem', fontSize: '1.1rem', alignSelf: 'flex-start' }} onClick={broadcastChanges}>Broadcast Updates</button>
          </div>
        )}

        {activeTab === 'bookings' && (
          <div className="animate-fade-in glass-panel" style={{ padding: '3rem' }}>
            <h2 style={{ marginBottom: '2rem' }}>📦 Active Community Bookings [Step 13]</h2>
            {data.bookings.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem' }}>No active bookings for this shop currently.</div>
            ) : (
              <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ color: 'var(--text-muted)', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    <th style={{ padding: '1rem' }}>User / Card ID</th>
                    <th style={{ padding: '1rem' }}>Items Booked</th>
                    <th style={{ padding: '1rem' }}>Bill Amount</th>
                    <th style={{ padding: '1rem' }}>Time Placed</th>
                    <th style={{ padding: '1rem' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.bookings.map((b, i) => (
                    <tr key={b._id || i} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '1.2rem' }}>
                        <div><strong>{b.userId?.familyHeadName || (typeof b.user === 'string' ? b.user : "Murugan P")}</strong></div>
                        <small style={{ color: 'var(--text-muted)' }}>ID: {b.userId?.cardId || b.cardId || "3300XXXX"}</small>
                      </td>
                      <td style={{ padding: '1.2rem' }}>
                        {typeof b.items === 'string' ? b.items : b.items?.map(item => `${item.item?.itemNameEn}: ${item.quantity}Kg`).join(', ')}
                      </td>
                      <td style={{ padding: '1.2rem', color: '#10b981', fontWeight: 'bold' }}>₹{b.totalAmount || "0.00"}</td>
                      <td style={{ padding: '1.2rem' }}>{b.createdAt ? new Date(b.createdAt).toLocaleString() : b.time}</td>
                      <td style={{ padding: '1.2rem', display: 'flex', gap: '0.5rem' }}>
                         {b.status === 'pending' || !b.status ? (
                           <>
                             <button className="btn btn-sm" style={{ background: '#10b981', color: 'white' }} onClick={() => {
                                const currentData = getSharedData();
                                const updatedBookings = currentData.bookings.map((item, idx) => (idx === i || item._id === b._id) ? { ...item, status: 'Received' } : item);
                                const updatedData = { ...currentData, bookings: updatedBookings };
                                localStorage.setItem('pds_shared_db', JSON.stringify(updatedData));
                                broadcastNotification(`🎉 Ration Received: Your items for ${b.items} have been handed over by Shop #TN-042. Booking Terminal Unlocked!`);
                                alert(`Transaction complete: Ration Received by ${b.user || "Citizen"}`);
                                window.dispatchEvent(new Event('storage'));
                             }}>Deliver & Approve</button>
                             <button className="btn btn-sm" style={{ background: '#ef4444', color: 'white' }} onClick={() => {
                                const currentData = getSharedData();
                                // Restore stock logic
                                const itemMapping = { rice: 0, wheat: 0, sugar: 0 };
                                const updatedStock = currentData.stock.map(s => {
                                   const refundAmt = b.receiptData ? (parseInt(b.receiptData[s.id]) || 0) : 0;
                                   return { ...s, available: s.available + refundAmt };
                                });
                                const updatedBookings = currentData.bookings.map((item, idx) => (idx === i || item._id === b._id) ? { ...item, status: 'Cancelled' } : item);
                                const updatedData = { ...currentData, stock: updatedStock, bookings: updatedBookings };
                                localStorage.setItem('pds_shared_db', JSON.stringify(updatedData));
                                broadcastNotification(`❌ Cancelled: Your booking was rejected by shopkeeper. Stock restored.`);
                                alert(`Booking cancelled and stock restored.`);
                                window.dispatchEvent(new Event('storage'));
                             }}>Reject</button>
                           </>
                         ) : (
                           <span style={{ color: b.status === 'Approved' ? '#10b981' : '#ef4444', fontWeight: 'bold' }}>{b.status}</span>
                         )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
        {activeTab === 'manual' && (
          <div className="animate-fade-in glass-panel" style={{ padding: '3rem' }}>
             <h2 style={{ marginBottom: '1rem' }}>✍️ Manual Offline Booking Terminal</h2>
             <p style={{ color: 'var(--text-muted)', marginBottom: '2.5rem' }}>Use this to log ration distribution for citizens without the mobile app.</p>

             <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '3rem' }}>
                <div className="form-group">
                   <label>Citizen Full Name (Search or Type)</label>
                   <input type="text" className="form-control" placeholder="e.g. Rahul Sharma" value={manualClient.name} onChange={e => setManualClient({...manualClient, name: e.target.value})} />
                </div>
                <div className="form-group">
                   <label>Smart Card ID (12 Digits)</label>
                   <input type="text" className="form-control" placeholder="3300 XXXX XXXX" value={manualClient.cardId} onChange={e => setManualClient({...manualClient, cardId: e.target.value})} />
                </div>
             </div>

             <div style={{ display: 'grid', gap: '1.5rem', marginBottom: '3rem' }}>
                {data.stock.map((item, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem', background: 'rgba(255,255,255,0.03)', borderRadius: '15px' }}>
                     <div>
                        <h4 style={{ margin: 0 }}>{item.item}</h4>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Price: {item.price} | Stock: {item.available}Kg</div>
                     </div>
                     <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <input 
                           type="number" 
                           className="form-control" 
                           style={{ width: '100px', textAlign: 'center' }} 
                           value={selectedQtys[item.id]} 
                           max={item.available} 
                           min="0" 
                           onChange={e => setSelectedQtys({...selectedQtys, [item.id]: parseInt(e.target.value) || 0})} 
                        />
                        <span style={{ fontWeight: 'bold' }}>Kg</span>
                     </div>
                  </div>
                ))}
             </div>

             <div style={{ padding: '2rem', background: 'rgba(56, 189, 248, 0.05)', borderRadius: '15px', border: '1px solid rgba(56, 189, 248, 0.2)', marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                   <h3 style={{ margin: 0, color: '#38bdf8' }}>Total Bill: ₹{calculateTotal()}</h3>
                   <small style={{ color: 'var(--text-muted)' }}>* Offline collection confirmed upon submisison</small>
                </div>
                <button className="btn" style={{ background: '#38bdf8', color: 'white', padding: '1rem 2.5rem', fontWeight: 'bold' }} onClick={handleManualBooking}>Log Final Collection</button>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
