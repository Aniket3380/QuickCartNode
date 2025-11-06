const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { protect } = require("../middlewares/authMiddleware"); // verify JWT

// For now, no auth to simplify
router.post('/place-order', protect, orderController.placeOrder);
router.post("/", protect, orderController.placeOrder);
router.get("/history/:userId", protect, orderController.getOrderHistory);

module.exports = router;
