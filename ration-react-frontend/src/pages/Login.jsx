import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { userLogin, shopkeeperLogin } from '../services/api';
import Card from '../components/Card';

const Login = () => {
    const navigate = useNavigate();

    // User State
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [userMsg, setUserMsg] = useState('');

    // Shopkeeper State
    const [shopId, setShopId] = useState('');
    const [shopPass, setShopPass] = useState('');
    const [shopMsg, setShopMsg] = useState('');

    const handleUserLogin = async () => {
        setUserMsg('');
        try {
            const data = await userLogin(username, password);
            if (data.message === "Login success") {
                alert("User Login Successful");
                navigate('/userhome');
            } else {
                setUserMsg(data.message || "Invalid credentials");
            }
        } catch (error) {
            setUserMsg("Error connecting to server");
        }
    };

    const handleShopLogin = async () => {
        setShopMsg('');
        try {
            const data = await shopkeeperLogin(shopId, shopPass);
            if (data.message === "Login success") {
                alert("Shopkeeper Login Successful");
                navigate('/shopkeeperhome');
            } else {
                setShopMsg(data.message || "Invalid credentials");
            }
        } catch (error) {
            setShopMsg("Error connecting to server");
        }
    };

    return (
        <>
            <header>Digital Ration Card System</header>
            <div className="home-container">
                {/* USER LOGIN */}
                <Card className="home-card">
                    <h3>Ration Card Holder</h3>
                    <input 
                        type="text" 
                        placeholder="Username" 
                        value={username} 
                        onChange={(e) => setUsername(e.target.value)} 
                    />
                    <input 
                        type="password" 
                        placeholder="Password" 
                        value={password} 
                        onChange={(e) => setPassword(e.target.value)} 
                    />
                    <button className="userlogin" onClick={handleUserLogin}>Login</button>
                    <button className="register-btn" onClick={() => navigate('/register/user')}>Register</button>
                    {userMsg && <div className="msg">{userMsg}</div>}
                </Card>

                {/* SHOPKEEPER LOGIN */}
                <Card className="home-card">
                    <h3>Shopkeeper</h3>
                    <input 
                        type="text" 
                        placeholder="Shop Username" 
                        value={shopId} 
                        onChange={(e) => setShopId(e.target.value)} 
                    />
                    <input 
                        type="password" 
                        placeholder="Password" 
                        value={shopPass} 
                        onChange={(e) => setShopPass(e.target.value)} 
                    />
                    <button className="shoplogin" onClick={handleShopLogin}>Login</button>
                    <button className="register-btn" onClick={() => navigate('/register/shop')}>Register</button>
                    {shopMsg && <div className="msg">{shopMsg}</div>}
                </Card>
            </div>
        </>
    );
};

export default Login;
