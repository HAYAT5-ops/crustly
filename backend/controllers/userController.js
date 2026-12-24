
const pool = require("../config/db");

// GET CUSTOMER PROFILE
const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT id, full_name, email, phone, role, created_at
       FROM users
       WHERE id = $1`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "User not found."
      });
    }

    res.json({
      message: "Profile retrieved successfully!",
      user: result.rows[0]
    });

  } catch (error) {
    console.error("Profile error:", error.message);

    res.status(500).json({
      message: "Server error while retrieving profile."
    });
  }
};

// UPDATE CUSTOMER PROFILE
const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { full_name, email, phone } = req.body;

    if (!full_name || !email || !phone) {
      return res.status(400).json({
        message: "Name, email, and phone are required."
      });
    }

    const result = await pool.query(
      `UPDATE users
       SET full_name = $1,
           email = $2,
           phone = $3
       WHERE id = $4
       RETURNING id, full_name, email, phone, role`,
      [full_name.trim(), email.trim().toLowerCase(), phone.trim(), userId]
    );

    res.json({
      message: "Profile updated successfully!",
      user: result.rows[0]
    });

  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        message: "Email or phone number is already in use."
      });
    }

    console.error("Update profile error:", error.message);

    res.status(500).json({
      message: "Server error while updating profile."
    });
  }
};

module.exports = { getProfile, updateProfile };