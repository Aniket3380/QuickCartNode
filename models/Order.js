const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [
        {
            productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
            name: String,
            price: Number,
            quantity: Number
        }
    ],
    total: { type: Number, required: true },
    paymentMethod: { type: String, enum: ['card', 'upi'], required: true },
    paymentDetails: {
        cardNumber: String,
        expiry: String,
        cvv: String,
        upiId: String
    },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', OrderSchema);