const express = require("express");
const router = express.Router();

const {
  getPaymentInstructions,
  submitPaymentReference,
} = require("../controllers/paymentController");

const { protect } = require("../middleware/authMiddleware");

// Get Telebirr payment instructions
router.get("/instructions", getPaymentInstructions);

// Customer submits a Telebirr transaction reference
router.post("/:id/reference", protect, submitPaymentReference);

module.exports = router;