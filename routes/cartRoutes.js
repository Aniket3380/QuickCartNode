const express = require("express");
const router = express.Router();
const cartController = require("../controllers/cartController");
const { protect } = require("../middlewares/authMiddleware"); // verify JWT

router.post('/add', protect, cartController.addToCart);
router.get('/', protect, cartController.getCart);
router.post('/update', protect, cartController.updateQuantity);
router.post('/remove', protect, cartController.removeFromCart)

module.exports = router;
