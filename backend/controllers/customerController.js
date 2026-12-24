
const pool = require("../config/db");

// ==========================================
// ADMIN: GET ALL CUSTOMERS
// ==========================================
const getCustomers = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         u.id,
         u.full_name,
         u.email,
         u.phone,
         u.created_at,
         COUNT(o.id)::INTEGER AS total_orders,
         COALESCE(
           SUM(o.total_amount) FILTER (
             WHERE o.payment_status = 'paid'
           ),
           0
         ) AS total_spent,
         MAX(o.created_at) AS last_order_date
       FROM users u
       LEFT JOIN orders o ON o.user_id = u.id
       GROUP BY
         u.id,
         u.full_name,
         u.email,
         u.phone,
         u.created_at
       ORDER BY u.id DESC`
    );

    res.status(200).json({
      customers: result.rows
    });

  } catch (error) {
    console.error("Get customers error:", error.message);

    res.status(500).json({
      message: "Server error while fetching customers."
    });
  }
};


// ==========================================
// ADMIN: GET SINGLE CUSTOMER DETAILS
// ==========================================
const getCustomerById = async (req, res) => {
  try {
    const { id } = req.params;

    const customerResult = await pool.query(
      `SELECT
         u.id,
         u.full_name,
         u.email,
         u.phone,
         u.created_at,
         COUNT(o.id)::INTEGER AS total_orders,
         COALESCE(
           SUM(o.total_amount) FILTER (
             WHERE o.payment_status = 'paid'
           ),
           0
         ) AS total_spent,
         MAX(o.created_at) AS last_order_date
       FROM users u
       LEFT JOIN orders o ON o.user_id = u.id
       WHERE u.id = $1
       GROUP BY
         u.id,
         u.full_name,
         u.email,
         u.phone,
         u.created_at`,
      [id]
    );

    if (customerResult.rows.length === 0) {
      return res.status(404).json({
        message: "Customer not found."
      });
    }

    const ordersResult = await pool.query(
      `SELECT
         id,
         order_number,
         subtotal,
         delivery_fee,
         total_amount,
         payment_method,
         payment_status,
         order_status,
         created_at
       FROM orders
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [id]
    );

    res.status(200).json({
      customer: customerResult.rows[0],
      orders: ordersResult.rows
    });

  } catch (error) {
    console.error("Get customer details error:", error.message);

    res.status(500).json({
      message: "Server error while fetching customer details."
    });
  }
};


// ==========================================
// ADMIN: GET CUSTOMER ORDER HISTORY
// ==========================================
const getCustomerOrders = async (req, res) => {
  try {
    const { id } = req.params;

    const customerCheck = await pool.query(
      `SELECT id
       FROM users
       WHERE id = $1`,
      [id]
    );

    if (customerCheck.rows.length === 0) {
      return res.status(404).json({
        message: "Customer not found."
      });
    }

    const result = await pool.query(
      `SELECT
         id,
         order_number,
         subtotal,
         delivery_fee,
         total_amount,
         payment_method,
         payment_status,
         order_status,
         created_at
       FROM orders
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [id]
    );

    res.status(200).json({
      orders: result.rows
    });

  } catch (error) {
    console.error("Get customer orders error:", error.message);

    res.status(500).json({
      message: "Server error while fetching customer orders."
    });
  }
};


// ==========================================
// EXPORT CONTROLLER FUNCTIONS
// ==========================================
module.exports = {
  getCustomers,
  getCustomerById,
  getCustomerOrders
};
