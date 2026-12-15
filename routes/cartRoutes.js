import express from "express";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

const router = express.Router();

// Add Item To Cart
router.post("/:userId", async (req, res) => {
    try {
        const { productId, quantity } = req.body;

        if (!Number.isInteger(quantity) || quantity <= 0)
            return res.status(400).json({ message: "Invalid quantity" });

        const product = await Product.findById(productId);

        if (!product)
            return res.status(404).json({ message: "Product not found" });

        let cart = await Cart.findOne({ userId: req.params.userId });

        if (!cart)
            cart = new Cart({ userId: req.params.userId, items: [] });

        const item = cart.items.find(
            i => i.productId.toString() === productId
        );

        const newQuantity = (item ? item.quantity : 0) + quantity;

        if (newQuantity > product.stock)
            return res.status(400).json({ message: "Insufficient stock" });

        if (item)
            item.quantity = newQuantity;
        else
            cart.items.push({ productId, quantity });

        await cart.save();

        res.json(cart);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// View Cart
router.get("/:userId", async (req, res) => {
    try {
        const cart = await Cart.findOne({
            userId: req.params.userId
        }).populate("items.productId");

        res.json(cart || { items: [] });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Update Cart Item Quantity
router.put("/:userId/:productId", async (req, res) => {
    try {
        const { quantity } = req.body;

        if (!Number.isInteger(quantity) || quantity <= 0)
            return res.status(400).json({ message: "Invalid quantity" });

        const cart = await Cart.findOne({ userId: req.params.userId });

        if (!cart)
            return res.status(404).json({ message: "Cart not found" });

        const item = cart.items.find(
            i => i.productId.toString() === req.params.productId
        );

        if (!item)
            return res.status(404).json({ message: "Item not found" });

        const product = await Product.findById(req.params.productId);

        if (!product || quantity > product.stock)
            return res.status(400).json({ message: "Insufficient stock" });

        item.quantity = quantity;
        await cart.save();

        res.json(cart);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Remove Item From Cart
router.delete("/:userId/:productId", async (req, res) => {
    try {
        const cart = await Cart.findOne({ userId: req.params.userId });

        if (!cart)
            return res.status(404).json({ message: "Cart not found" });

        cart.items = cart.items.filter(
            i => i.productId.toString() !== req.params.productId
        );

        await cart.save();

        res.json({ message: "Item removed", cart });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

export default router;