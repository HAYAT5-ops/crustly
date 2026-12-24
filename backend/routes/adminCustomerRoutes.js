
const express = require("express");
const router = express.Router();

const {
  getAllCustomers,
  getCustomerById,
  getCustomerOrders,
  getCustomerStatistics
} = require("../controllers/adminCustomerController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

// ADMIN: GET ALL CUSTOMERS
router.get("/", protect, adminOnly, getAllCustomers);

// ADMIN: GET ONE CUSTOMER
router.get("/:id", protect, adminOnly, getCustomerById);

// ADMIN: GET CUSTOMER ORDER HISTORY
router.get("/:id/orders", protect, adminOnly, getCustomerOrders);

// ADMIN: GET CUSTOMER STATISTICS
router.get("/:id/statistics", protect, adminOnly, getCustomerStatistics);

module.exports = router;
