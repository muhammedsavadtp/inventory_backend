const router = require('express').Router();
const {
    createProduct,
    getProducts,
    updateStock,
    getLowStockProducts,
    getStockMovementReport,
    updateProduct
} = require('../controllers/productController');

router.post('/', createProduct);
router.get('/', getProducts);
router.put('/:id', updateProduct);
router.put('/:id/stock', updateStock);
router.get('/low-stock', getLowStockProducts);


module.exports = router;
