
const pool = require("../config/db");

// GET RESTAURANT SETTINGS
const getSettings = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT *
       FROM restaurant_settings
       WHERE id = 1`
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Restaurant settings not found."
      });
    }

    res.json({
      message: "Restaurant settings retrieved successfully!",
      settings: result.rows[0]
    });
  } catch (error) {
    console.error("Get settings error:", error.message);

    res.status(500).json({
      message: "Server error while retrieving settings."
    });
  }
};

// UPDATE RESTAURANT SETTINGS
const updateSettings = async (req, res) => {
  try {
    const {
      restaurantName,
      email,
      phone,
      address,
      openingTime,
      closingTime,
      deliveryFee,
      minimumOrder,
      orderNotifications,
      emailNotifications,
      lowStockAlerts,
      acceptingOrders
    } = req.body;

    if (
      typeof restaurantName !== "string" ||
      !restaurantName.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof phone !== "string" ||
      !phone.trim() ||
      typeof address !== "string" ||
      !address.trim()
    ) {
      return res.status(400).json({
        message: "Restaurant name, email, phone, and address are required."
      });
    }

    if (
      !Number.isFinite(Number(deliveryFee)) ||
      Number(deliveryFee) < 0 ||
      !Number.isFinite(Number(minimumOrder)) ||
      Number(minimumOrder) < 0
    ) {
      return res.status(400).json({
        message: "Delivery fee and minimum order must be valid non-negative numbers."
      });
    }

    const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

    if (
      typeof openingTime !== "string" ||
      !timePattern.test(openingTime) ||
      typeof closingTime !== "string" ||
      !timePattern.test(closingTime)
    ) {
      return res.status(400).json({
        message: "Please provide valid opening and closing times."
      });
    }

    const booleanSettings = [
      orderNotifications,
      emailNotifications,
      lowStockAlerts,
      acceptingOrders
    ];

    if (!booleanSettings.every(value => typeof value === "boolean")) {
      return res.status(400).json({
        message: "Notification and order preferences must be true or false."
      });
    }

    const result = await pool.query(
      `UPDATE restaurant_settings
       SET
         restaurant_name = $1,
         email = $2,
         phone = $3,
         address = $4,
         opening_time = $5,
         closing_time = $6,
         delivery_fee = $7,
         minimum_order = $8,
         order_notifications = $9,
         email_notifications = $10,
         low_stock_alerts = $11,
         accepting_orders = $12,
         updated_at = CURRENT_TIMESTAMP
       WHERE id = 1
       RETURNING *`,
      [
        restaurantName.trim(),
        email.trim(),
        phone.trim(),
        address.trim(),
        openingTime,
        closingTime,
        Number(deliveryFee),
        Number(minimumOrder),
        orderNotifications,
        emailNotifications,
        lowStockAlerts,
        acceptingOrders
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Restaurant settings not found."
      });
    }

    res.json({
      message: "Restaurant settings updated successfully!",
      settings: result.rows[0]
    });
  } catch (error) {
    console.error("Update settings error:", error.message);

    res.status(500).json({
      message: "Server error while updating settings."
    });
  }
};

module.exports = {
  getSettings,
  updateSettings
};
