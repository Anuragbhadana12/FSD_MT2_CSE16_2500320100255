import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
    userId: String,
    items: [{
        productId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product"
        },
        quantity: Number
    }],
    totalAmount: Number,
    status: {
        type: String,
        default: "Placed"
    }
}, {
    timestamps: true
});

export default mongoose.model("Order", orderSchema);