const express = require("express");
const router = express.Router();

const {
  getIngredients,
  createIngredient,
  updateIngredient,
  deleteIngredient,
  getInventorySummary
} = require("../controllers/inventoryController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

// ADMIN: GET ALL INGREDIENTS
router.get("/ingredients", protect, adminOnly, getIngredients);
// ADMIN: CREATE INGREDIENT
router.post("/ingredients", protect, adminOnly, createIngredient);
// ADMIN: UPDATE INGREDIENT
router.put("/ingredients/:id", protect, adminOnly, updateIngredient);
// ADMIN: DELETE INGREDIENT
router.delete("/ingredients/:id", protect, adminOnly, deleteIngredient);
// ADMIN: GET INVENTORY SUMMARY
router.get("/summary", protect, adminOnly, getInventorySummary);
module.exports = router;