const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true },
    category: { type: String },
    image: { type: String },
    rating: { type: Number, default: 0 },
    delPrice: { type: Number },
    discount: { type: Number }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
