
const express = require("express");
const router = express.Router();

const {
  register,
  login,
  changePassword
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

// Registration route
router.post("/register", register);

// Login route
router.post("/login", login);

// Change customer password (authenticated)
router.put("/change-password", protect, changePassword);

module.exports = router;
