import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import UserRegister from './pages/UserRegister';
import ShopRegister from './pages/ShopRegister';
import './index.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/register/user" element={<UserRegister />} />
          <Route path="/register/shop" element={<ShopRegister />} />
          {/* Add basic placeholders for homepage navigation after login (optional) */}
          <Route path="/userhome" element={<div className="auth-page-container"><h2>User Home Placeholder</h2></div>} />
          <Route path="/shopkeeperhome" element={<div className="auth-page-container"><h2>Shopkeeper Home Placeholder</h2></div>} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
