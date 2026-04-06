const mongoose = require('mongoose');

const bookingItemSchema = new mongoose.Schema({
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'Stock', required: true },
    quantity: { type: Number, required: true },
    price: { type: Number, required: true }
});

const bookingSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [bookingItemSchema],
    totalAmount: { type: Number, required: true },
    status: { type: String, enum: ['pending', 'confirmed', 'collected', 'cancelled'], default: 'pending' },
    bookingMonth: { type: Date, required: true }, // e.g., Set to 1st of the month
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);
