const pool = require("../config/db");

// ADMIN: GET ALL SUPPORT MESSAGES
const getAllSupportMessages = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         id,
         user_id,
         customer_name,
         customer_email,
         subject,
         message,
         status,
         admin_reply,
         created_at,
         updated_at
       FROM support_messages
       ORDER BY created_at DESC`
    );

    res.json({
      message: "Support messages retrieved successfully!",
      totalMessages: result.rows.length,
      messages: result.rows
    });

  } catch (error) {
    console.error("Get support messages error:", error.message);

    res.status(500).json({
      message: "Server error while retrieving support messages."
    });
  }
};

// ADMIN: REPLY TO AND UPDATE SUPPORT MESSAGE
const updateSupportMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, admin_reply } = req.body;

    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
      return res.status(400).json({
        message: "Invalid support message ID."
      });
    }

    if (status === undefined && admin_reply === undefined) {
      return res.status(400).json({
        message: "Provide a status or admin reply to update."
      });
    }

    const allowedStatuses = ["open", "in_progress", "resolved"];

    if (
      status !== undefined &&
      !allowedStatuses.includes(status)
    ) {
      return res.status(400).json({
        message: "Invalid status. Use open, in_progress, or resolved."
      });
    }

    if (
      admin_reply !== undefined &&
      (typeof admin_reply !== "string" || !admin_reply.trim())
    ) {
      return res.status(400).json({
        message: "Admin reply must be valid text."
      });
    }

    const result = await pool.query(
      `UPDATE support_messages
       SET
         status = COALESCE($1, status),
         admin_reply = COALESCE($2, admin_reply),
         updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING *`,
      [
        status === undefined ? null : status,
        admin_reply === undefined ? null : admin_reply.trim(),
        id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Support message not found."
      });
    }

    res.json({
      message: "Support message updated successfully!",
      supportMessage: result.rows[0]
    });

  } catch (error) {
    console.error("Update support message error:", error.message);

    res.status(500).json({
      message: "Server error while updating support message."
    });
  }
};
// CUSTOMER: SUBMIT SUPPORT MESSAGE
const createSupportMessage = async (req, res) => {
  try {
    const userId = req.user.id;
    const { subject, message } = req.body;

    if (
      typeof subject !== "string" ||
      !subject.trim() ||
      typeof message !== "string" ||
      !message.trim()
    ) {
      return res.status(400).json({
        message: "Subject and message are required."
      });
    }

    const result = await pool.query(
      `INSERT INTO support_messages (
         user_id,
         customer_name,
         customer_email,
         subject,
         message
       )
       SELECT id, full_name, email, $1, $2
       FROM users
       WHERE id = $3
       RETURNING *`,
      [subject.trim(), message.trim(), userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Customer account not found."
      });
    }

    res.status(201).json({
      message: "Support message submitted successfully!",
      supportMessage: result.rows[0]
    });

  } catch (error) {
    console.error("Create support message error:", error.message);

    res.status(500).json({
      message: "Server error while submitting support message."
    });
  }
};
// CUSTOMER: GET MY SUPPORT MESSAGES
const getMySupportMessages = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT
         id,
         subject,
         message,
         status,
         admin_reply,
         created_at,
         updated_at
       FROM support_messages
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [userId]
    );

    res.json({
      message: "Your support messages retrieved successfully!",
      totalMessages: result.rows.length,
      messages: result.rows
    });

  } catch (error) {
    console.error("Get customer support messages error:", error.message);

    res.status(500).json({
      message: "Server error while retrieving your support messages."
    });
  }
};
// CUSTOMER: GET ONE SUPPORT MESSAGE
const getMySupportMessageById = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
      return res.status(400).json({
        message: "Invalid support message ID."
      });
    }

    const result = await pool.query(
      `SELECT
         id,
         subject,
         message,
         status,
         admin_reply,
         created_at,
         updated_at
       FROM support_messages
       WHERE id = $1 AND user_id = $2`,
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Support message not found."
      });
    }

    res.json({
      message: "Support message retrieved successfully!",
      supportMessage: result.rows[0]
    });

  } catch (error) {
    console.error("Get support message error:", error.message);

    res.status(500).json({
      message: "Server error while retrieving support message."
    });
  }
};
module.exports = {
  getAllSupportMessages,
   updateSupportMessage,
    createSupportMessage, 
     getMySupportMessages,
       getMySupportMessageById
};