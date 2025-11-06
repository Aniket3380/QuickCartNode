const express = require("express");
const router = express.Router();
const { getAdminDashboard } = require("../controllers/adminController");
const { protect } = require("../middlewares/authMiddleware");

// Only admins can access dashboard
router.get("/dashboard", protect, getAdminDashboard);

module.exports = router;
