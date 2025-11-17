const router = require('express').Router();
const { getRecentTransactions, getStockMovementReport } = require('../controllers/productController');

router.get('/recent', getRecentTransactions);
router.get('/stock-movement', getStockMovementReport);

module.exports = router;
