const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Stock = require('../models/Stock');

// Get all bookings
router.get('/', async (req, res) => {
    try {
        const bookings = await Booking.find().populate('items.item').populate('userId');
        res.json(bookings);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create a new booking
router.post('/', async (req, res) => {
    const { userId, items, totalAmount } = req.body;
    const newBooking = new Booking({
        userId,
        items,
        totalAmount,
        bookingMonth: new Date()
    });
    try {
        const savedBooking = await newBooking.save();

        // Update items' stock quantities
        for (const bookingItem of items) {
             const stockItem = await Stock.findById(bookingItem.item);
             if (stockItem) {
                 stockItem.quantityAvailable -= bookingItem.quantity;
                 await stockItem.save();
             }
        }
        res.status(201).json(savedBooking);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Cancel a booking
router.patch('/:id/cancel', async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ message: 'Booking not found' });
        
        if (booking.status === 'cancelled') return res.status(400).json({ message: 'Already cancelled' });

        booking.status = 'cancelled';
        await booking.save();

        // Restore Stock
        for (const bItem of booking.items) {
             const stockItem = await Stock.findById(bItem.item);
             if (stockItem) {
                 stockItem.quantityAvailable += bItem.quantity;
                 await stockItem.save();
             }
        }
        res.json(booking);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
