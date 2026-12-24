
const express = require("express");
const router = express.Router();

const {
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress
} = require("../controllers/addressController");
const { protect } = require("../middleware/authMiddleware");

// Get customer addresses
router.get("/", protect, getAddresses);

// Add a new customer address
router.post("/", protect, addAddress);
// Update a customer address
router.put("/:id", protect, updateAddress);
// Delete a customer address
router.delete("/:id", protect, deleteAddress);

module.exports = router;
