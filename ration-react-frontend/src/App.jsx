import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import UserLogin from './pages/UserLogin';
import ShopLogin from './pages/ShopLogin';
import UserRegister from './pages/UserRegister';
import ShopRegister from './pages/ShopRegister';
import Dashboard from './pages/Dashboard';
import ShopDashboard from './pages/ShopDashboard';
import VoiceAssistant from './components/VoiceAssistant';
import GlobalToast from './components/GlobalToast';
import './index.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Auth Routes */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/login/user" element={<UserLogin />} />
          <Route path="/login/shop" element={<ShopLogin />} />
          <Route path="/register/user" element={<UserRegister />} />
          <Route path="/register/shop" element={<ShopRegister />} />
          
          {/* Dashboard Route */}
          <Route path="/dashboard/*" element={<Dashboard />} />
          <Route path="/shop-dashboard/*" element={<ShopDashboard />} />
        </Routes>
        
        {/* Global Components */}
        <VoiceAssistant />
        <GlobalToast />
      </div>
    </Router>
  );
}

export default App;
