
const express = require("express");
const router = express.Router();

const {
  getSettings,
  updateSettings
} = require("../controllers/settingsController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

// GET RESTAURANT SETTINGS
router.get("/", protect, adminOnly, getSettings);

// UPDATE RESTAURANT SETTINGS
router.put("/", protect, adminOnly, updateSettings);

module.exports = router;
