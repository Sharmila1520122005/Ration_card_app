const mongoose = require('mongoose');

const stockSchema = new mongoose.Schema({
    itemNameEn: { type: String, required: true },
    itemNameTa: { type: String, required: true },
    quantityAvailable: { type: Number, required: true, default: 0 },
    unit: { type: String, required: true, enum: ['kg', 'litres', 'packets'] },
    pricePerUnit: { type: Number, required: true, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Stock', stockSchema);
