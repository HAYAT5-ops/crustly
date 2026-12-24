const pool = require("../config/db");

// GET ALL CATEGORIES
const getCategories = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, description, image_url
       FROM categories
       ORDER BY id ASC`
    );

    res.json({
      message: "Categories retrieved successfully!",
      categories: result.rows
    });
  } catch (error) {
    console.error("Get categories error:", error.message);
    res.status(500).json({
      message: "Server error while retrieving categories."
    });
  }
};

module.exports = { getCategories };