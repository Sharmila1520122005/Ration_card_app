const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Shop = require('../models/Shop');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'secretkey';

// User Registration
router.post('/register', async (req, res) => {
    try {
        const { cardId, mobile, pin, familyHeadName, address, familyMembers, preferredLanguage } = req.body;

        const existingUser = await User.findOne({ $or: [{ cardId }, { mobile }] });
        if (existingUser) return res.status(400).json({ message: "User with card or mobile already exists" });

        const salt = await bcrypt.genSalt(10);
        const hashedPin = await bcrypt.hash(pin, salt);

        const newUser = new User({
            cardId, mobile, pin: hashedPin, familyHeadName, address, familyMembers, preferredLanguage
        });
        await newUser.save();

        res.json({ message: "User registered successfully" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// User Login
router.post('/login', async (req, res) => {
    try {
        const { mobile, pin } = req.body;
        const user = await User.findOne({ mobile });
        if (!user) return res.status(400).json({ message: "Invalid mobile or PIN" });

        const validPin = await bcrypt.compare(pin, user.pin);
        if (!validPin) return res.status(400).json({ message: "Invalid mobile or PIN" });

        const token = jwt.sign({ id: user._id, role: 'user' }, JWT_SECRET, { expiresIn: '1d' });
        res.json({ message: "Login success", token, user });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Shopkeeper Login
router.post('/shop/login', async (req, res) => {
    try {
        const { shopId, password } = req.body;
        const shop = await Shop.findOne({ shopId });
        if (!shop) return res.status(400).json({ message: "Invalid credentials" });

        // In a real app we use bcrypt here as well
        if (shop.password !== password) return res.status(400).json({ message: "Invalid credentials" });

        const token = jwt.sign({ id: shop._id, role: 'shop' }, JWT_SECRET, { expiresIn: '1d' });
        res.json({ message: "Shop Login success", token, shop });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
