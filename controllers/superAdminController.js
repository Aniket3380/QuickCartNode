const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');

// GET Super Admin Dashboard
exports.getSuperAdminDashboard = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: "Not authorized" });
        }

        // Logged-in super admin
        const superAdmin = await User.findById(req.user._id).select('-password');

        // Fetch all admins and users
        const allAdmins = await User.find({ role: 'admin' }).select('-password');
        const allUsers = await User.find({ role: 'user' }).select('-password');

        // Stats
        const totalProducts = await Product.countDocuments();
        const totalSalesAgg = await Order.aggregate([
            { $group: { _id: null, totalSales: { $sum: "$total" } } }
        ]);
        const totalSales = totalSalesAgg[0]?.totalSales || 0;

        // Recent orders (populate userId)
        const recentOrders = await Order.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('userId', 'fullname email'); // <-- populate userId, not 'user'

        res.json({
            superAdmin,
            stats: {
                totalAdmins: allAdmins.length,
                totalUsers: allUsers.length,
                totalProducts,
                totalSales,
            },
            allAdmins,
            allUsers,
            recentOrders,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
};

// UPDATE User Role
exports.updateUserRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.body;

        if (!['user', 'admin'].includes(role)) {
            return res.status(400).json({ message: 'Invalid role' });
        }

        const user = await User.findById(id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.role = role;
        await user.save();

        res.json({ message: 'Role updated successfully', user });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};