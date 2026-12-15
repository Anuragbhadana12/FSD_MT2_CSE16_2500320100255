
import mongoose from "mongoose";

const cartSchema = new mongoose.Schema({
    userName: {
        type: String,
        required: true
    },

    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true
    },

    quantity: {
        type: Number,
        required: true
    },

    addedAt: {
        type: Date,
        default: Date.now
    }
});

export default mongoose.model("Cart", cartSchema);
