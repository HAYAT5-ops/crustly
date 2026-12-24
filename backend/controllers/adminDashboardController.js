
const pool = require("../config/db");

// ADMIN: DASHBOARD SUMMARY
const getDashboardSummary = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        COUNT(*)::INTEGER AS total_orders,

        COUNT(*) FILTER (
          WHERE order_status = 'pending'
        )::INTEGER AS pending_orders,

        COUNT(*) FILTER (
          WHERE order_status = 'preparing'
        )::INTEGER AS preparing_orders,

        COUNT(*) FILTER (
          WHERE order_status = 'delivered'
        )::INTEGER AS delivered_orders,

        COUNT(*) FILTER (
          WHERE order_status = 'cancelled'
        )::INTEGER AS cancelled_orders,

        COALESCE(SUM(total_amount) FILTER (
          WHERE payment_status = 'paid'
          AND order_status != 'cancelled'
        ), 0) AS collected_revenue,

        COALESCE(SUM(total_amount) FILTER (
          WHERE payment_status = 'pending'
          AND order_status != 'cancelled'
        ), 0) AS pending_payments

      FROM orders
    `);

    const customerResult = await pool.query(`
      SELECT COUNT(*)::INTEGER AS total_customers
      FROM users
      WHERE role = 'customer'
    `);

    const productResult = await pool.query(`
      SELECT COUNT(*)::INTEGER AS total_products
      FROM products
      WHERE is_available = TRUE
    `);

    res.json({
      message: "Dashboard summary retrieved successfully!",
      summary: {
        ...result.rows[0],
        total_customers: customerResult.rows[0].total_customers,
        total_products: productResult.rows[0].total_products
      }
    });

  } catch (error) {
    console.error("Dashboard summary error:", error);

    res.status(500).json({
      message: "Server error while retrieving dashboard summary."
    });
  }
};


// ADMIN: MONTHLY REVENUE ANALYTICS
const getRevenueAnalytics = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        TO_CHAR(
          DATE_TRUNC('month', created_at),
          'YYYY-MM'
        ) AS month,

        COALESCE(SUM(total_amount) FILTER (
          WHERE payment_status = 'paid'
          AND order_status != 'cancelled'
        ), 0) AS collected_revenue,

        COALESCE(SUM(total_amount) FILTER (
          WHERE payment_status = 'pending'
          AND order_status != 'cancelled'
        ), 0) AS pending_payments,

        COUNT(*)::INTEGER AS total_orders

      FROM orders

      WHERE created_at >= DATE_TRUNC('month', CURRENT_DATE)
        - INTERVAL '11 months'

      GROUP BY DATE_TRUNC('month', created_at)
      ORDER BY DATE_TRUNC('month', created_at)
    `);

    res.json({
      message: "Revenue analytics retrieved successfully!",
      months: result.rows
    });

  } catch (error) {
    console.error("Revenue analytics error:", error);

    res.status(500).json({
      message: "Server error while retrieving revenue analytics."
    });
  }
};


// ADMIN: RECENT ORDERS
const getRecentOrders = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        o.id,
        o.order_number,
        o.customer_name,
        o.customer_phone,
        o.total_amount,
        o.order_status,
        o.payment_status,
        o.created_at,
        u.email AS customer_email

      FROM orders o

      LEFT JOIN users u ON o.user_id = u.id

      ORDER BY o.created_at DESC
      LIMIT 10
    `);

    res.json({
      message: "Recent orders retrieved successfully!",
      totalOrders: result.rows.length,
      orders: result.rows
    });

  } catch (error) {
    console.error("Recent orders error:", error);

    res.status(500).json({
      message: "Server error while retrieving recent orders."
    });
  }
};


// ADMIN: BEST-SELLING PRODUCTS
const getTopProducts = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        oi.product_id,
        oi.product_name,
        SUM(oi.quantity)::INTEGER AS total_quantity_sold,
        COUNT(DISTINCT oi.order_id)::INTEGER AS total_orders,
        COALESCE(SUM(oi.item_total), 0) AS total_sales

      FROM order_items oi

      INNER JOIN orders o ON oi.order_id = o.id

      WHERE o.order_status != 'cancelled'

      GROUP BY oi.product_id, oi.product_name

      ORDER BY total_quantity_sold DESC, total_sales DESC

      LIMIT 5
    `);

    res.json({
      message: "Top products retrieved successfully!",
      totalProducts: result.rows.length,
      products: result.rows
    });

  } catch (error) {
    console.error("Top products error:", error);

    res.status(500).json({
      message: "Server error while retrieving top products."
    });
  }
};


module.exports = {
  getDashboardSummary,
  getRevenueAnalytics,
  getRecentOrders,
  getTopProducts
};
