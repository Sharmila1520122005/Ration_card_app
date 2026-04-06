const path = require('path');
require("dotenv").config({ path: path.join(__dirname, '.env') });
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const stockRoutes = require('./routes/stock');
const bookingRoutes = require('./routes/booking');
const complaintRoutes = require('./routes/complaint');

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());

// Log all requests
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected ✅"))
.catch(err => console.log("Connection Error ❌", err));

// ShopInfo State (In-Memory)
let shopData = {
    status: "OPEN",
    openTime: "09:00",
    closeTime: "18:00",
    uploadDate: new Date().toISOString().split('T')[0]
};

const User = require('./models/User');
const Booking = require('./models/Booking');
const Stock = require('./models/Stock');

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/stock', stockRoutes);
app.use('/api/complaint', complaintRoutes);

// Direct Integrated Booking Route (Ensures NO 404)
app.post('/api/booking', async (req, res) => {
    const { userId, items, totalAmount } = req.body;
    console.log(`[BOOKING START] Processing receipt for User: ${userId}`);

    try {
        const newBooking = new Booking({
            userId,
            items,
            totalAmount,
            status: 'confirmed',
            bookingMonth: new Date()
        });

        const savedBooking = await newBooking.save();

        // Sequential Stock Deduction
        for (const bItem of items) {
             await Stock.findByIdAndUpdate(bItem.item, { 
                 $inc: { quantityAvailable: -bItem.quantity } 
             });
        }

        console.log(`[BOOKING SUCCESS] ID: ${savedBooking._id}`);
        res.status(201).json(savedBooking);
    } catch (err) {
        console.error("[BOOKING ERROR] Details:", err);
        res.status(400).json({ message: err.message });
    }
});

app.get('/api/booking', async (req, res) => {
    try {
        const bookings = await Booking.find().populate('items.item').populate('userId');
        res.json(bookings);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.get('/api/shopinfo', (req, res) => res.json(shopData));
app.put('/api/shopinfo', (req, res) => {
    shopData = { ...shopData, ...req.body };
    res.json(shopData);
});

// Test Route
app.get('/', (req, res) => {
    res.send('Digital Ration API is Live and Listening on Port 3000');
});

// Start server and AUTO-SEED if empty
app.listen(PORT, '0.0.0.0', async () => {
    console.log(`\n========================================`);
    console.log(`🚀 RATION BACKEND LIVE: http://127.0.0.1:${PORT}`);
    console.log(`🖥️ FRONTEND DASHBOARD: http://localhost:5173`);
    console.log(`========================================\n`);
    
    try {
        const stockCount = await Stock.countDocuments();
        if (stockCount === 0) {
            console.log("Empty Inventory. Performing Auto-Fill...");
            
            const initialItems = [
                { itemNameEn: 'Rice', itemNameTa: 'அரிசி', quantityAvailable: 450, unit: 'kg', pricePerUnit: 12 },
                { itemNameEn: 'Wheat', itemNameTa: 'கோதுமை', quantityAvailable: 150, unit: 'kg', pricePerUnit: 0 },
                { itemNameEn: 'Sugar', itemNameTa: 'சர்க்கரை', quantityAvailable: 80, unit: 'kg', pricePerUnit: 25 },
                { itemNameEn: 'Oil', itemNameTa: 'எண்ணெய்', quantityAvailable: 50, unit: 'litres', pricePerUnit: 20 }
            ];
            await Stock.insertMany(initialItems);

            const mockUser = {
                _id: "64c1234567890abcdef12345",
                cardId: "330011223344",
                mobile: "9876543210",
                pin: "123456",
                familyHeadName: "Murugan P",
                address: "Anna Nagar East, Chennai",
                familyMembers: [
                    { name: "Murugan P", relationship: "Head", dob: new Date(1980,0,1) },
                    { name: "Lakshmi M", relationship: "Wife", dob: new Date(1985,0,1) }
                ]
            };
            await User.findOneAndUpdate({_id: mockUser._id}, mockUser, { upsert: true });

            console.log("✅ Auto-Fill Complete. Stock restocked successfully.\n");
        }
    } catch (err) {
        console.error("Auto-Seed Error:", err.message);
    }
});