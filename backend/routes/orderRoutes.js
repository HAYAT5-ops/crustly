const express = require("express");
const router = express.Router();

const {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  getCustomerDashboardSummary,
} = require("../controllers/orderController");

const {
  getPaymentInstructions,
  submitPaymentReference,
} = require("../controllers/paymentController");

const { protect } = require("../middleware/authMiddleware");

// Customer dashboard
router.get("/dashboard-summary", protect, getCustomerDashboardSummary);

// Manual Telebirr instructions
router.get("/payment-instructions", protect, getPaymentInstructions);

// Customer orders
router.post("/", protect, createOrder);
router.get("/", protect, getMyOrders);

// Submit or resubmit a Telebirr reference
router.post("/:id/payment-reference", protect, submitPaymentReference);

// Order details and cancellation
router.get("/:id", protect, getOrderById);
router.put("/:id/cancel", protect, cancelOrder);

module.exports = router;