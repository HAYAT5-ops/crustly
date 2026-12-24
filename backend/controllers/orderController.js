
const pool = require("../config/db");
const crypto = require("crypto");

const DELIVERY_FEE = 80;

// CUSTOM PIZZA PRICES
const CUSTOM_PIZZA_PRICES = {
  sizes: {
    Small: 350,
    Medium: 450,
    Large: 550
  },
  crusts: {
    Thin: 0,
    Classic: 50,
    Stuffed: 120
  },
  sauces: {
    Tomato: 0,
    BBQ: 30,
    Alfredo: 40
  },
  cheeses: {
    Mozzarella: 0,
    Cheddar: 40,
    "Extra Cheese": 80
  }
};

// CUSTOM TOPPING IDs
const CUSTOM_TOPPING_IDS = {
  Pepperoni: 2,
  Chicken: 8,
  Mushrooms: 3,
  "Black Olives": 4,
  Onions: 6,
  "Bell Peppers": 7
};

// HELPER: GET ORDER ITEMS
const getOrderItems = async (orderId) => {
  const result = await pool.query(
    `SELECT
       id,
       order_id,
       product_id,
       product_name,
       quantity,
       unit_price,
       selected_toppings,
       customization,
       item_total
     FROM order_items
     WHERE order_id = $1
     ORDER BY id ASC`,
    [orderId]
  );

  return result.rows;
};

// CREATE CUSTOMER ORDER
const createOrder = async (req, res) => {
  let client;

  try {
    client = await pool.connect();

    const userId = req.user.id;

    const {
      address_id,
      items,
      payment_method = "cash_on_delivery",
      notes
    } = req.body;

    if (
      !address_id ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return res.status(400).json({
        message: "Please provide a delivery address and at least one order item."
      });
    }

    if (
      typeof payment_method !== "string" ||
      !payment_method.trim()
    ) {
      return res.status(400).json({
        message: "Invalid payment method."
      });
    }

    await client.query("BEGIN");

    // CUSTOMER INFORMATION
    const userResult = await client.query(
      `SELECT id, full_name, email, phone
       FROM users
       WHERE id = $1`,
      [userId]
    );

    if (userResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        message: "Customer account not found."
      });
    }

    const customer = userResult.rows[0];

    // VERIFY DELIVERY ADDRESS
    const addressResult = await client.query(
      `SELECT *
       FROM addresses
       WHERE id = $1 AND user_id = $2`,
      [address_id, userId]
    );

    if (addressResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        message: "Delivery address not found."
      });
    }

    const address = addressResult.rows[0];

    const deliveryAddress = [
      address.street_address,
      address.city,
      address.additional_info
    ].filter(Boolean).join(", ");

    let subtotal = 0;
    const preparedItems = [];

    // VALIDATE AND PREPARE ORDER ITEMS
    for (const item of items) {
      const quantity = Number(item.quantity);

      if (
        !Number.isInteger(quantity) ||
        quantity <= 0 ||
        quantity > 50
      ) {
        await client.query("ROLLBACK");

        return res.status(400).json({
          message: "Invalid item quantity. Quantity must be between 1 and 50."
        });
      }

      // CUSTOM PIZZA
      if (
        item.product_id === undefined ||
        item.product_id === null ||
        item.product_id === ""
      ) {
        const customization = item.customization || {
          size: item.size,
          crust: item.crust,
          sauce: item.sauce,
          cheese: item.cheese
        };

        const {
          size,
          crust,
          sauce,
          cheese
        } = customization;

        if (
          !Object.prototype.hasOwnProperty.call(
            CUSTOM_PIZZA_PRICES.sizes,
            size
          ) ||
          !Object.prototype.hasOwnProperty.call(
            CUSTOM_PIZZA_PRICES.crusts,
            crust
          ) ||
          !Object.prototype.hasOwnProperty.call(
            CUSTOM_PIZZA_PRICES.sauces,
            sauce
          ) ||
          !Object.prototype.hasOwnProperty.call(
            CUSTOM_PIZZA_PRICES.cheeses,
            cheese
          )
        ) {
          await client.query("ROLLBACK");

          return res.status(400).json({
            message: "Invalid custom pizza options."
          });
        }

        const submittedToppings = item.toppings || [];

        if (!Array.isArray(submittedToppings)) {
          await client.query("ROLLBACK");

          return res.status(400).json({
            message: "Invalid custom pizza toppings."
          });
        }

        const toppingIds = submittedToppings.map((topping) => {
          if (typeof topping === "number") {
            return topping;
          }

          if (typeof topping === "string") {
            return CUSTOM_TOPPING_IDS[topping];
          }

          return null;
        });

        if (
          toppingIds.some(
            (id) => !Number.isInteger(id) || id <= 0
          ) ||
          new Set(toppingIds).size !== toppingIds.length
        ) {
          await client.query("ROLLBACK");

          return res.status(400).json({
            message: "One or more custom toppings are invalid or duplicated."
          });
        }

        let selectedToppings = [];
        let toppingsTotal = 0;

        if (toppingIds.length > 0) {
          const toppingResult = await client.query(
            `SELECT id, name, price
             FROM toppings
             WHERE id = ANY($1::int[])
               AND is_available = TRUE`,
            [toppingIds]
          );

          if (toppingResult.rows.length !== toppingIds.length) {
            await client.query("ROLLBACK");

            return res.status(400).json({
              message: "One or more selected toppings are unavailable."
            });
          }

          selectedToppings = toppingResult.rows.map((topping) => ({
            id: topping.id,
            name: topping.name,
            price: Number(topping.price)
          }));

          toppingsTotal = selectedToppings.reduce(
            (sum, topping) => sum + topping.price,
            0
          );
        }

        const basePrice =
          CUSTOM_PIZZA_PRICES.sizes[size] +
          CUSTOM_PIZZA_PRICES.crusts[crust] +
          CUSTOM_PIZZA_PRICES.sauces[sauce] +
          CUSTOM_PIZZA_PRICES.cheeses[cheese];

        const unitPrice = basePrice + toppingsTotal;
        const itemTotal = unitPrice * quantity;

        subtotal += itemTotal;

        preparedItems.push({
          product_id: null,
          product_name: `Custom Pizza (${size})`,
          quantity,
          unit_price: unitPrice,
          selected_toppings: selectedToppings,
          customization: {
            size,
            crust,
            sauce,
            cheese
          },
          item_total: itemTotal
        });

        continue;
      }

      // REGULAR DATABASE PRODUCT
      const productId = Number(item.product_id);

      if (
        !Number.isInteger(productId) ||
        productId <= 0
      ) {
        await client.query("ROLLBACK");

        return res.status(400).json({
          message: "Invalid product."
        });
      }

      const productResult = await client.query(
        `SELECT id, name, price, is_available
         FROM products
         WHERE id = $1`,
        [productId]
      );

      if (
        productResult.rows.length === 0 ||
        !productResult.rows[0].is_available
      ) {
        await client.query("ROLLBACK");

        return res.status(400).json({
          message: `Product ${productId} is unavailable.`
        });
      }

      const product = productResult.rows[0];

      const submittedToppings =
        item.selected_toppings || item.toppings || [];

      if (!Array.isArray(submittedToppings)) {
        await client.query("ROLLBACK");

        return res.status(400).json({
          message: "Invalid selected toppings."
        });
      }

      const toppingIds = submittedToppings.map((topping) =>
        Number(
          typeof topping === "object"
            ? topping.id ?? topping.topping_id
            : topping
        )
      );

      if (
        toppingIds.some(
          (id) => !Number.isInteger(id) || id <= 0
        ) ||
        new Set(toppingIds).size !== toppingIds.length
      ) {
        await client.query("ROLLBACK");

        return res.status(400).json({
          message: "Invalid or duplicate topping selection."
        });
      }

      let selectedToppings = [];
      let toppingsTotal = 0;

      if (toppingIds.length > 0) {
        const toppingResult = await client.query(
          `SELECT id, name, price
           FROM toppings
           WHERE id = ANY($1::int[])
             AND is_available = TRUE`,
          [toppingIds]
        );

        if (toppingResult.rows.length !== toppingIds.length) {
          await client.query("ROLLBACK");

          return res.status(400).json({
            message: `One or more toppings for ${product.name} are unavailable.`
          });
        }

        selectedToppings = toppingResult.rows.map((topping) => ({
          id: topping.id,
          name: topping.name,
          price: Number(topping.price)
        }));

        toppingsTotal = selectedToppings.reduce(
          (sum, topping) => sum + topping.price,
          0
        );
      }

      const unitPrice = Number(product.price) + toppingsTotal;
      const itemTotal = unitPrice * quantity;

      subtotal += itemTotal;

      preparedItems.push({
        product_id: product.id,
        product_name: product.name,
        quantity,
        unit_price: unitPrice,
        selected_toppings: selectedToppings,
        customization: {},
        item_total: itemTotal
      });
    }

    const totalAmount = subtotal + DELIVERY_FEE;

    // GENERATE ORDER NUMBER
    const orderNumber =
      `CR-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

    // CREATE ORDER
    const orderResult = await client.query(
      `INSERT INTO orders (
        user_id,
        address_id,
        order_number,
        customer_name,
        customer_phone,
        delivery_address,
        subtotal,
        delivery_fee,
        total_amount,
        payment_method,
        payment_status,
        order_status,
        notes
      )
      VALUES (
        $1, $2, $3, $4, $5, $6, $7,
        $8, $9, $10, 'pending', 'pending', $11
      )
      RETURNING *`,
      [
        userId,
        address_id,
        orderNumber,
        customer.full_name,
        customer.phone,
        deliveryAddress,
        subtotal,
        DELIVERY_FEE,
        totalAmount,
        payment_method,
        notes || null
      ]
    );

    const order = orderResult.rows[0];

    // SAVE ORDER ITEMS
    for (const item of preparedItems) {
      await client.query(
        `INSERT INTO order_items (
          order_id,
          product_id,
          product_name,
          quantity,
          unit_price,
          selected_toppings,
          item_total,
          customization
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          order.id,
          item.product_id,
          item.product_name,
          item.quantity,
          item.unit_price,
          JSON.stringify(item.selected_toppings),
          item.item_total,
          JSON.stringify(item.customization)
        ]
      );
    }

    // CREATE PAYMENT
    await client.query(
      `INSERT INTO payments (
        order_id,
        amount,
        payment_method,
        payment_status
      )
      VALUES ($1, $2, $3, 'pending')`,
      [
        order.id,
        totalAmount,
        payment_method
      ]
    );

    // RECORD INITIAL ORDER STATUS
    await client.query(
      `INSERT INTO order_status_history (
        order_id,
        previous_status,
        new_status,
        changed_by,
        notes
      )
      VALUES ($1, $2, $3, $4, $5)`,
      [
        order.id,
        null,
        "pending",
        userId,
        "Order created successfully."
      ]
    );

    await client.query("COMMIT");

    return res.status(201).json({
      message: "Order placed successfully!",
      order,
      items: preparedItems
    });

  } catch (error) {
    if (client) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error(
          "Order rollback error:",
          rollbackError.message
        );
      }
    }

    console.error("Create order error:", error.message);

    return res.status(500).json({
      message: "Server error while creating order."
    });

  } finally {
    if (client) {
      client.release();
    }
  }
};

// GET CUSTOMER ORDERS
const getMyOrders = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT
         o.*,

         COALESCE(
           (
             SELECT p.payment_status
             FROM payments p
             WHERE p.order_id = o.id
             ORDER BY p.created_at DESC
             LIMIT 1
           ),
           o.payment_status
         ) AS current_payment_status,

         (
           SELECT p.transaction_reference
           FROM payments p
           WHERE p.order_id = o.id
           ORDER BY p.created_at DESC
           LIMIT 1
         ) AS transaction_reference,

         COALESCE(
           (
             SELECT json_agg(oi ORDER BY oi.id ASC)
             FROM order_items oi
             WHERE oi.order_id = o.id
           ),
           '[]'::json
         ) AS items

       FROM orders o
       WHERE o.user_id = $1
       ORDER BY o.created_at DESC`,
      [userId]
    );

    return res.status(200).json({
      message: "Orders retrieved successfully.",
      orders: result.rows
    });

  } catch (error) {
    console.error("Get customer orders error:", error.message);

    return res.status(500).json({
      message: "Server error while retrieving orders."
    });
  }
};

// GET SINGLE CUSTOMER ORDER
const getOrderById = async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    const userId = req.user.id;

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        message: "Invalid order ID."
      });
    }

    const result = await pool.query(
      `SELECT
         o.*,
         COALESCE(
           (
             SELECT json_agg(oi ORDER BY oi.id ASC)
             FROM order_items oi
             WHERE oi.order_id = o.id
           ),
           '[]'::json
         ) AS items
       FROM orders o
       WHERE o.id = $1 AND o.user_id = $2`,
      [orderId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Order not found."
      });
    }

    return res.status(200).json({
      message: "Order retrieved successfully.",
      order: result.rows[0]
    });

  } catch (error) {
    console.error("Get order by ID error:", error.message);

    return res.status(500).json({
      message: "Server error while retrieving orders."
    });
  }
};

// CANCEL CUSTOMER ORDER
const cancelOrder = async (req, res) => {
  let client;
  let transactionStarted = false;

  try {
    client = await pool.connect();

    const orderId = Number(req.params.id);
    const userId = req.user.id;

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        message: "Invalid order ID."
      });
    }

    await client.query("BEGIN");
    transactionStarted = true;

    // LOCK CUSTOMER ORDER
    const orderResult = await client.query(
      `SELECT id, order_status
       FROM orders
       WHERE id = $1 AND user_id = $2
       FOR UPDATE`,
      [orderId, userId]
    );

    if (orderResult.rows.length === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        message: "Order not found."
      });
    }

    const currentStatus = orderResult.rows[0].order_status;

    // ONLY PENDING ORDERS CAN BE CANCELLED
    if (currentStatus !== "pending") {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(400).json({
        message: "Only pending orders can be cancelled."
      });
    }

    // LOCK PAYMENT RECORDS
    const paymentResult = await client.query(
      `SELECT id, payment_status, payment_method
       FROM payments
       WHERE order_id = $1
       FOR UPDATE`,
      [orderId]
    );

    // SUBMITTED OR PAID PAYMENTS NEED MANUAL REVIEW
    const paymentReviewRequired = paymentResult.rows.some(
      (payment) =>
        payment.payment_status === "submitted" ||
        payment.payment_status === "paid"
    );

    // CANCEL ONLY PENDING OR REJECTED PAYMENTS
    // SUBMITTED AND PAID PAYMENTS ARE PRESERVED
    await client.query(
      `UPDATE payments
       SET payment_status = 'cancelled'
       WHERE order_id = $1
         AND payment_status IN ('pending', 'rejected')`,
      [orderId]
    );

    // CANCEL ORDER
    const updateResult = await client.query(
      `UPDATE orders
       SET order_status = 'cancelled',
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING *`,
      [orderId]
    );

    // RECORD ORDER STATUS HISTORY
    const historyNote = paymentReviewRequired
      ? "Order cancelled by customer. Payment requires manual admin review."
      : "Order cancelled by customer.";

    await client.query(
      `INSERT INTO order_status_history (
        order_id,
        previous_status,
        new_status,
        changed_by,
        notes
      )
      VALUES ($1, $2, $3, $4, $5)`,
      [
        orderId,
        currentStatus,
        "cancelled",
        userId,
        historyNote
      ]
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(200).json({
      message: paymentReviewRequired
        ? "Order cancelled successfully. Your payment requires manual admin review."
        : "Order cancelled successfully.",
      order: updateResult.rows[0],
      payment_review_required: paymentReviewRequired
    });

  } catch (error) {
    if (client && transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error(
          "Cancellation rollback error:",
          rollbackError.message
        );
      }
    }

    console.error("Cancel order error:", error.message);

    return res.status(500).json({
      message: "Server error while cancelling order."
    });

  } finally {
    if (client) {
      client.release();
    }
  }
};

// GET ALL ORDERS (ADMIN)
const getAllOrders = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         o.*,
         u.email AS customer_email,
         COALESCE(
           (
             SELECT json_agg(oi ORDER BY oi.id ASC)
             FROM order_items oi
             WHERE oi.order_id = o.id
           ),
           '[]'::json
         ) AS items,
         (
           SELECT json_build_object(
             'id', p.id,
             'amount', p.amount,
             'payment_method', p.payment_method,
             'payment_status', p.payment_status,
             'transaction_reference', p.transaction_reference,
             'paid_at', p.paid_at
           )
           FROM payments p
           WHERE p.order_id = o.id
           ORDER BY p.created_at DESC
           LIMIT 1
         ) AS payment
       FROM orders o
       LEFT JOIN users u ON u.id = o.user_id
       ORDER BY o.created_at DESC`
    );

    return res.status(200).json({
      message: "Orders retrieved successfully.",
      orders: result.rows
    });

  } catch (error) {
    console.error("Get all orders error:", error.message);

    return res.status(500).json({
      message: "Server error while retrieving orders."
    });
  }
};

// UPDATE ORDER STATUS (ADMIN)
const updateOrderStatus = async (req, res) => {
  let client;
  let transactionStarted = false;

  try {
    client = await pool.connect();

    const orderId = Number(req.params.id);
    const { order_status } = req.body;

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        message: "Invalid order ID."
      });
    }

    const allowedTransitions = {
      pending: ["confirmed", "cancelled"],
      confirmed: ["preparing", "cancelled"],
      preparing: ["ready", "cancelled"],
      ready: ["delivered"],
      delivered: [],
      cancelled: []
    };

    await client.query("BEGIN");
    transactionStarted = true;

    const orderResult = await client.query(
      `SELECT id, user_id, order_number, order_status
       FROM orders
       WHERE id = $1
       FOR UPDATE`,
      [orderId]
    );

    if (orderResult.rows.length === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        message: "Order not found."
      });
    }

    const currentOrder = orderResult.rows[0];
    const currentStatus = currentOrder.order_status;

    if (
      !allowedTransitions[currentStatus] ||
      !allowedTransitions[currentStatus].includes(order_status)
    ) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(400).json({
        message: `Cannot change order status from ${currentStatus} to ${order_status}.`
      });
    }

    const result = await client.query(
      `UPDATE orders
       SET order_status = $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [order_status, orderId]
    );

    // RECORD ORDER STATUS HISTORY
    await client.query(
      `INSERT INTO order_status_history (
        order_id,
        previous_status,
        new_status,
        changed_by,
        notes
      )
      VALUES ($1, $2, $3, $4, $5)`,
      [
        orderId,
        currentStatus,
        order_status,
        req.user?.id || null,
        `Order status changed from ${currentStatus} to ${order_status}`
      ]
    );

    // CUSTOMER NOTIFICATIONS
    const notificationMessages = {
      confirmed: {
        title: "Order Confirmed!",
        message: `Your order ${currentOrder.order_number} has been confirmed.`
      },
      preparing: {
        title: "Pizza Preparation Started!",
        message: `Our chefs are preparing your order ${currentOrder.order_number}.`
      },
      ready: {
        title: "Order Ready!",
        message: `Your order ${currentOrder.order_number} is ready for delivery.`
      },
      delivered: {
        title: "Order Delivered!",
        message: `Your order ${currentOrder.order_number} has been delivered. Enjoy your pizza!`
      },
      cancelled: {
        title: "Order Cancelled",
        message: `Your order ${currentOrder.order_number} has been cancelled.`
      }
    };

    const notification = notificationMessages[order_status];

    if (notification) {
      await client.query(
        `INSERT INTO notifications (
          user_id,
          order_id,
          title,
          message,
          type
        )
        VALUES ($1, $2, $3, $4, $5)`,
        [
          currentOrder.user_id,
          orderId,
          notification.title,
          notification.message,
          "order_update"
        ]
      );
    }

    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(200).json({
      message: "Order status updated, history recorded, and customer notification created successfully!",
      order: result.rows[0]
    });

  } catch (error) {
    if (client && transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error(
          "Transaction rollback error:",
          rollbackError.message
        );
      }
    }

    console.error("Update order status error:", error.message);

    return res.status(500).json({
      message: "Server error while updating order status."
    });

  } finally {
    if (client) {
      client.release();
    }
  }
};

// GET ORDER STATUS HISTORY
const getOrderStatusHistory = async (req, res) => {
  try {
    const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        message: "Invalid order ID."
      });
    }

    const orderResult = await pool.query(
      `SELECT id
       FROM orders
       WHERE id = $1`,
      [orderId]
    );

    if (orderResult.rows.length === 0) {
      return res.status(404).json({
        message: "Order not found."
      });
    }

    const historyResult = await pool.query(
      `SELECT
         h.id,
         h.order_id,
         h.previous_status,
         h.new_status,
         h.notes,
         h.created_at,
         u.full_name AS changed_by_name
       FROM order_status_history h
       LEFT JOIN users u ON h.changed_by = u.id
       WHERE h.order_id = $1
       ORDER BY h.created_at ASC`,
      [orderId]
    );

    return res.status(200).json({
      message: "Order status history retrieved successfully.",
      history: historyResult.rows
    });

  } catch (error) {
    console.error("Get order status history error:", error.message);

    return res.status(500).json({
      message: "Server error while retrieving order status history."
    });
  }
};

// GET CUSTOMER DASHBOARD SUMMARY
const getCustomerDashboardSummary = async (req, res) => {
  try {
    const userId = req.user.id;

    const summaryResult = await pool.query(
      `SELECT
         u.full_name,
         COUNT(o.id)::int AS total_orders,
         COUNT(o.id) FILTER (
           WHERE o.order_status NOT IN ('delivered', 'cancelled')
         )::int AS active_orders,
         COALESCE(
           SUM(o.total_amount) FILTER (
             WHERE o.order_status = 'delivered'
                OR o.payment_status = 'paid'
           ),
           0
         ) AS total_spent
       FROM users u
       LEFT JOIN orders o ON o.user_id = u.id
       WHERE u.id = $1
       GROUP BY u.id, u.full_name`,
      [userId]
    );

    if (summaryResult.rows.length === 0) {
      return res.status(404).json({
        message: "Customer account not found."
      });
    }

    const favoriteResult = await pool.query(
      `SELECT
         oi.product_name,
         SUM(oi.quantity)::int AS total_quantity
       FROM order_items oi
       INNER JOIN orders o ON o.id = oi.order_id
       WHERE o.user_id = $1
         AND o.order_status != 'cancelled'
       GROUP BY oi.product_name
       ORDER BY SUM(oi.quantity) DESC, COUNT(*) DESC
       LIMIT 1`,
      [userId]
    );

    const recentOrdersResult = await pool.query(
      `SELECT
         o.id,
         o.order_number,
         o.created_at,
         o.order_status,
         o.total_amount,
         COALESCE(
           (
             SELECT json_agg(
               json_build_object(
                 'product_name', oi.product_name,
                 'quantity', oi.quantity
               )
               ORDER BY oi.id ASC
             )
             FROM order_items oi
             WHERE oi.order_id = o.id
           ),
           '[]'::json
         ) AS items
       FROM orders o
       WHERE o.user_id = $1
       ORDER BY o.created_at DESC
       LIMIT 5`,
      [userId]
    );

    const summary = summaryResult.rows[0];

    return res.status(200).json({
      message: "Customer dashboard data retrieved successfully.",
      customer: {
        full_name: summary.full_name
      },
      stats: {
        total_orders: summary.total_orders,
        active_orders: summary.active_orders,
        favorite_pizza:
          favoriteResult.rows[0]?.product_name || null,
        total_spent: Number(summary.total_spent)
      },
      recent_orders: recentOrdersResult.rows
    });

  } catch (error) {
    console.error("Customer dashboard error:", error.message);

    return res.status(500).json({
      message: "Server error while retrieving dashboard data."
    });
  }
};

// EXPORT CONTROLLERS
module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
  getOrderStatusHistory,
  getCustomerDashboardSummary
};
