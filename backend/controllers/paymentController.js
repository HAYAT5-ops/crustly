
const pool = require("../config/db");

// Get the Telebirr account details configured by the Crustly owner.
const getPaymentInstructions = async (req, res) => {
  try {
    res.status(200).json({
      payment_method: "telebirr_manual",
      account_name: process.env.TELEBIRR_ACCOUNT_NAME || "",
      account_number: process.env.TELEBIRR_ACCOUNT_NUMBER || "",
    });
  } catch (error) {
    console.error("Payment instructions error:", error);

    res.status(500).json({
      message: "Unable to load payment instructions.",
    });
  }
};

// Customer submits a Telebirr transaction reference.
const submitPaymentReference = async (req, res) => {
  const client = await pool.connect();
  let transactionStarted = false;

  try {
    const orderId = Number(req.params.id);
    const userId = req.user.id;
    const reference = String(req.body.transaction_reference || "").trim();

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({ message: "Invalid order ID." });
    }

    if (reference.length < 3 || reference.length > 100) {
      return res.status(400).json({
        message: "Transaction reference must be between 3 and 100 characters.",
      });
    }

    await client.query("BEGIN");
    transactionStarted = true;

    const result = await client.query(
      `SELECT
         o.id AS order_id,
         o.user_id,
         o.order_status,
         o.payment_method AS order_payment_method,
         p.id AS payment_id,
         p.payment_method,
         p.payment_status
       FROM orders o
       JOIN payments p ON p.order_id = o.id
       WHERE o.id = $1 AND o.user_id = $2
       FOR UPDATE OF o, p`,
      [orderId, userId]
    );

    if (result.rows.length === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        message: "Order not found.",
      });
    }

    const payment = result.rows[0];

    if (payment.order_status === "cancelled") {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(409).json({
        message: "This order has been cancelled and cannot accept a payment reference.",
      });
    }

    if (
      payment.payment_method !== "telebirr_manual" ||
      payment.order_payment_method !== "telebirr_manual"
    ) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(400).json({
        message: "This order does not use manual Telebirr payment.",
      });
    }

    if (payment.payment_status === "paid") {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(409).json({
        message: "This order has already been paid.",
      });
    }

    if (payment.payment_status === "submitted") {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(409).json({
        message: "A transaction reference is already awaiting verification.",
      });
    }

    if (
      payment.payment_status !== "pending" &&
      payment.payment_status !== "rejected"
    ) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(409).json({
        message: "This payment cannot accept a new reference.",
      });
    }

    const duplicate = await client.query(
      `SELECT id
       FROM payments
       WHERE LOWER(transaction_reference) = LOWER($1)
         AND id <> $2
       LIMIT 1`,
      [reference, payment.payment_id]
    );

    if (duplicate.rows.length > 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(409).json({
        message: "This transaction reference has already been submitted.",
      });
    }

    await client.query(
      `UPDATE payments
       SET transaction_reference = $1,
           payment_status = 'submitted'
       WHERE id = $2`,
      [reference, payment.payment_id]
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(200).json({
      message: "Transaction reference submitted. Your payment is awaiting admin verification.",
      payment_status: "submitted",
    });
  } catch (error) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }

    console.error("Submit payment reference error:", error);

    return res.status(500).json({
      message: "Unable to submit your transaction reference.",
    });
  } finally {
    client.release();
  }
};

// Admin verifies a submitted Telebirr payment.
const verifyTelebirrPayment = async (req, res) => {
  const client = await pool.connect();
  let transactionStarted = false;

  try {
    const orderId = Number(req.params.orderId);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        message: "Invalid order ID.",
      });
    }

    await client.query("BEGIN");
    transactionStarted = true;

    const result = await client.query(
      `SELECT
         o.id AS order_id,
         o.order_status,
         o.payment_method AS order_payment_method,
         p.id AS payment_id,
         p.payment_method,
         p.payment_status,
         p.transaction_reference
       FROM orders o
       JOIN payments p ON p.order_id = o.id
       WHERE o.id = $1
       FOR UPDATE OF o, p`,
      [orderId]
    );

    if (result.rows.length === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        message: "Order or payment not found.",
      });
    }

    const payment = result.rows[0];

    if (payment.order_status === "cancelled") {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(409).json({
        message: "This order has been cancelled. Its payment cannot be verified as paid.",
      });
    }

    if (
      payment.payment_method !== "telebirr_manual" ||
      payment.order_payment_method !== "telebirr_manual"
    ) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(400).json({
        message: "This is not a manual Telebirr payment.",
      });
    }

    if (
      payment.payment_status !== "submitted" ||
      !payment.transaction_reference
    ) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(409).json({
        message: "There is no submitted transaction reference to verify.",
      });
    }

    await client.query(
      `UPDATE payments
       SET payment_status = 'paid',
           paid_at = NOW()
       WHERE id = $1`,
      [payment.payment_id]
    );

    await client.query(
      `UPDATE orders
       SET payment_status = 'paid',
           updated_at = NOW()
       WHERE id = $1`,
      [orderId]
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(200).json({
      message: "Telebirr payment verified successfully.",
      payment_status: "paid",
    });
  } catch (error) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }

    console.error("Verify Telebirr payment error:", error);

    return res.status(500).json({
      message: "Unable to verify this payment.",
    });
  } finally {
    client.release();
  }
};

// Admin rejects a submitted Telebirr payment.
const rejectTelebirrPayment = async (req, res) => {
  const client = await pool.connect();
  let transactionStarted = false;

  try {
    const orderId = Number(req.params.orderId);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        message: "Invalid order ID.",
      });
    }

    await client.query("BEGIN");
    transactionStarted = true;

    const result = await client.query(
      `SELECT
         o.id AS order_id,
         o.order_status,
         o.payment_method AS order_payment_method,
         p.id AS payment_id,
         p.payment_method,
         p.payment_status,
         p.transaction_reference
       FROM orders o
       JOIN payments p ON p.order_id = o.id
       WHERE o.id = $1
       FOR UPDATE OF o, p`,
      [orderId]
    );

    if (result.rows.length === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        message: "Order or payment not found.",
      });
    }

    const payment = result.rows[0];

    if (
      payment.payment_method !== "telebirr_manual" ||
      payment.order_payment_method !== "telebirr_manual"
    ) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(400).json({
        message: "This is not a manual Telebirr payment.",
      });
    }

    if (
      payment.payment_status !== "submitted" ||
      !payment.transaction_reference
    ) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(409).json({
        message: "There is no submitted transaction reference to reject.",
      });
    }

    await client.query(
      `UPDATE payments
       SET payment_status = 'rejected'
       WHERE id = $1`,
      [payment.payment_id]
    );

    await client.query(
      `UPDATE orders
       SET payment_status = 'rejected',
           updated_at = NOW()
       WHERE id = $1`,
      [orderId]
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(200).json({
      message: payment.order_status === "cancelled"
        ? "Payment reference rejected. The order remains cancelled."
        : "Payment reference rejected. The customer can submit a new reference.",
      payment_status: "rejected",
    });
  } catch (error) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }

    console.error("Reject Telebirr payment error:", error);

    return res.status(500).json({
      message: "Unable to reject this payment.",
    });
  } finally {
    client.release();
  }
};

module.exports = {
  getPaymentInstructions,
  submitPaymentReference,
  verifyTelebirrPayment,
  rejectTelebirrPayment,
};
