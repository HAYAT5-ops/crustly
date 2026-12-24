const pool = require("../config/db");

// GET ALL AVAILABLE TOPPINGS
const getToppings = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, price, is_available
       FROM toppings
       WHERE is_available = TRUE
       ORDER BY id ASC`
    );

    res.json({
      message: "Toppings retrieved successfully!",
      toppings: result.rows
    });
  } catch (error) {
    console.error("Get toppings error:", error.message);
    res.status(500).json({
      message: "Server error while retrieving toppings."
    });
  }
};

module.exports = { getToppings };