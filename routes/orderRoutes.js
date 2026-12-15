import express from "express";
import Order from "../models/Order.js";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

const router = express.Router();

// Place Order
router.post("/:userId", async (req, res) => {
    try {
        const cart = await Cart.findOne({
            userId: req.params.userId
        });

        if (!cart || cart.items.length === 0)
            return res.status(400).json({ message: "Cart is empty" });

        let totalAmount = 0;
        const orderItems = [];

        for (const item of cart.items) {
            const product = await Product.findById(item.productId);

            if (!product || product.stock < item.quantity)
                return res.status(400).json({
                    message: "Product unavailable or insufficient stock"
                });

            totalAmount += product.price * item.quantity;

            orderItems.push({
                productId: product._id,
                quantity: item.quantity
            });
        }

        for (const item of cart.items) {
            await Product.findByIdAndUpdate(item.productId, {
                $inc: { stock: -item.quantity }
            });
        }

        const order = await Order.create({
            userId: req.params.userId,
            items: orderItems,
            totalAmount
        });

        cart.items = [];
        await cart.save();

        res.status(201).json({
            message: "Order placed successfully",
            order
        });

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Get All Orders
router.get("/", async (req, res) => {
    const orders = await Order.find().populate("items.productId");
    res.json(orders);
});

// Get User Orders
router.get("/user/:userId", async (req, res) => {
    const orders = await Order.find({
        userId: req.params.userId
    }).populate("items.productId");

    res.json(orders);
});

// Update Order Status
router.put("/:id", async (req, res) => {
    try {
        const { status } = req.body;

        const allowed = ["Placed", "Shipped", "Delivered", "Cancelled"];

        if (!allowed.includes(status))
            return res.status(400).json({ message: "Invalid status" });

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );

        if (!order)
            return res.status(404).json({ message: "Order not found" });

        res.json(order);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

export default router;