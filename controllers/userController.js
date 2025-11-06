const User = require('../models/User');
const Payment = require('../models/Payment');
const Address = require('../models/Address');
const Order = require('../models/Order');
const bcrypt = require('bcryptjs');

// ------------------- Profile -------------------
exports.getUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.updateUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        Object.assign(user, req.body);
        if (req.body.password) {
            user.password = await bcrypt.hash(req.body.password, 10);
        }

        await user.save();
        res.json(user);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// ------------------- Payments -------------------
exports.addPayment = async (req, res) => {
    try {
        const payment = new Payment({ userId: req.params.id, ...req.body });
        await payment.save();
        res.json(payment);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getPayments = async (req, res) => {
    try {
        const payments = await Payment.find({ userId: req.params.id });
        res.json(payments);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.deletePayment = async (req, res) => {
    try {
        const payment = await Payment.findByIdAndDelete(req.params.paymentId);
        if (!payment) return res.status(404).json({ message: 'Payment not found' });
        res.json({ message: 'Payment deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// ------------------- Addresses -------------------
exports.addAddress = async (req, res) => {
    try {
        const address = new Address({ userId: req.params.id, ...req.body });
        await address.save();
        res.json(address);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getAddresses = async (req, res) => {
    try {
        const addresses = await Address.find({ userId: req.params.id });
        res.json(addresses);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.deleteAddress = async (req, res) => {
    try {
        const address = await Address.findByIdAndDelete(req.params.addressId);
        if (!address) return res.status(404).json({ message: 'Address not found' });
        res.json({ message: 'Address deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// ------------------- Orders -------------------
exports.addOrder = async (req, res) => {
    try {
        const order = new Order({ userId: req.params.id, ...req.body });
        await order.save();
        res.json(order);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// ------------------- Profile Picture -------------------
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Multer storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = "uploads/profile-pictures";
        if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, `${req.params.userId}-${Date.now()}${ext}`);
    },
});

exports.upload = multer({ storage }).single("profilePicture");

// Upload controller
exports.uploadProfilePicture = async (req, res) => {
    try {
        const userId = req.params.userId;
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        if (req.file) {
            user.profilePicture = `/${req.file.path.replace(/\\/g, "/")}`;
            await user.save();
        }

        res.json({ message: "Profile picture uploaded", profilePicture: user.profilePicture });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
};

// ------------------- Admin Role Update -------------------
exports.updateUserRole = async (req, res) => {
    try {
        const { role } = req.body;

        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: "User not found" });

        user.role = role;
        user.isAdmin = role === "admin";
        await user.save();

        res.json({ message: "Role updated successfully", user });
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
};

// ------------------- Delete User -------------------
exports.deleteUser = async (req, res) => {
    try {
        const userId = req.params.id;

        // Check if user exists
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        // Delete related data
        await Payment.deleteMany({ userId });
        await Address.deleteMany({ userId });
        await Order.deleteMany({ userId });

        // Delete user
        await User.findByIdAndDelete(userId);

        res.json({ message: "User and all related data deleted successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
};
