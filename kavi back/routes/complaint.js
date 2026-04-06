const express = require('express');
const router = express.Router();
const Complaint = require('../models/Complaint');

// Get all complaints
router.get('/', async (req, res) => {
    try {
        const complaints = await Complaint.find().populate('userId');
        res.json(complaints);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create a new complaint
router.post('/', async (req, res) => {
    const { userId, subject, description } = req.body;
    const newComplaint = new Complaint({ userId, subject, description });
    try {
        const savedComplaint = await newComplaint.save();
        res.status(201).json(savedComplaint);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Resolve a complaint
router.patch('/:id/resolve', async (req, res) => {
    const { resolution } = req.body;
    try {
        const complaint = await Complaint.findByIdAndUpdate(
            req.params.id, 
            { status: 'resolved', resolution }, 
            { new: true }
        );
        res.json(complaint);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
