const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController'); // correct
const { protect } = require('../middlewares/authMiddleware'); // make sure this exports a function

// Public routes
router.get('/', productController.getProducts);
router.get('/:id', productController.getProductById); // GET product by ID

// Protected routes
router.post('/', protect, productController.createProduct);
router.put('/:id', protect, productController.updateProduct); // update
router.delete('/:id', protect, productController.deleteProduct);
module.exports = router;