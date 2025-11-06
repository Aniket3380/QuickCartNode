const Cart = require('../models/cart');
const Product = require('../models/Product');

exports.addToCart = async (req, res) => {
    try {
        const { productId, quantity = 1 } = req.body;
        const userId = req.user.id;

        // Ensure product exists
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        let cart = await Cart.findOne({ user: userId });
        if (!cart) cart = new Cart({ user: userId, products: [] });

        const idx = cart.products.findIndex(p => p.product.toString() === productId);

        if (idx > -1) {
            cart.products[idx].quantity += quantity;
        } else {
            cart.products.push({ product: productId, quantity });
        }

        await cart.save();
        const populatedCart = await Cart.findOne({ user: userId }).populate('products.product');

        return res.status(200).json({ success: true, cart: populatedCart });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

/**  Get user's cart */
exports.getCart = async (req, res) => {
    try {
        const userId = req.user.id;
        const cart = await Cart.findOne({ user: userId }).populate('products.product');

        if (!cart) {
            return res.status(200).json({ success: true, cart: { products: [] } });
        }

        return res.status(200).json({ success: true, cart });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

/**
 * Update product quantity
 * If quantity = 0 → remove product
 */
exports.updateQuantity = async (req, res) => {
    try {
        const { productId, quantity } = req.body;
        const userId = req.user.id;

        if (typeof quantity !== 'number' || quantity < 0) {
            return res.status(400).json({ success: false, message: 'Invalid quantity' });
        }

        const cart = await Cart.findOne({ user: userId });
        if (!cart) {
            return res.status(404).json({ success: false, message: 'Cart not found' });
        }

        const idx = cart.products.findIndex(p => p.product.toString() === productId);
        if (idx === -1) {
            return res.status(404).json({ success: false, message: 'Product not in cart' });
        }

        if (quantity === 0) {
            cart.products.splice(idx, 1);
        } else {
            cart.products[idx].quantity = quantity;
        }

        await cart.save();
        const populatedCart = await Cart.findOne({ user: userId }).populate('products.product');

        return res.status(200).json({ success: true, cart: populatedCart });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};

/**
 * Remove product from cart
 */
exports.removeFromCart = async (req, res) => {
    try {
        const { productId } = req.body;
        const userId = req.user.id;

        const cart = await Cart.findOne({ user: userId });
        if (!cart) {
            return res.status(404).json({ success: false, message: 'Cart not found' });
        }

        cart.products = cart.products.filter(p => p.product.toString() !== productId);
        await cart.save();

        const populatedCart = await Cart.findOne({ user: userId }).populate('products.product');

        return res.status(200).json({
            success: true,
            cart: populatedCart || { products: [] },
        });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
};
