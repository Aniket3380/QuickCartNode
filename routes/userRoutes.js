const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const { protect } = require("../middlewares/authMiddleware");
// Profile
router.get("/:id", userController.getUser);
router.put("/:id", userController.updateUser);

// Payments
router.post("/:id/payments", protect, userController.addPayment);
router.get("/:id/payments", protect, userController.getPayments);
router.delete("/:id/payments/:paymentId", protect, userController.deletePayment);

// Addresses
router.post("/:id/addresses", protect, userController.addAddress);
router.get("/:id/addresses", protect, userController.getAddresses);
router.delete("/:id/addresses/:addressId", protect, userController.deleteAddress);

// Orders
router.post("/:id/orders", protect, userController.addOrder);

// Profile Picture
router.post(
    "/:userId/profile-picture",
    userController.upload,
    userController.uploadProfilePicture
);
// Admin Role Update
router.put('/:id/role', userController.updateUserRole);
// DELETE /api/users/:id
router.delete("/:id", protect, userController.deleteUser);
module.exports = router;
