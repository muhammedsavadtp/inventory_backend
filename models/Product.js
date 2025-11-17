const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    SKU: { type: String, required: true, unique: true },
    category: { type: String, required: true },
    quantity: { type: Number, required: true, default: 0 },
    reorderLevel: { type: Number, required: true, default: 10 },
    unitPrice: { type: Number, required: true },
    supplier: { type: String, required: true }
});

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
