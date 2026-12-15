
import express from "express";
import Cart from "../models/Cart.js";
import Product from "../models/product.js";

const router = express.Router();

// POST - Add product to cart
router.post("/", async (req, res) => {
    try {
        const { userName, productId, quantity } = req.body;

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        const cart = await Cart.create({
            userName,
            productId,
            quantity
        });

        res.status(201).json({
            message: "Product added to cart",
            cart
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// GET - Get cart by username
router.get("/:userName", async (req, res) => {
    try {
        const cart = await Cart.find({
            userName: req.params.userName
        }).populate("productId");

        res.status(200).json(cart);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// PUT - Update cart quantity
router.put("/:id", async (req, res) => {
    try {
        const cart = await Cart.findByIdAndUpdate(
            req.params.id,
            { quantity: req.body.quantity },
            { new: true, runValidators: true }
        );

        if (!cart) {
            return res.status(404).json({
                message: "Cart item not found"
            });
        }

        res.json({
            message: "Cart updated successfully",
            cart
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// DELETE - Remove item from cart
router.delete("/:id", async (req, res) => {
    try {
        const cart = await Cart.findByIdAndDelete(req.params.id);

        if (!cart) {
            return res.status(404).json({
                message: "Cart item not found"
            });
        }

        res.json({
            message: "Item removed from cart"
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

export default router;
