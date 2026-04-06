import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { registerUser } from '../services/api';
import Card from '../components/Card';

const UserRegister = () => {
    const navigate = useNavigate();

    // State
    const [formData, setFormData] = useState({
        card: '',
        username: '',
        password: '',
        address: '',
        pincode: '',
        state: '',
        district: '',
        taluk: '',
        village: ''
    });
    const [msg, setMsg] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleRegister = async () => {
        setMsg('');
        const { card, username, password, address, pincode, state, district, taluk, village } = formData;
        
        if (!card || !username || !password || !address || !pincode || !state || !district || !taluk || !village) {
            setMsg("Fill all fields");
            return;
        }
        if (password.length < 6) {
            setMsg("Password must be at least 6 characters");
            return;
        }

        try {
            const data = await registerUser({ card, username, password });
            
            if (data.message === "User registered successfully") {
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
            <Card className="user-card">
                <h2>User Registration</h2>
                
                <label>Ration Card Number *</label>
                <input type="text" name="card" value={formData.card} onChange={handleChange} />
                
                <label>Username *</label>
                <input type="text" name="username" value={formData.username} onChange={handleChange} />
                
                <label>Password *</label>
                <input type="password" name="password" value={formData.password} onChange={handleChange} />
                
                <label>Address *</label>
                <input type="text" name="address" value={formData.address} onChange={handleChange} />
                
                <label>Pincode *</label>
                <input type="text" name="pincode" value={formData.pincode} onChange={handleChange} />
                
                <label>State *</label>
                <select name="state" value={formData.state} onChange={handleChange}>
                    <option value="">Select State</option>
                    <option value="Tamil Nadu">Tamil Nadu</option>
                    <option value="Kerala">Kerala</option>
                    <option value="Karnataka">Karnataka</option>
                </select>
                
                <label>District *</label>
                <select name="district" value={formData.district} onChange={handleChange}>
                    <option value="">Select District</option>
                    <option value="Villupuram">Villupuram</option>
                    <option value="Cuddalore">Cuddalore</option>
                    <option value="Kanchipuram">Kanchipuram</option>
                </select>
                
                <label>Taluk *</label>
                <select name="taluk" value={formData.taluk} onChange={handleChange}>
                    <option value="">Select Taluk</option>
                    <option value="Gingee">Gingee</option>
                    <option value="Tindivanam">Tindivanam</option>
                    <option value="Ulundurpet">Ulundurpet</option>
                </select>
                
                <label>Village *</label>
                <select name="village" value={formData.village} onChange={handleChange}>
                    <option value="">Select Village</option>
                    <option value="Melathipakkam">Melathipakkam</option>
                    <option value="Kallapattu">Kallapattu</option>
                    <option value="Thiruvampattu">Thiruvampattu</option>
                </select>

                <button className="register-submit-btn-user" onClick={handleRegister}>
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

export default UserRegister;
