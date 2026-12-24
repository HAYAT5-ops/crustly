
const pool = require("../config/db");

// GET CUSTOMER ADDRESSES
const getAddresses = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT *
       FROM addresses
       WHERE user_id = $1
       ORDER BY is_default DESC, created_at DESC`,
      [req.user.id]
    );

    res.json({
      message: "Addresses retrieved successfully!",
      addresses: result.rows
    });

  } catch (error) {
    console.error("Get addresses error:", error.message);

    res.status(500).json({
      message: "Server error while retrieving addresses."
    });
  }
};

// ADD CUSTOMER ADDRESS
const addAddress = async (req, res) => {
  try {
    const {
      label,
      street_address,
      city,
      additional_info,
      is_default
    } = req.body;

    if (!street_address || !street_address.trim()) {
      return res.status(400).json({
        message: "Street address is required."
      });
    }

    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      if (is_default === true) {
        await client.query(
          "UPDATE addresses SET is_default = FALSE WHERE user_id = $1",
          [req.user.id]
        );
      }

      const result = await client.query(
        `INSERT INTO addresses
         (user_id, label, street_address, city, additional_info, is_default)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [
          req.user.id,
          label || "Home",
          street_address.trim(),
          city || "Addis Ababa",
          additional_info || null,
          is_default === true
        ]
      );

      await client.query("COMMIT");

      res.status(201).json({
        message: "Address added successfully!",
        address: result.rows[0]
      });

    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }

  } catch (error) {
    console.error("Add address error:", error.message);

    res.status(500).json({
      message: "Server error while adding address."
    });
  }
};

// UPDATE CUSTOMER ADDRESS
const updateAddress = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      label,
      street_address,
      city,
      additional_info,
      is_default
    } = req.body;

    if (!street_address || !street_address.trim()) {
      return res.status(400).json({
        message: "Street address is required."
      });
    }

    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      if (is_default === true) {
        await client.query(
          "UPDATE addresses SET is_default = FALSE WHERE user_id = $1",
          [req.user.id]
        );
      }

      const result = await client.query(
        `UPDATE addresses
         SET label = $1,
             street_address = $2,
             city = $3,
             additional_info = $4,
             is_default = $5
         WHERE id = $6 AND user_id = $7
         RETURNING *`,
        [
          label || "Home",
          street_address.trim(),
          city || "Addis Ababa",
          additional_info || null,
          is_default === true,
          id,
          req.user.id
        ]
      );

      if (result.rows.length === 0) {
        await client.query("ROLLBACK");

        return res.status(404).json({
          message: "Address not found."
        });
      }

      await client.query("COMMIT");

      res.json({
        message: "Address updated successfully!",
        address: result.rows[0]
      });

    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }

  } catch (error) {
    console.error("Update address error:", error.message);

    res.status(500).json({
      message: "Server error while updating address."
    });
  }
};

// DELETE CUSTOMER ADDRESS
const deleteAddress = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `DELETE FROM addresses
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Address not found."
      });
    }

    res.json({
      message: "Address deleted successfully!"
    });

  } catch (error) {
    console.error("Delete address error:", error.message);

    res.status(500).json({
      message: "Server error while deleting address."
    });
  }
};

module.exports = {
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress
};