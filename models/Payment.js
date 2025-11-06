const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    cardNumber: String,
    last4: String,
    type: String,
    expiry: String,
    upiId: String,
    cvv: String   // ⚡ Added CVV
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
