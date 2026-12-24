
const express = require("express");
const router = express.Router();

const {
  getProfile,
  updateProfile
} = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");

// Get logged-in customer's profile
router.get("/profile", protect, getProfile);
// Update logged-in customer's profile
router.put("/profile", protect, updateProfile);
module.exports = router;
