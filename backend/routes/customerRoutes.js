
const express = require("express");
const router = express.Router();

const {
  getCustomers,
  getCustomerById,
  getCustomerOrders
} = require("../controllers/customerController");

const {
  protect,
  adminOnly
} = require("../middleware/authMiddleware");

// All customer management routes require admin authentication
router.use(protect, adminOnly);

router.get("/", getCustomers);
router.get("/:id", getCustomerById);
router.get("/:id/orders", getCustomerOrders);

module.exports = router;
