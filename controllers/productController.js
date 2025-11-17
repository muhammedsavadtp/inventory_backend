const Product = require('../models/Product');
const StockTransaction = require('../models/StockTransaction');

// @desc    Create new product
// @route   POST /api/products
// @access  Public
const createProduct = async (req, res) => {
    try {
        const { name, SKU, category, quantity, reorderLevel, unitPrice, supplier } = req.body;
        const product = new Product({ name, SKU, category, quantity, reorderLevel, unitPrice, supplier });
        const createdProduct = await product.save();
        res.status(201).json(createdProduct);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    List all products with pagination & search
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
    try {
        const { page = 1, limit = 10, search = '' } = req.query;
        const query = search ? { $or: [{ name: { $regex: search, $options: 'i' } }, { SKU: { $regex: search, $options: 'i' } }] } : {};
        const products = await Product.find(query)
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .exec();
        const count = await Product.countDocuments(query);
        res.json({
            products,
            totalPages: Math.ceil(count / limit),
            currentPage: page
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update stock (IN/OUT transaction)
// @route   PUT /api/products/:id/stock
// @access  Public
const updateStock = async (req, res) => {
    try {
        const { type, quantity, reference, userId } = req.body;
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        if (type === 'OUT' && product.quantity < quantity) {
            return res.status(400).json({ message: 'Stock cannot go negative' });
        }

        const newQuantity = type === 'IN' ? product.quantity + quantity : product.quantity - quantity;
        product.quantity = newQuantity;
        await product.save();

        const transaction = new StockTransaction({
            productId: product._id,
            type,
            quantity,
            reference,
            userId
        });
        await transaction.save();

        res.json(product);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get products below reorder level
// @route   GET /api/products/low-stock
// @access  Public
const getLowStockProducts = async (req, res) => {
    try {
        const products = await Product.find({ $expr: { $lte: ['$quantity', '$reorderLevel'] } });
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get stock movement history for a date range
// @route   GET /api/reports/stock-movement
// @access  Public
const getStockMovementReport = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        const transactions = await StockTransaction.find({
            timestamp: {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            }
        }).populate('productId');
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Public
const updateProduct = async (req, res) => {
    try {
        const { name, SKU, category, quantity, reorderLevel, unitPrice, supplier } = req.body;
        const product = await Product.findById(req.params.id);

        if (product) {
            product.name = name;
            product.SKU = SKU;
            product.category = category;
            product.quantity = quantity;
            product.reorderLevel = reorderLevel;
            product.unitPrice = unitPrice;
            product.supplier = supplier;

            const updatedProduct = await product.save();
            res.json(updatedProduct);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get recent stock transactions
// @route   GET /api/transactions/recent
// @access  Public
const getRecentTransactions = async (req, res) => {
    try {
        const transactions = await StockTransaction.find().sort({ timestamp: -1 }).limit(5).populate('productId');
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


module.exports = {
    createProduct,
    getProducts,
    updateStock,
    getLowStockProducts,
    getStockMovementReport,
    updateProduct,
    getRecentTransactions
};
