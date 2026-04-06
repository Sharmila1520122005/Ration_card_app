const express = require('express');
const router = express.Router();
const Stock = require('../models/Stock');

// Get all stock
router.get('/', async (req, res) => {
    try {
        const stock = await Stock.find();
        res.json(stock);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update stock
router.put('/:id', async (req, res) => {
    try {
        const { quantityAvailable } = req.body;
        const updatedStock = await Stock.findByIdAndUpdate(
            req.params.id, 
            { quantityAvailable }, 
            { new: true }
        );
        res.json(updatedStock);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

const User = require('../models/User');
const Booking = require('../models/Booking');

// Seed Initial System (for testing)
router.post('/seed', async (req, res) => {
    const initialItems = [
        { itemNameEn: 'Rice', itemNameTa: 'அரிசி', quantityAvailable: 450, unit: 'kg', pricePerUnit: 12 },
        { itemNameEn: 'Wheat', itemNameTa: 'கோதுமை', quantityAvailable: 150, unit: 'kg', pricePerUnit: 0 },
        { itemNameEn: 'Sugar', itemNameTa: 'சர்க்கரை', quantityAvailable: 80, unit: 'kg', pricePerUnit: 25 },
        { itemNameEn: 'Oil', itemNameTa: 'எண்ணெய்', quantityAvailable: 50, unit: 'litres', pricePerUnit: 20 }
    ];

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

    try {
        await Stock.deleteMany({});
        await User.deleteMany({});
        await Booking.deleteMany({});
        
        const seededStock = await Stock.insertMany(initialItems);
        const seededUser = await new User(mockUser).save();
        
        res.json({ message: "System seeded successfully!", stock: seededStock, user: seededUser });
    } catch (err) {
        res.status(500).json({ message: "Seed Failure: " + err.message });
    }
});

module.exports = router;
