const Order = require('../models/Order');
const Cart = require('../models/cart');

exports.placeOrder = async (req, res) => {
    try {
        const { userId, items, total, paymentMethod, paymentDetails } = req.body;

        if (!userId || !items || !total || !paymentMethod) {
            return res.status(400).json({ success: false, message: 'Missing required fields' });
        }

        //  Save order
        const order = new Order({ userId, items, total, paymentMethod, paymentDetails });
        await order.save();

        // Empty cart for this user
        await Cart.findOneAndUpdate(
            { user: userId },
            { $set: { products: [] } }
        );

        res.status(201).json({ success: true, order, message: 'Order placed successfully. Cart cleared.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
// Get order history for a user
exports.getOrderHistory = async (req, res) => {
    try {
        const { userId } = req.params;

        if (!userId) {
            return res.status(400).json({ success: false, message: "User ID required" });
        }

        const orders = await Order.find({ userId })
            .populate("items.productId", "name price image")
            .sort({ createdAt: -1 });

        if (!orders.length) {
            return res.status(404).json({ success: false, message: "No orders found" });
        }

        // Transform each order into the desired structure
        const formattedOrders = orders.map(order => ({
            items: order.items.map(item => ({
                name: item.productId?.name || item.name,
                price: item.productId?.price || item.price,
                quantity: item.quantity,
                image: item.productId?.image || "",
            })),
            payment: {
                method: order.paymentMethod,
                details: {
                    cardNumber: order.paymentDetails?.cardNumber || "",
                    expiry: order.paymentDetails?.expiry || "",
                    upiId: order.paymentDetails?.upiId || "",
                },
                total: order.total,
            },
            createdAt: order.createdAt,
        }));

        res.status(200).json({
            success: true,
            orders: formattedOrders,
        });
    } catch (err) {
        console.error("Order history error:", err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};
