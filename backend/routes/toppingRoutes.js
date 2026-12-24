const express = require("express");
const router = express.Router();

const {
  getToppings
} = require("../controllers/toppingController");

// Get all available toppings
router.get("/", getToppings);

module.exports = router;