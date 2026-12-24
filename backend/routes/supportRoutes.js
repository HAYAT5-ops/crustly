const express = require("express");
const router = express.Router();

const {
  getAllSupportMessages,
   updateSupportMessage,
     createSupportMessage,
       getMySupportMessages,
        getMySupportMessageById
} = require("../controllers/supportController");

const {
  protect,
  adminOnly
} = require("../middleware/authMiddleware");

// ADMIN: GET ALL SUPPORT MESSAGES
router.get("/", protect, adminOnly, getAllSupportMessages);
// ADMIN: UPDATE SUPPORT MESSAGE
router.put("/:id", protect, adminOnly, updateSupportMessage);
// CUSTOMER: SUBMIT SUPPORT MESSAGE
router.post("/", protect, createSupportMessage);
// CUSTOMER: GET MY SUPPORT MESSAGES
router.get("/my-messages", protect, getMySupportMessages);
// CUSTOMER: GET ONE SUPPORT MESSAGE
router.get("/:id", protect, getMySupportMessageById);

module.exports = router;