const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Generate JWT
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '1d',
        algorithm: 'HS256'
    });
};

// Register User
exports.registerUser = async (req, res) => {
    try {
        const { fullname, email, password, phone, age, gender } = req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ message: 'User already exists' });

        const user = new User({ fullname, email, password, phone, age, gender });
        await user.save();

        const token = generateToken(user._id, user.role, user.isAdmin);
        res.status(201).json({ message: 'User created', user, token });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Login User
exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ message: 'User not found' });

        const isMatch = await user.matchPassword(password);
        if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

        const token = generateToken(user._id, user.role, user.isAdmin);
        res.status(200).json({ message: 'Login successful', user, token });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};