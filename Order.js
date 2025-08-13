const mongoose = require("mongoose");

const OrderSchema = new mongoose.Schema(
  {
    restaurantName: { type: String, required: true },
    paymentId: { type: String, default: null },
    status: {
      type: String,
      enum: ["PLACED", "PAID", "CONFIRMED", "PAYMENT_FAILED"],
      default: "PLACED",
    },
    logs: { type: [String], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", OrderSchema);
