const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");

exports.getAdminDashboard = async (req, res) => {
    try {
        // Logged-in admin (from auth middleware)
        const adminId = req.user.id;
        const admin = await User.findById(adminId).select("-password");

        // Counts
        const totalUsers = await User.countDocuments({ role: "user" });
        const totalAdmins = await User.countDocuments({ role: "admin" });
        const totalProducts = await Product.countDocuments();
        const totalOrders = await Order.countDocuments();

        // Total Sales
        const totalSalesAgg = await Order.aggregate([
            { $group: { _id: null, totalSales: { $sum: "$total" } } }
        ]);
        const totalSales = totalSalesAgg[0]?.totalSales || 0;

        // Lists
        const allUsers = await User.find({ role: "user" })
            .select("fullname email phone role profilePicture createdAt")
            .limit(10)
            .sort({ createdAt: -1 });

        const allAdmins = await User.find({ role: "admin" })
            .select("fullname email phone role profilePicture createdAt")
            .limit(10)
            .sort({ createdAt: -1 });

        const recentOrders = await Order.find()
            .populate("userId", "fullname email")
            .limit(10)
            .sort({ createdAt: -1 });

        const recentProducts = await Product.find()
            .limit(10)
            .sort({ createdAt: -1 });

        res.json({
            admin,
            stats: {
                totalUsers,
                totalAdmins,
                totalProducts,
                totalOrders,
                totalSales, // Added total sales
            },
            allUsers,
            allAdmins,
            recentOrders,
            recentProducts,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
};
