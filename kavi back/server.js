require("dotenv").config();
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// ----------------- MongoDB Connection -----------------
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Atlas Connected ✅"))
.catch(err => console.log("Connection Error ❌", err));

// ----------------- Schemas -----------------

// User Schema
const userSchema = new mongoose.Schema({
    card: String,
    username: String,
    password: String
});

const User = mongoose.model("User", userSchema);

// Shop Schema
const shopSchema = new mongoose.Schema({
    shopId: String,
    password: String
});

const Shop = mongoose.model("Shop", shopSchema);

// ----------------- Routes -----------------

// User Registration
app.post('/register', async (req, res) => {
    try {
        const { card, username, password } = req.body;

        if(!card || !username || !password){
            return res.status(400).json({message:"Fill all fields"});
        }

        const existingUser = await User.findOne({ username });
        if(existingUser){
            return res.status(400).json({message:"Username already exists"});
        }

        const newUser = new User({ card, username, password });
        await newUser.save();

        res.json({message:"User registered successfully"});
    } catch(err){
        console.error(err);
        res.status(500).json({message: err.message});
    }
});

// User Login
app.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        const user = await User.findOne({ username, password });

        if(user){
            res.json({message:"Login success"});
        } else {
            res.status(400).json({message:"Invalid credentials"});
        }
    } catch(err){
        res.status(500).json({message: err.message});
    }
});

// Shopkeeper Registration
app.post('/shop/register', async (req, res)=>{
    try {
        const { shopId, password } = req.body;

        if(!shopId || !password){
            return res.status(400).json({message:"Fill all fields"});
        }

        const existingShop = await Shop.findOne({ shopId });
        if(existingShop){
            return res.status(400).json({message:"Shopkeeper exists"});
        }

        const newShop = new Shop({ shopId, password });
        await newShop.save();

        res.json({message:"Shopkeeper registered"});
    } catch(err){
        res.status(500).json({message: err.message});
    }
});

// Shopkeeper Login
app.post('/shop/login', async (req,res)=>{
    try {
        const { shopId, password } = req.body;

        const shop = await Shop.findOne({ shopId, password });

        if(shop){
            res.json({message:"Login success"});
        } else {
            res.status(400).json({message:"Invalid credentials"});
        }
    } catch(err){
        res.status(500).json({message: err.message});
    }
});

// Start server
app.listen(PORT, ()=>{
    console.log(`Server running on http://localhost:${PORT}`);
});