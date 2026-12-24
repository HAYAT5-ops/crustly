
require("dotenv").config();
console.log("Account name loaded:", process.env.TELEBIRR_ACCOUNT_NAME);
console.log("Account number loaded:", process.env.TELEBIRR_ACCOUNT_NUMBER);

const express = require("express");
const cors = require("cors");
const pool = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const { protect } = require("./middleware/authMiddleware");
const userRoutes = require("./routes/userRoutes");
const addressRoutes = require("./routes/addressRoutes");
const productRoutes = require("./routes/productRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const toppingRoutes = require("./routes/toppingRoutes");
const orderRoutes = require("./routes/orderRoutes");
const adminRoutes = require("./routes/adminRoutes");
const inventoryRoutes = require("./routes/inventoryRoutes");
const supportRoutes = require("./routes/supportRoutes");
const adminCustomerRoutes = require("./routes/adminCustomerRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const customerRoutes = require("./routes/customerRoutes");
const settingsRoutes = require("./routes/settingsRoutes");
const paymentRoutes = require("./routes/paymentRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
// Customer routes
app.use("/api/users", userRoutes);
// Customer address routes
app.use("/api/addresses", addressRoutes);
// Product and menu routes
app.use("/api/products", productRoutes);
// Category routes
app.use("/api/categories", categoryRoutes);
// Topping routes
app.use("/api/toppings", toppingRoutes);
// Order and checkout routes
app.use("/api/orders", orderRoutes);
app.use("/api/admin/settings", settingsRoutes);
app.use("/api/payments", paymentRoutes);
console.log(
  "ADMIN ROUTER MOUNTED:",
  adminRoutes.stack
    .filter((layer) => layer.route)
    .map((layer) => ({
      path: layer.route.path,
      methods: Object.keys(layer.route.methods),
    }))
);
app.use("/api/admin", adminRoutes);
app.use("/api/admin/inventory", inventoryRoutes);
app.use("/api/admin/support", supportRoutes);
app.use("/api/support", supportRoutes);
app.use("/api/admin/customers", adminCustomerRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/admin/customers", customerRoutes);
// Test backend and database connection
app.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");

    res.json({
      message: "Welcome to Crustly API!",
      status: "Backend and database connected successfully",
      databaseTime: result.rows[0].now
    });
  } catch (error) {
    console.error("Database connection error:", error.message);

    res.status(500).json({
      message: "Database connection failed"
    });
  }
});
// Protected customer route
app.get("/api/auth/profile", protect, (req, res) => {
  res.json({
    message: "You are authenticated!",
    user: req.user
  });
});
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Crustly server running on http://localhost:${PORT}`);
});
