const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const Order = require("./models/Order");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ---- MongoDB ----
mongoose
  .connect("mongodb://127.0.0.1:27017/foodapp", { dbName: "foodapp" })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((e) => console.error("Mongo error:", e.message));

// ---- Fake data ----
const RESTAURANTS = ["Pizza Palace", "Burger Hub", "Taco Town"];

// ---- Async steps (callback-based) ----
function searchRestaurant(name, cb) {
  setTimeout(() => {
    if (RESTAURANTS.includes(name)) return cb(null, { name });
    cb("Restaurant not found");
  }, 600);
}

function placeOrder(restaurant, cb) {
  setTimeout(async () => {
    try {
      const order = await Order.create({
        restaurantName: restaurant.name,
        status: "PLACED",
        logs: [`Order placed at ${restaurant.name}`],
      });
      cb(null, order);
    } catch (err) {
      cb("Failed to place order");
    }
  }, 600);
}

function processPayment(orderDoc, cb) {
  setTimeout(async () => {
    const ok = Math.random() > 0.2; // 80% success
    try {
      if (!ok) {
        orderDoc.status = "PAYMENT_FAILED";
        orderDoc.logs.push("Payment failed");
        await orderDoc.save();
        return cb("Payment failed");
      }
      orderDoc.paymentId = Date.now().toString();
      orderDoc.status = "PAID";
      orderDoc.logs.push(`Payment successful: ${orderDoc.paymentId}`);
      await orderDoc.save();
      cb(null, orderDoc);
    } catch {
      cb("Payment processing error");
    }
  }, 600);
}

function confirmDelivery(orderDoc, cb) {
  setTimeout(async () => {
    try {
      orderDoc.status = "CONFIRMED";
      orderDoc.logs.push(`Delivery confirmed for ${orderDoc.restaurantName}`);
      await orderDoc.save();
      cb(null, `Order from ${orderDoc.restaurantName} is on the way!`);
    } catch {
      cb("Delivery confirmation error");
    }
  }, 600);
}

// ---- API ----
app.post("/order", (req, res) => {
  const { restaurantName } = req.body;
  if (!restaurantName) return res.json({ success: false, error: "Name required" });

  searchRestaurant(restaurantName, (err, restaurant) => {
    if (err) return res.json({ success: false, error: err });

    placeOrder(restaurant, (err, orderDoc) => {
      if (err) return res.json({ success: false, error: err });

      processPayment(orderDoc, (err, paidDoc) => {
        if (err) return res.json({ success: false, error: err, orderId: orderDoc._id });

        confirmDelivery(paidDoc, (err, message) => {
          if (err) return res.json({ success: false, error: err, orderId: paidDoc._id });

          res.json({ success: true, message, orderId: paidDoc._id });
        });
      });
    });
  });
});

app.get("/order/:id", async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).lean();
    if (!order) return res.json({ success: false, error: "Order not found" });
    res.json({ success: true, order });
  } catch {
    res.json({ success: false, error: "Lookup failed" });
  }
});

app.listen(3000, () => console.log("🚀 http://localhost:3000"));
