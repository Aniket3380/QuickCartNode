const express = require('express');
const router = express.Router();
const { getSuperAdminDashboard, updateUserRole } = require('../controllers/superAdminController');
const { protect } = require('../middlewares/authMiddleware');
const { checkSuperAdmin } = require('../middlewares/authMiddleware');

// Super Admin routes
router.get('/dashboard', protect, checkSuperAdmin, getSuperAdminDashboard);
router.put('/users/:id/role', protect, checkSuperAdmin, updateUserRole);

module.exports = router;
