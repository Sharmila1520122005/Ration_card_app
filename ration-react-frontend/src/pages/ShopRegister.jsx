import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { registerShopkeeper } from '../services/api';
import Card from '../components/Card';

const ShopRegister = () => {
    const navigate = useNavigate();
    
    // State
    const [shopId, setShopId] = useState('');
    const [password, setPassword] = useState('');
    const [msg, setMsg] = useState('');

    const handleRegister = async () => {
        setMsg('');
        if (!shopId || !password) {
            setMsg("Fill all fields");
            return;
        }
        if (password.length < 6) {
            setMsg("Password must be at least 6 characters");
            return;
        }

        try {
            const data = await registerShopkeeper({ shopId, password });
            if (data.message === "Shopkeeper registered") {
                alert(data.message);
                navigate('/');
            } else {
                setMsg(data.message);
            }
        } catch (error) {
            setMsg("Error connecting to server");
        }
    };

    return (
        <div className="auth-page-container">
            <Card className="shop-card">
                <h2>Shopkeeper Registration</h2>
                
                <label>Shop ID *</label>
                <input 
                    type="text" 
                    value={shopId} 
                    onChange={(e) => setShopId(e.target.value)} 
                />
                
                <label>Password *</label>
                <input 
                    type="password" 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                />
                
                <button className="register-submit-btn-shop" onClick={handleRegister}>
                    Register
                </button>
                {msg && <div className="msg">{msg}</div>}
                
                <button className="back-btn" onClick={() => navigate('/')}>
                    ← Back to Login
                </button>
            </Card>
        </div>
    );
};

export default ShopRegister;
