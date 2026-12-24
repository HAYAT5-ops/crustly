
const express = require("express");
const router = express.Router();

// Order management
const {
  getAllOrders,
  updateOrderStatus,
  getOrderStatusHistory
} = require("../controllers/orderController");

// Product management
const {
  getAllAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct
} = require("../controllers/productController");

// Dashboard analytics
const {
  getDashboardSummary,
  getRevenueAnalytics,
  getRecentOrders,
  getTopProducts
} = require("../controllers/adminDashboardController");

// Payment verification
const {
  verifyTelebirrPayment,
  rejectTelebirrPayment
} = require("../controllers/paymentController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

// ADMIN DASHBOARD ANALYTICS
router.get("/dashboard/summary", protect, adminOnly, getDashboardSummary);
router.get("/dashboard/revenue", protect, adminOnly, getRevenueAnalytics);
router.get("/dashboard/recent-orders", protect, adminOnly, getRecentOrders);
router.get("/dashboard/top-products", protect, adminOnly, getTopProducts);

// ADMIN ORDER MANAGEMENT
router.get("/orders", protect, adminOnly, getAllOrders);
router.put("/orders/:id/status", protect, adminOnly, updateOrderStatus);
router.get("/orders/:id/history", protect, adminOnly, getOrderStatusHistory);

// ADMIN PRODUCT MANAGEMENT
router.get("/products", protect, adminOnly, getAllAdminProducts);
router.post("/products", protect, adminOnly, createProduct);
router.put("/products/:id", protect, adminOnly, updateProduct);
router.delete("/products/:id", protect, adminOnly, deleteProduct);

// ADMIN PAYMENT VERIFICATION
router.put(
  "/payments/:orderId/verify",
  protect,
  adminOnly,
  verifyTelebirrPayment
);

router.put(
  "/payments/:orderId/reject",
  protect,
  adminOnly,
  rejectTelebirrPayment
);

module.exports = router;
