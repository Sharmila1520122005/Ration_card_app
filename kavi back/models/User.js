const mongoose = require('mongoose');

const familyMemberSchema = new mongoose.Schema({
    name: { type: String, required: true },
    relationship: { type: String, required: true },
    dob: { type: Date, required: true },
});

const userSchema = new mongoose.Schema({
    cardId: { type: String, required: true, unique: true },
    mobile: { type: String, required: true, unique: true },
    pin: { type: String, required: true }, // Hashed PIN
    familyHeadName: { type: String, required: true },
    cardType: { type: String, enum: ['PHH', 'AAY', 'NPHH', 'NPHH-S', 'NPHH-NC'], default: 'PHH' },
    address: { type: String, required: true },
    familyMembers: [familyMemberSchema],
    preferredLanguage: { type: String, enum: ['en', 'ta'], default: 'en' },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
