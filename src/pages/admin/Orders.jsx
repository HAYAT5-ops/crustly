
import { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Package,
  MapPin,
  CreditCard,
  CalendarDays,
  Eye,
  X,
  User,
  Phone,
  Mail,
  ShoppingBag,
  Clock,
  CheckCircle,
  XCircle,
  Copy,
  AlertCircle,
} from "lucide-react";

import api from "../../services/api";
import "./Orders.css";

const STATUS_LABELS = {
  pending: "Pending",
  confirmed: "Confirmed",
  preparing: "Preparing",
  ready: "Ready",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const ALLOWED_TRANSITIONS = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["preparing", "cancelled"],
  preparing: ["ready", "cancelled"],
  ready: ["delivered"],
  delivered: [],
  cancelled: [],
};

function formatMoney(value) {
  return `ETB ${Number(value || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(value) {
  if (!value) return "Not available";

  return new Date(value).toLocaleString("en-ET", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getToppings(item) {
  if (!Array.isArray(item.selected_toppings)) return [];

  return item.selected_toppings
    .map((topping) =>
      typeof topping === "string" ? topping : topping.name
    )
    .filter(Boolean);
}

function getPayment(order) {
  return (
    order.payment || {
      payment_method: order.payment_method,
      payment_status: order.payment_status,
      transaction_reference: null,
      paid_at: null,
      amount: order.total_amount,
    }
  );
}

function Orders() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const [selectedOrder, setSelectedOrder] = useState(null);

  // Order history
  const [orderHistory, setOrderHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");

  // Payment verification
  const [paymentActionLoading, setPaymentActionLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // LOAD ORDERS
  const loadOrders = useCallback(async (showRefresh = false) => {
    try {
      setError("");

      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await api.get("/admin/orders");
      const fetchedOrders = response.data.orders || [];

      setOrders(fetchedOrders);

      // Keep an open order modal synchronized with fresh database data.
      setSelectedOrder((current) => {
        if (!current) return null;

        return (
          fetchedOrders.find((order) => order.id === current.id) || current
        );
      });
    } catch (err) {
      console.error("Load orders error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load orders. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // LOAD ORDER STATUS HISTORY
  const loadOrderHistory = useCallback(async (orderId) => {
    try {
      setHistoryLoading(true);
      setHistoryError("");

      const response = await api.get(
        `/admin/orders/${orderId}/history`
      );

      setOrderHistory(response.data.history || []);
    } catch (err) {
      console.error("Load order history error:", err);

      setHistoryError(
        err.response?.data?.message ||
          "Unable to load order history."
      );
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedOrder?.id) {
      loadOrderHistory(selectedOrder.id);
    } else {
      setOrderHistory([]);
      setHistoryError("");
    }
  }, [selectedOrder?.id, loadOrderHistory]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  // UPDATE ORDER STATUS
  const updateStatus = async (orderId, newStatus) => {
    try {
      setUpdatingId(orderId);
      setError("");
      setSuccess("");

      const response = await api.put(
        `/admin/orders/${orderId}/status`,
        { order_status: newStatus }
      );

      const updatedOrder = response.data.order;

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order.id === orderId
            ? { ...order, ...updatedOrder }
            : order
        )
      );

      setSelectedOrder((current) =>
        current?.id === orderId
          ? { ...current, ...updatedOrder }
          : current
      );

      await loadOrderHistory(orderId);

      setSuccess(
        response.data.message ||
          "Order status updated successfully!"
      );
    } catch (err) {
      console.error("Update order status error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to update order status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // VERIFY OR REJECT TELEBIRR PAYMENT
  const handlePaymentAction = async (action) => {
    if (!selectedOrder?.id) return;

    const payment = getPayment(selectedOrder);

    if (
      payment.payment_method !== "telebirr_manual" ||
      payment.payment_status !== "submitted" ||
      !payment.transaction_reference
    ) {
      setError(
        "This payment does not have a reference awaiting verification."
      );
      return;
    }

    // Extra frontend protection for cancelled orders.
    if (
      action === "verify" &&
      selectedOrder.order_status === "cancelled"
    ) {
      setError(
        "This order has been cancelled. Its payment cannot be verified as paid."
      );
      return;
    }

    const orderId = selectedOrder.id;

    if (
      action === "reject" &&
      !window.confirm(
        "Are you sure you want to reject this Telebirr payment reference?"
      )
    ) {
      return;
    }

    try {
      setPaymentActionLoading(true);
      setError("");
      setSuccess("");

      const endpoint =
        action === "verify"
          ? `/admin/payments/${orderId}/verify`
          : `/admin/payments/${orderId}/reject`;

      const response = await api.put(endpoint);

      setSuccess(
        response.data.message ||
          (action === "verify"
            ? "Payment verified successfully."
            : "Payment reference rejected.")
      );

      // Fetch updated payment status from the database.
      await loadOrders(true);
    } catch (err) {
      console.error("Payment action error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to update payment status."
      );
    } finally {
      setPaymentActionLoading(false);
    }
  };

  // COPY TRANSACTION REFERENCE
  const copyReference = async (reference) => {
    try {
      await navigator.clipboard.writeText(reference);
      setSuccess("Transaction reference copied.");
    } catch (err) {
      console.error("Copy reference error:", err);
      setError("Unable to copy transaction reference.");
    }
  };

  // SEARCH AND FILTER
  const filteredOrders = orders.filter((order) => {
    const searchText = search.toLowerCase();

    const matchesSearch = [
      order.order_number,
      String(order.id),
      order.customer_name,
      order.customer_email,
      order.customer_phone,
    ].some((value) =>
      String(value || "").toLowerCase().includes(searchText)
    );

    const matchesFilter =
      filter === "all" || order.order_status === filter;

    return matchesSearch && matchesFilter;
  });

  const selectedPayment = selectedOrder
    ? getPayment(selectedOrder)
    : null;

  const canVerifyPayment =
    selectedPayment?.payment_method === "telebirr_manual" &&
    selectedPayment?.payment_status === "submitted" &&
    Boolean(selectedPayment?.transaction_reference);

  const isCancelledOrder =
    selectedOrder?.order_status === "cancelled";

  return (
    <>
      <main className="orders-main">
        <header className="orders-header">
          <div>
            <h1>Order Management</h1>
            <p>Manage and monitor all customer orders.</p>
          </div>

          <div className="orders-header-actions">
            <div className="orders-count">
              {orders.length} Total Orders
            </div>

            <button
              type="button"
              className="orders-refresh-button"
              onClick={() => loadOrders(true)}
              disabled={loading || refreshing}
            >
              <RefreshCw
                size={16}
                className={refreshing ? "orders-spinning" : ""}
              />
              Refresh
            </button>
          </div>
        </header>

        {error && (
          <div className="orders-alert orders-alert-error" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="orders-alert orders-alert-success" role="status">
            {success}
          </div>
        )}

        <section className="orders-content">
          <div className="orders-toolbar">
            <div className="orders-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search order ID, customer, email or phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All Orders</option>

              {Object.entries(STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="orders-loading">
              <RefreshCw size={25} className="orders-spinning" />
              <p>Loading customer orders...</p>
            </div>
          ) : (
            <div className="orders-table-wrapper">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>ORDER</th>
                    <th>CUSTOMER</th>
                    <th>ITEMS</th>
                    <th>DELIVERY</th>
                    <th>AMOUNT</th>
                    <th>PAYMENT</th>
                    <th>STATUS</th>
                    <th>UPDATE STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredOrders.map((order) => {
                    const currentStatus = order.order_status;
                    const nextStatuses =
                      ALLOWED_TRANSITIONS[currentStatus] || [];
                    const payment = getPayment(order);

                    return (
                      <tr key={order.id}>
                        <td>
                          <strong>
                            {order.order_number || `#${order.id}`}
                          </strong>

                          <small>
                            <CalendarDays size={12} />
                            {formatDate(order.created_at)}
                          </small>
                        </td>

                        <td>
                          <strong>{order.customer_name}</strong>
                          <small>
                            {order.customer_email || "No email"}
                          </small>
                          <small>
                            {order.customer_phone || "No phone"}
                          </small>
                        </td>

                        <td>
                          <div className="orders-item-list">
                            {(order.items || []).map((item, index) => (
                              <div key={index}>
                                <strong>
                                  {item.product_name} × {item.quantity}
                                </strong>
                              </div>
                            ))}

                            {(!order.items ||
                              order.items.length === 0) && (
                              <span>No items recorded</span>
                            )}
                          </div>
                        </td>

                        <td>
                          <small className="orders-address">
                            <MapPin size={13} />
                            {order.delivery_address || "Not provided"}
                          </small>
                        </td>

                        <td>
                          <strong>
                            {formatMoney(order.total_amount)}
                          </strong>
                        </td>

                        <td>
                          <div className="orders-payment">
                            <CreditCard size={14} />

                            <span>
                              {String(payment.payment_method || "")
                                .replaceAll("_", " ")}
                            </span>

                            <small
                              className={`payment-status-text ${
                                payment.payment_status || ""
                              }`}
                            >
                              {payment.payment_status || "Unknown"}
                            </small>
                          </div>
                        </td>

                        <td>
                          <span
                            className={`order-status ${
                              currentStatus?.replaceAll("_", "-") ||
                              "unknown"
                            }`}
                          >
                            {STATUS_LABELS[currentStatus] ||
                              currentStatus}
                          </span>
                        </td>

                        <td>
                          <select
                            className="status-select"
                            value={currentStatus}
                            disabled={
                              updatingId === order.id ||
                              nextStatuses.length === 0
                            }
                            onChange={(e) =>
                              updateStatus(order.id, e.target.value)
                            }
                          >
                            <option value={currentStatus}>
                              {STATUS_LABELS[currentStatus] ||
                                currentStatus}
                            </option>

                            {nextStatuses.map((status) => (
                              <option key={status} value={status}>
                                {STATUS_LABELS[status]}
                              </option>
                            ))}
                          </select>

                          {updatingId === order.id && (
                            <small>Updating...</small>
                          )}
                        </td>

                        <td>
                          <button
                            type="button"
                            className="view-order-button"
                            onClick={() => setSelectedOrder(order)}
                          >
                            <Eye size={15} />
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredOrders.length === 0 && (
                    <tr>
                      <td colSpan="9" className="no-orders">
                        <Package size={25} />
                        <p>No orders found.</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* ORDER DETAILS MODAL */}
      {selectedOrder && (
        <div
          className="order-modal-overlay"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="order-details-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="order-modal-header">
              <div>
                <span>ORDER DETAILS</span>
                <h2>
                  {selectedOrder.order_number ||
                    `Order #${selectedOrder.id}`}
                </h2>
              </div>

              <button
                type="button"
                className="order-modal-close"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
              >
                <X size={21} />
              </button>
            </div>

            <div className="order-modal-body">
              {/* ORDER STATUS HISTORY */}
              <section className="order-detail-section order-history-section">
                <h3>
                  <Clock size={17} />
                  Order Status History
                </h3>

                {historyLoading ? (
                  <p className="order-history-message">
                    Loading order history...
                  </p>
                ) : historyError ? (
                  <p className="order-history-error">
                    {historyError}
                  </p>
                ) : orderHistory.length > 0 ? (
                  <div className="order-history-list">
                    {orderHistory.map((entry, index) => (
                      <div
                        className="order-history-item"
                        key={entry.id || index}
                      >
                        <div className="order-history-marker" />

                        <div className="order-history-content">
                          <strong>
                            {entry.previous_status
                              ? `${
                                  STATUS_LABELS[entry.previous_status] ||
                                  entry.previous_status
                                } → `
                              : ""}
                            {STATUS_LABELS[entry.new_status] ||
                              entry.new_status}
                          </strong>

                          <span>{formatDate(entry.created_at)}</span>

                          {entry.changed_by_name && (
                            <small>
                              Updated by: {entry.changed_by_name}
                            </small>
                          )}

                          {entry.notes && (
                            <small>{entry.notes}</small>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="order-history-message">
                    No status history has been recorded for this order yet.
                  </p>
                )}
              </section>

              {/* CUSTOMER INFORMATION */}
              <section className="order-detail-section">
                <h3>
                  <User size={17} />
                  Customer Information
                </h3>

                <div className="order-detail-grid">
                  <div>
                    <span>Full Name</span>
                    <strong>
                      {selectedOrder.customer_name || "Not provided"}
                    </strong>
                  </div>

                  <div>
                    <span>Email Address</span>
                    <strong>
                      <Mail size={13} />
                      {selectedOrder.customer_email || "Not provided"}
                    </strong>
                  </div>

                  <div>
                    <span>Phone Number</span>
                    <strong>
                      <Phone size={13} />
                      {selectedOrder.customer_phone || "Not provided"}
                    </strong>
                  </div>

                  <div>
                    <span>Delivery Address</span>
                    <strong>
                      <MapPin size={13} />
                      {selectedOrder.delivery_address || "Not provided"}
                    </strong>
                  </div>
                </div>
              </section>

              {/* ORDERED ITEMS */}
              <section className="order-detail-section">
                <h3>
                  <ShoppingBag size={17} />
                  Ordered Items
                </h3>

                <div className="order-detail-items">
                  {(selectedOrder.items || []).map((item, index) => (
                    <div className="order-detail-item" key={index}>
                      <div className="order-detail-item-info">
                        <strong>{item.product_name}</strong>
                        <span>Quantity: {item.quantity}</span>

                        {getToppings(item).length > 0 && (
                          <small>
                            Toppings: {getToppings(item).join(", ")}
                          </small>
                        )}
                      </div>

                      <div className="order-detail-item-price">
                        <strong>
                          {formatMoney(item.item_total)}
                        </strong>
                        <small>
                          {formatMoney(item.unit_price)} each
                        </small>
                      </div>
                    </div>
                  ))}

                  {(!selectedOrder.items ||
                    selectedOrder.items.length === 0) && (
                    <p className="order-detail-empty">
                      No item information available.
                    </p>
                  )}
                </div>
              </section>

              {/* PAYMENT INFORMATION */}
              <section className="order-detail-section">
                <h3>
                  <CreditCard size={17} />
                  Payment Information
                </h3>

                <div className="order-detail-grid">
                  <div>
                    <span>Payment Method</span>
                    <strong className="capitalize">
                      {String(
                        selectedPayment?.payment_method || "Unknown"
                      ).replaceAll("_", " ")}
                    </strong>
                  </div>

                  <div>
                    <span>Payment Status</span>
                    <strong
                      className={`capitalize payment-status-text ${
                        selectedPayment?.payment_status || ""
                      }`}
                    >
                      {selectedPayment?.payment_status || "Unknown"}
                    </strong>
                  </div>

                  <div>
                    <span>Payment Amount</span>
                    <strong>
                      {formatMoney(
                        selectedPayment?.amount ??
                          selectedOrder.total_amount
                      )}
                    </strong>
                  </div>

                  <div>
                    <span>Paid At</span>
                    <strong>
                      {selectedPayment?.paid_at
                        ? formatDate(selectedPayment.paid_at)
                        : "Not paid yet"}
                    </strong>
                  </div>
                </div>

                {/* TELEBIRR TRANSACTION REFERENCE */}
                {selectedPayment?.payment_method ===
                  "telebirr_manual" && (
                  <div className="telebirr-admin-panel">
                    <h4>Telebirr Transaction Verification</h4>

                    {selectedPayment.transaction_reference ? (
                      <div className="transaction-reference-box">
                        <div>
                          <span>Customer Transaction Reference</span>
                          <strong>
                            {selectedPayment.transaction_reference}
                          </strong>
                        </div>

                        <button
                          type="button"
                          className="copy-reference-button"
                          onClick={() =>
                            copyReference(
                              selectedPayment.transaction_reference
                            )
                          }
                          title="Copy transaction reference"
                        >
                          <Copy size={15} />
                          Copy
                        </button>
                      </div>
                    ) : (
                      <p className="no-reference-message">
                        The customer has not submitted a transaction
                        reference.
                      </p>
                    )}

                    {/* CANCELLED ORDER PAYMENT REVIEW */}
                    {selectedPayment.payment_status === "submitted" && (
                      <div
                        className={
                          isCancelledOrder
                            ? "payment-review-warning payment-review-cancelled"
                            : "payment-review-warning"
                        }
                      >
                        {isCancelledOrder ? (
                          <AlertCircle size={19} />
                        ) : (
                          <Clock size={17} />
                        )}

                        <span>
                          {isCancelledOrder
                            ? "This order has been cancelled, but a Telebirr reference was already submitted. Payment Review Required: check the actual transfer and resolve the payment manually."
                            : "This reference is awaiting admin verification. Check the actual transfer in your Telebirr account before approving it."}
                        </span>
                      </div>
                    )}

                    {/* PAYMENT ACTIONS */}
                    {canVerifyPayment && (
                      <div className="payment-verification-actions">
                        {!isCancelledOrder && (
                          <button
                            type="button"
                            className="verify-payment-button"
                            disabled={paymentActionLoading}
                            onClick={() =>
                              handlePaymentAction("verify")
                            }
                          >
                            <CheckCircle size={17} />
                            {paymentActionLoading
                              ? "Processing..."
                              : "Verify Payment"}
                          </button>
                        )}

                        <button
                          type="button"
                          className="reject-payment-button"
                          disabled={paymentActionLoading}
                          onClick={() =>
                            handlePaymentAction("reject")
                          }
                        >
                          <XCircle size={17} />
                          {paymentActionLoading
                            ? "Processing..."
                            : "Reject Reference"}
                        </button>
                      </div>
                    )}

                    {selectedPayment.payment_status === "paid" && (
                      <div className="payment-approved-message">
                        <CheckCircle size={18} />
                        Payment verified successfully.
                      </div>
                    )}

                    {selectedPayment.payment_status === "rejected" && (
                      <div className="payment-rejected-message">
                        <XCircle size={18} />
                        {isCancelledOrder
                          ? "Payment reference rejected. The order remains cancelled."
                          : "Payment reference rejected. The customer can submit another reference."}
                      </div>
                    )}

                    {selectedPayment.payment_status === "pending" &&
                      !selectedPayment.transaction_reference && (
                        <p className="no-reference-message">
                          Waiting for the customer to submit payment
                          details.
                        </p>
                      )}
                  </div>
                )}
              </section>

              {/* ORDER TOTAL */}
              <section className="order-total-section">
                <div>
                  <span>Subtotal</span>
                  <strong>
                    {formatMoney(selectedOrder.subtotal)}
                  </strong>
                </div>

                <div>
                  <span>Delivery Fee</span>
                  <strong>
                    {formatMoney(selectedOrder.delivery_fee)}
                  </strong>
                </div>

                <div className="order-grand-total">
                  <span>Total Amount</span>
                  <strong>
                    {formatMoney(selectedOrder.total_amount)}
                  </strong>
                </div>
              </section>
            </div>

            <div className="order-modal-footer">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Orders;
