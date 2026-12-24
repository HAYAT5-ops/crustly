
const pool = require("../config/db");

// ADMIN: GET ALL CUSTOMERS
const getAllCustomers = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         u.id,
         u.full_name,
         u.email,
         u.phone,
         u.created_at,
         COUNT(DISTINCT o.id)::INTEGER AS total_orders,
         COALESCE(
           SUM(o.total_amount) FILTER (
             WHERE o.order_status != 'cancelled'
           ), 0
         ) AS total_spent
       FROM users u
       LEFT JOIN orders o ON o.user_id = u.id
       WHERE u.role = 'customer'
       GROUP BY u.id
       ORDER BY u.created_at DESC`
    );

    res.json({
      message: "Customers retrieved successfully!",
      totalCustomers: result.rows.length,
      customers: result.rows
    });
  } catch (error) {
    console.error("Get customers error:", error);
    res.status(500).json({
      message: "Server error while retrieving customers."
    });
  }
};

// ADMIN: GET ONE CUSTOMER WITH ADDRESSES
const getCustomerById = async (req, res) => {
  try {
    const { id } = req.params;

    const customerResult = await pool.query(
      `SELECT id, full_name, email, phone, created_at
       FROM users
       WHERE id = $1 AND role = 'customer'`,
      [id]
    );

    if (customerResult.rows.length === 0) {
      return res.status(404).json({
        message: "Customer not found."
      });
    }

    const addressResult = await pool.query(
      `SELECT *
       FROM addresses
       WHERE user_id = $1
       ORDER BY id DESC`,
      [id]
    );

    const statsResult = await pool.query(
      `SELECT
         COUNT(*) FILTER (
           WHERE order_status != 'cancelled'
         )::INTEGER AS total_orders,
         COUNT(*) FILTER (
           WHERE order_status = 'delivered'
         )::INTEGER AS completed_orders,
         COALESCE(
           SUM(total_amount) FILTER (
             WHERE order_status != 'cancelled'
           ), 0
         ) AS total_spent
       FROM orders
       WHERE user_id = $1`,
      [id]
    );

    res.json({
      message: "Customer details retrieved successfully!",
      customer: {
        ...customerResult.rows[0],
        addresses: addressResult.rows,
        statistics: statsResult.rows[0]
      }
    });
  } catch (error) {
    console.error("Get customer details error:", error);
    res.status(500).json({
      message: "Server error while retrieving customer details."
    });
  }
};

// ADMIN: GET CUSTOMER ORDER HISTORY
const getCustomerOrders = async (req, res) => {
  try {
    const { id } = req.params;

    const customerResult = await pool.query(
      `SELECT id, full_name, email
       FROM users
       WHERE id = $1 AND role = 'customer'`,
      [id]
    );

    if (customerResult.rows.length === 0) {
      return res.status(404).json({
        message: "Customer not found."
      });
    }

    const ordersResult = await pool.query(
      `SELECT
         o.id,
         o.order_number,
         o.order_status,
         o.subtotal,
         o.delivery_fee,
         o.total_amount,
         o.payment_method,
         o.payment_status,
         o.delivery_address,
         o.created_at
       FROM orders o
       WHERE o.user_id = $1
       ORDER BY o.created_at DESC`,
      [id]
    );

    res.json({
      message: "Customer order history retrieved successfully!",
      customer: customerResult.rows[0],
      totalOrders: ordersResult.rows.length,
      orders: ordersResult.rows
    });
  } catch (error) {
    console.error("Get customer orders error:", error);
    res.status(500).json({
      message: "Server error while retrieving customer orders."
    });
  }
};

// ADMIN: GET CUSTOMER STATISTICS
const getCustomerStatistics = async (req, res) => {
  try {
    const { id } = req.params;

    const customerResult = await pool.query(
      `SELECT id, full_name, email
       FROM users
       WHERE id = $1 AND role = 'customer'`,
      [id]
    );

    if (customerResult.rows.length === 0) {
      return res.status(404).json({
        message: "Customer not found."
      });
    }

    const result = await pool.query(
      `SELECT
         COUNT(*)::INTEGER AS total_orders,
         COUNT(*) FILTER (
           WHERE order_status = 'delivered'
         )::INTEGER AS completed_orders,
         COUNT(*) FILTER (
           WHERE order_status = 'cancelled'
         )::INTEGER AS cancelled_orders,
         COALESCE(
           SUM(total_amount) FILTER (
             WHERE order_status != 'cancelled'
           ), 0
         ) AS total_spent,
         COALESCE(
           AVG(total_amount) FILTER (
             WHERE order_status != 'cancelled'
           ), 0
         ) AS average_order_value,
         MAX(created_at) AS last_order_date
       FROM orders
       WHERE user_id = $1`,
      [id]
    );

    res.json({
      message: "Customer statistics retrieved successfully!",
      customer: customerResult.rows[0],
      statistics: result.rows[0]
    });
  } catch (error) {
    console.error("Get customer statistics error:", error);
    res.status(500).json({
      message: "Server error while retrieving customer statistics."
    });
  }
};

module.exports = {
  getAllCustomers,
  getCustomerById,
  getCustomerOrders,
  getCustomerStatistics
};
