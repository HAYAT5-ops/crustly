
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ShoppingBag,
  Clock,
  CheckCircle,
  Truck,
  Search,
  Eye,
  RefreshCw,
  X,
  MapPin,
  Banknote,
  Pizza,
  CalendarDays,
  AlertCircle,
  Receipt,
  CreditCard,
  Send,
  Copy,
  CheckCircle2,
  Hourglass,
} from "lucide-react";

import api from "../services/api";
import "./MyOrders.css";
import CustomerNotifications from "../components/CustomerNotifications";

const FILTERS = [
  "All",
  "Pending",
  "Confirmed",
  "Preparing",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

const formatMoney = (amount) =>
  `ETB ${Number(amount || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const formatDateTime = (date) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const normalizeStatus = (status) => {
  const value = String(status || "pending")
    .toLowerCase()
    .replaceAll("_", " ")
    .replaceAll("-", " ")
    .trim();

  if (value === "out for delivery" || value === "on the way") {
    return "out for delivery";
  }

  return value;
};

const getStatusClass = (status) => {
  const normalized = normalizeStatus(status);

  if (normalized === "delivered") return "delivered";
  if (normalized === "confirmed") return "confirmed";
  if (normalized === "preparing") return "preparing";
  if (normalized === "out for delivery") return "out-for-delivery";
  if (normalized === "cancelled") return "cancelled";

  return "pending";
};

const getStatusLabel = (status) => {
  const normalized = normalizeStatus(status);

  return normalized.replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const parseJSON = (value, fallback = {}) => {
  if (!value) return fallback;

  if (typeof value === "object") {
    return value;
  }

  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

const getItemCustomization = (item) =>
  parseJSON(item.customization, {});

const getItemToppings = (item) => {
  const toppings = parseJSON(item.selected_toppings, []);

  return Array.isArray(toppings) ? toppings : [];
};

const getItemName = (item) =>
  item.product_name || item.name || "Pizza";

const getItemQuantity = (item) =>
  Number(item.quantity) || 1;

const getItemTotal = (item) =>
  Number(
    item.item_total ??
      item.total_price ??
      item.line_total ??
      item.subtotal ??
      Number(item.unit_price || 0) * getItemQuantity(item)
  );

const getToppingName = (topping) => {
  if (typeof topping === "string") return topping;

  if (typeof topping === "number") return `Topping #${topping}`;

  return (
    topping?.name ||
    topping?.topping_name ||
    topping?.product_name ||
    "Topping"
  );
};

function MyOrders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState(null);

  // ORDER CANCELLATION STATES
  const [cancellingOrder, setCancellingOrder] = useState(false);
  const [cancellationMessage, setCancellationMessage] = useState("");
  const [cancellationError, setCancellationError] = useState("");

  // TELEBIRR PAYMENT STATES
  const [paymentInstructions, setPaymentInstructions] = useState(null);
  const [instructionsLoading, setInstructionsLoading] = useState(false);
  const [instructionsError, setInstructionsError] = useState("");

  const [transactionReference, setTransactionReference] = useState("");
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const [copiedAccount, setCopiedAccount] = useState(false);

  // FETCH CUSTOMER ORDERS
  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token =
        localStorage.getItem("crustlyCustomerToken") ||
        sessionStorage.getItem("crustlyCustomerToken");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await api.get("/orders");
      const fetchedOrders = response.data.orders || [];

      setOrders(fetchedOrders);

      setSelectedOrder((current) => {
        if (!current) return null;

        return (
          fetchedOrders.find(
            (order) => Number(order.id) === Number(current.id)
          ) || current
        );
      });
    } catch (err) {
      console.error("Failed to fetch customer orders:", err);

      if (err.response?.status === 401) {
        localStorage.removeItem("crustlyCustomerToken");
        localStorage.removeItem("crustlyCustomerUser");
        sessionStorage.removeItem("crustlyCustomerToken");
        sessionStorage.removeItem("crustlyCustomerUser");

        navigate("/login");
        return;
      }

      setError(
        err.response?.data?.message ||
          "Unable to load your orders. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // FETCH TELEBIRR ACCOUNT INSTRUCTIONS
  const fetchPaymentInstructions = useCallback(async () => {
    setInstructionsLoading(true);
    setInstructionsError("");

    try {
      const response = await api.get("/payments/instructions");
      setPaymentInstructions(response.data);
    } catch (err) {
      console.error("Failed to load payment instructions:", err);

      setInstructionsError(
        err.response?.data?.message ||
          "Unable to load Telebirr payment details. Please try again."
      );
    } finally {
      setInstructionsLoading(false);
    }
  }, []);

  // STATISTICS
  const statistics = useMemo(() => {
    const totalOrders = orders.length;

    const deliveredOrders = orders.filter(
      (order) => normalizeStatus(order.order_status) === "delivered"
    ).length;

    const activeOrders = orders.filter((order) => {
      const status = normalizeStatus(order.order_status);

      return status !== "delivered" && status !== "cancelled";
    }).length;

    const totalSpent = orders.reduce((total, order) => {
      if (normalizeStatus(order.order_status) === "cancelled") {
        return total;
      }

      return total + Number(order.total_amount || 0);
    }, 0);

    return {
      totalOrders,
      activeOrders,
      deliveredOrders,
      totalSpent,
    };
  }, [orders]);

  // FILTERED ORDERS
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const status = normalizeStatus(order.order_status);

      const matchesFilter =
        activeFilter === "All" ||
        status === normalizeStatus(activeFilter);

      const orderItems = Array.isArray(order.items) ? order.items : [];

      const itemNames = orderItems
        .map((item) => getItemName(item))
        .join(" ");

      const searchableText = [
        order.order_number,
        order.id,
        status,
        itemNames,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchableText.includes(
        searchTerm.toLowerCase().trim()
      );

      return matchesFilter && matchesSearch;
    });
  }, [orders, activeFilter, searchTerm]);

  // ORDER NUMBER
  const getOrderNumber = (order) =>
    order.order_number || `CR-${order.id}`;

  // OPEN ORDER DETAILS
  const openOrderDetails = (order) => {
    setSelectedOrder(order);

    setTransactionReference("");
    setPaymentMessage("");
    setPaymentError("");
    setInstructionsError("");
    setCancellationMessage("");
    setCancellationError("");
    setCopiedAccount(false);

    if (order.payment_method === "telebirr_manual") {
      setPaymentInstructions(null);
      fetchPaymentInstructions();
    } else {
      setPaymentInstructions(null);
    }
  };

  // CLOSE ORDER DETAILS
  const closeOrderDetails = () => {
    if (submittingPayment || cancellingOrder) return;

    setSelectedOrder(null);
    setTransactionReference("");
    setPaymentMessage("");
    setPaymentError("");
    setInstructionsError("");
    setCancellationMessage("");
    setCancellationError("");
  };

  // CANCEL CUSTOMER ORDER
  const handleCancelOrder = async () => {
    if (!selectedOrder || cancellingOrder) return;

    if (normalizeStatus(selectedOrder.order_status) !== "pending") {
      setCancellationError("Only pending orders can be cancelled.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to cancel order ${getOrderNumber(selectedOrder)}?`
    );

    if (!confirmed) return;

    setCancellingOrder(true);
    setCancellationMessage("");
    setCancellationError("");

    try {
      const response = await api.put(
        `/orders/${selectedOrder.id}/cancel`
      );

      setCancellationMessage(
        response.data.message ||
          "Your order was cancelled successfully."
      );

      // Refresh the orders list and update the selected order.
      await fetchOrders();
    } catch (err) {
      console.error("Order cancellation failed:", err);

      setCancellationError(
        err.response?.data?.message ||
          "Unable to cancel this order. Please try again."
      );
    } finally {
      setCancellingOrder(false);
    }
  };

  // ORDER ITEMS SUMMARY
  const getOrderItemsSummary = (order) => {
    const items = Array.isArray(order.items) ? order.items : [];

    if (items.length === 0) return "No item details available";

    return items
      .map((item) => `${getItemQuantity(item)}x ${getItemName(item)}`)
      .join(", ");
  };

  // PAYMENT METHOD
  const getPaymentMethod = (method) => {
    if (!method) return "Not specified";

    return String(method)
      .replaceAll("_", " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  // GET CURRENT PAYMENT STATUS
  const getPaymentStatus = (order) =>
    normalizeStatus(
      order.current_payment_status ||
        order.payment_status ||
        "pending"
    );

  // COPY TELEBIRR ACCOUNT NUMBER
  const copyAccountNumber = async () => {
    const accountNumber = paymentInstructions?.account_number;

    if (!accountNumber) return;

    try {
      await navigator.clipboard.writeText(String(accountNumber));

      setCopiedAccount(true);

      setTimeout(() => {
        setCopiedAccount(false);
      }, 2000);
    } catch (err) {
      console.error("Unable to copy account number:", err);

      setPaymentError(
        "Unable to copy the account number. Please copy it manually."
      );
    }
  };

  // SUBMIT TELEBIRR TRANSACTION REFERENCE
  const handlePaymentSubmission = async (event) => {
    event.preventDefault();

    if (!selectedOrder) return;

    const reference = transactionReference.trim();

    if (reference.length < 3 || reference.length > 100) {
      setPaymentError(
        "Please enter a transaction reference between 3 and 100 characters."
      );
      return;
    }

    if (getPaymentStatus(selectedOrder) === "paid") {
      setPaymentError("This order has already been paid.");
      return;
    }

    if (getPaymentStatus(selectedOrder) === "submitted") {
      setPaymentError(
        "Your payment reference is already awaiting verification."
      );
      return;
    }

    setSubmittingPayment(true);
    setPaymentError("");
    setPaymentMessage("");

    try {
      const response = await api.post(
        `/payments/${selectedOrder.id}/reference`,
        {
          transaction_reference: reference,
        }
      );

      setTransactionReference("");

      setPaymentMessage(
        response.data.message ||
          "Your payment reference was submitted successfully."
      );

      await fetchOrders();
    } catch (err) {
      console.error("Payment reference submission failed:", err);

      setPaymentError(
        err.response?.data?.message ||
          "Unable to submit your payment reference. Please try again."
      );
    } finally {
      setSubmittingPayment(false);
    }
  };

  return (
    <div className="my-orders-page">
      <div className="my-orders-container">
        {/* PAGE HEADER */}
        <div className="my-orders-header">
          <div>
            <Link to="/dashboard" className="my-orders-back">
              <ArrowLeft size={18} />
              Back to Dashboard
            </Link>

            <h1>My Orders</h1>
            <p>Track and manage all your pizza orders.</p>
            <CustomerNotifications />
          </div>

          <button
            className="my-orders-refresh"
            onClick={fetchOrders}
            disabled={loading}
          >
            <RefreshCw size={17} />
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* STATISTICS */}
        <div className="my-orders-stats">
          <div className="my-orders-stat-card">
            <div className="my-orders-stat-icon">
              <ShoppingBag size={22} />
            </div>

            <div>
              <span>Total Orders</span>
              <h2>{statistics.totalOrders}</h2>
            </div>
          </div>

          <div className="my-orders-stat-card">
            <div className="my-orders-stat-icon">
              <Clock size={22} />
            </div>

            <div>
              <span>Active Orders</span>
              <h2>{statistics.activeOrders}</h2>
            </div>
          </div>

          <div className="my-orders-stat-card">
            <div className="my-orders-stat-icon">
              <CheckCircle size={22} />
            </div>

            <div>
              <span>Delivered</span>
              <h2>{statistics.deliveredOrders}</h2>
            </div>
          </div>

          <div className="my-orders-stat-card">
            <div className="my-orders-stat-icon">
              <Banknote size={22} />
            </div>

            <div>
              <span>Total Spent</span>
              <h2>{formatMoney(statistics.totalSpent)}</h2>
            </div>
          </div>
        </div>

        {/* ORDER LIST */}
        <div className="my-orders-content">
          <div className="my-orders-content-header">
            <div>
              <h2>Order History</h2>
              <p>View your previous and current orders.</p>
            </div>

            <div className="my-orders-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search orders..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>
          </div>

          {/* FILTERS */}
          <div className="my-orders-filters">
            {FILTERS.map((filter) => (
              <button
                key={filter}
                className={
                  activeFilter === filter ? "active" : ""
                }
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>

          {/* LOADING */}
          {loading && (
            <div className="my-orders-message">
              <RefreshCw className="my-orders-spin" size={28} />
              <p>Loading your orders...</p>
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="my-orders-message my-orders-error">
              <AlertCircle size={30} />
              <p>{error}</p>

              <button onClick={fetchOrders}>
                Try Again
              </button>
            </div>
          )}

          {/* EMPTY STATE */}
          {!loading && !error && filteredOrders.length === 0 && (
            <div className="my-orders-empty">
              <div className="my-orders-empty-icon">
                <ShoppingBag size={38} />
              </div>

              <h3>
                {orders.length === 0
                  ? "No Orders Yet"
                  : "No Matching Orders"}
              </h3>

              <p>
                {orders.length === 0
                  ? "You haven't placed any orders yet. Your delicious pizza journey starts here!"
                  : "Try changing your search or selected filter."}
              </p>

              {orders.length === 0 && (
                <Link to="/pizza-builder" className="my-orders-shop-btn">
                  Order Pizza
                </Link>
              )}
            </div>
          )}

          {/* ORDERS TABLE */}
          {!loading && !error && filteredOrders.length > 0 && (
            <div className="my-orders-table-wrapper">
              <table className="my-orders-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Date</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <strong>
                          {getOrderNumber(order)}
                        </strong>
                      </td>

                      <td>
                        <div className="my-orders-date">
                          <CalendarDays size={15} />
                          {formatDate(order.created_at)}
                        </div>
                      </td>

                      <td className="my-orders-items-cell">
                        {getOrderItemsSummary(order)}
                      </td>

                      <td>
                        <strong>
                          {formatMoney(order.total_amount)}
                        </strong>
                      </td>

                      <td>
                        <span
                          className={`my-order-status ${getStatusClass(
                            order.order_status
                          )}`}
                        >
                          {getStatusLabel(order.order_status)}
                        </span>
                      </td>

                      <td>
                        <button
                          className="my-order-view-btn"
                          onClick={() => openOrderDetails(order)}
                        >
                          <Eye size={16} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ORDER DETAILS MODAL */}
        {selectedOrder && (
          <div
            className="my-order-modal-overlay"
            onClick={closeOrderDetails}
          >
            <div
              className="my-order-modal"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="my-order-modal-header">
                <div>
                  <span>ORDER DETAILS</span>
                  <h2>{getOrderNumber(selectedOrder)}</h2>
                </div>

                <button
                  className="my-order-modal-close"
                  onClick={closeOrderDetails}
                  aria-label="Close order details"
                >
                  <X size={22} />
                </button>
              </div>

              <div className="my-order-modal-body">
                {/* ORDER STATUS */}
                <div className="my-order-modal-status">
                  <div>
                    <span>Order Status</span>

                    <strong
                      className={`my-order-status ${getStatusClass(
                        selectedOrder.order_status
                      )}`}
                    >
                      {getStatusLabel(selectedOrder.order_status)}
                    </strong>
                  </div>

                  <div>
                    <span>Order Date</span>
                    <strong>
                      {formatDateTime(selectedOrder.created_at)}
                    </strong>
                  </div>
                </div>

                {/* ORDER ITEMS */}
                <div className="my-order-modal-section">
                  <h3>
                    <Pizza size={19} />
                    Order Items
                  </h3>

                  {(selectedOrder.items || []).length === 0 && (
                    <p>No item details available.</p>
                  )}

                  {(selectedOrder.items || []).map((item, index) => {
                    const customization =
                      getItemCustomization(item);

                    const toppings = getItemToppings(item);

                    return (
                      <div
                        className="order-detail-item"
                        key={item.id || index}
                      >
                        <div className="order-detail-item-heading">
                          <div>
                            <strong>{getItemName(item)}</strong>

                            <span>
                              Quantity: {getItemQuantity(item)}
                            </span>
                          </div>

                          <strong>
                            {formatMoney(getItemTotal(item))}
                          </strong>
                        </div>

                        {Object.values(customization).some(Boolean) && (
                          <div className="pizza-customization">
                            <span>Pizza Customization</span>

                            {customization.size && (
                              <p>
                                <strong>Size:</strong>{" "}
                                {customization.size}
                              </p>
                            )}

                            {customization.crust && (
                              <p>
                                <strong>Crust:</strong>{" "}
                                {customization.crust}
                              </p>
                            )}

                            {customization.sauce && (
                              <p>
                                <strong>Sauce:</strong>{" "}
                                {customization.sauce}
                              </p>
                            )}

                            {customization.cheese && (
                              <p>
                                <strong>Cheese:</strong>{" "}
                                {customization.cheese}
                              </p>
                            )}
                          </div>
                        )}

                        {toppings.length > 0 && (
                          <div className="pizza-toppings">
                            <span>Selected Toppings</span>

                            <div className="pizza-topping-list">
                              {toppings.map((topping, toppingIndex) => (
                                <span key={toppingIndex}>
                                  {getToppingName(topping)}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="order-detail-unit-price">
                          Unit Price: {formatMoney(item.unit_price)}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* DELIVERY INFORMATION */}
                <div className="my-order-modal-section">
                  <h3>
                    <MapPin size={19} />
                    Delivery Information
                  </h3>

                  <div className="order-detail-info">
                    <span>Delivery Address</span>

                    <strong>
                      {selectedOrder.delivery_address ||
                        "No delivery address available"}
                    </strong>
                  </div>

                  <div className="order-detail-info">
                    <span>Payment Method</span>

                    <strong>
                      {getPaymentMethod(selectedOrder.payment_method)}
                    </strong>
                  </div>

                  <div className="order-detail-info">
                    <span>Payment Status</span>

                    <strong>
                      {getStatusLabel(getPaymentStatus(selectedOrder))}
                    </strong>
                  </div>

                  {selectedOrder.notes && (
                    <div className="order-detail-info">
                      <span>Order Notes</span>
                      <strong>{selectedOrder.notes}</strong>
                    </div>
                  )}
                </div>

                {/* TELEBIRR PAYMENT SECTION */}
                {selectedOrder.payment_method === "telebirr_manual" && (
                  <div className="my-order-modal-section telebirr-payment-section">
                    <h3>
                      <CreditCard size={19} />
                      Telebirr Payment
                    </h3>

                    {paymentMessage && (
                      <div className="telebirr-message telebirr-success">
                        <CheckCircle2 size={19} />
                        <span>{paymentMessage}</span>
                      </div>
                    )}

                    {paymentError && (
                      <div className="telebirr-message telebirr-error">
                        <AlertCircle size={19} />
                        <span>{paymentError}</span>
                      </div>
                    )}

                    {instructionsLoading && (
                      <div className="telebirr-loading">
                        <RefreshCw
                          size={20}
                          className="my-orders-spin"
                        />
                        Loading Telebirr account details...
                      </div>
                    )}

                    {!instructionsLoading && instructionsError && (
                      <div className="telebirr-message telebirr-error">
                        <AlertCircle size={19} />
                        <span>{instructionsError}</span>

                        <button
                          type="button"
                          onClick={fetchPaymentInstructions}
                        >
                          Retry
                        </button>
                      </div>
                    )}

                    {!instructionsLoading &&
                      !instructionsError &&
                      paymentInstructions && (
                        <div className="telebirr-account-card">
                          <p className="telebirr-instruction">
                            Transfer the exact order amount to the
                            Telebirr account below. After transferring,
                            enter your transaction reference.
                          </p>

                          <div className="telebirr-account-detail">
                            <span>Account Name</span>
                            <strong>
                              {paymentInstructions.account_name ||
                                "Not configured"}
                            </strong>
                          </div>

                          <div className="telebirr-account-detail">
                            <span>Telebirr Number</span>

                            <div className="telebirr-account-number">
                              <strong>
                                {paymentInstructions.account_number ||
                                  "Not configured"}
                              </strong>

                              {paymentInstructions.account_number && (
                                <button
                                  type="button"
                                  onClick={copyAccountNumber}
                                  title="Copy account number"
                                >
                                  {copiedAccount ? (
                                    <Check size={17} />
                                  ) : (
                                    <Copy size={17} />
                                  )}

                                  {copiedAccount ? "Copied" : "Copy"}
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="telebirr-payment-amount">
                            <span>Amount to Transfer</span>
                            <strong>
                              {formatMoney(selectedOrder.total_amount)}
                            </strong>
                          </div>
                        </div>
                      )}

                    {/* PAYMENT STATUS: SUBMITTED */}
                    {getPaymentStatus(selectedOrder) === "submitted" && (
                      <div className="telebirr-status-card telebirr-status-submitted">
                        <div className="telebirr-status-heading">
                          <Hourglass size={21} />
                          <strong>Awaiting Admin Verification</strong>
                        </div>

                        <p>
                          Your transaction reference has been submitted.
                          Please wait while our admin verifies your payment.
                        </p>

                        {selectedOrder.transaction_reference && (
                          <div className="telebirr-reference-display">
                            <span>Submitted Reference</span>
                            <strong>
                              {selectedOrder.transaction_reference}
                            </strong>
                          </div>
                        )}
                      </div>
                    )}

                    {/* PAYMENT STATUS: PAID */}
                    {getPaymentStatus(selectedOrder) === "paid" && (
                      <div className="telebirr-status-card telebirr-status-paid">
                        <div className="telebirr-status-heading">
                          <CheckCircle2 size={21} />
                          <strong>Payment Verified</strong>
                        </div>

                        <p>
                          Your Telebirr payment has been verified successfully.
                          Thank you for your payment!
                        </p>

                        {selectedOrder.transaction_reference && (
                          <div className="telebirr-reference-display">
                            <span>Transaction Reference</span>
                            <strong>
                              {selectedOrder.transaction_reference}
                            </strong>
                          </div>
                        )}
                      </div>
                    )}

                    {/* PAYMENT STATUS: REJECTED */}
                    {getPaymentStatus(selectedOrder) === "rejected" && (
                      <div className="telebirr-status-card telebirr-status-rejected">
                        <div className="telebirr-status-heading">
                          <AlertCircle size={21} />
                          <strong>Payment Reference Rejected</strong>
                        </div>

                        <p>
                          Your previous payment reference was rejected.
                          Please check your transaction details and submit
                          the correct reference again.
                        </p>

                        {selectedOrder.transaction_reference && (
                          <div className="telebirr-reference-display">
                            <span>Previous Reference</span>
                            <strong>
                              {selectedOrder.transaction_reference}
                            </strong>
                          </div>
                        )}
                      </div>
                    )}

                    {/* PAYMENT STATUS: PENDING OR REJECTED */}
                    {(getPaymentStatus(selectedOrder) === "pending" ||
                      getPaymentStatus(selectedOrder) === "rejected") &&
                      normalizeStatus(selectedOrder.order_status) !==
                        "cancelled" &&
                      !instructionsLoading &&
                      !instructionsError &&
                      paymentInstructions?.account_number &&
                      paymentInstructions?.account_name && (
                        <form
                          className="telebirr-reference-form"
                          onSubmit={handlePaymentSubmission}
                        >
                          <label htmlFor="telebirr-reference">
                            Transaction Reference
                          </label>

                          <p>
                            Enter the transaction reference shown in your
                            Telebirr payment confirmation.
                          </p>

                          <input
                            id="telebirr-reference"
                            type="text"
                            value={transactionReference}
                            onChange={(event) =>
                              setTransactionReference(event.target.value)
                            }
                            placeholder="Enter your Telebirr reference"
                            minLength={3}
                            maxLength={100}
                            required
                            disabled={submittingPayment}
                          />

                          <button
                            type="submit"
                            disabled={
                              submittingPayment ||
                              transactionReference.trim().length < 3
                            }
                          >
                            {submittingPayment ? (
                              <>
                                <RefreshCw
                                  size={17}
                                  className="my-orders-spin"
                                />
                                Submitting...
                              </>
                            ) : (
                              <>
                                <Send size={17} />
                                Submit Payment Reference
                              </>
                            )}
                          </button>

                          <small>
                            Your payment will remain pending until an
                            administrator verifies the transaction.
                          </small>
                        </form>
                      )}
                  </div>
                )}

                {/* PRICE BREAKDOWN */}
                <div className="my-order-modal-section">
                  <h3>
                    <Receipt size={19} />
                    Price Breakdown
                  </h3>

                  <div className="order-price-breakdown">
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

                    <div className="order-price-total">
                      <span>Total Amount</span>
                      <strong>
                        {formatMoney(selectedOrder.total_amount)}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* MODAL FOOTER */}
              <div className="my-order-modal-footer">
                <div className="order-cancellation-messages">
                  {cancellationMessage && (
                    <p className="order-cancellation-success">
                      <CheckCircle2 size={17} />
                      {cancellationMessage}
                    </p>
                  )}

                  {cancellationError && (
                    <p className="order-cancellation-error">
                      <AlertCircle size={17} />
                      {cancellationError}
                    </p>
                  )}
                </div>

                <button
                  className="my-order-modal-done"
                  onClick={closeOrderDetails}
                  disabled={submittingPayment || cancellingOrder}
                >
                  Close Details
                </button>

                {normalizeStatus(selectedOrder.order_status) === "pending" && (
                  <button
                    type="button"
                    className="my-order-cancel-btn"
                    onClick={handleCancelOrder}
                    disabled={cancellingOrder || submittingPayment}
                  >
                    {cancellingOrder ? (
                      <>
                        <RefreshCw
                          size={17}
                          className="my-orders-spin"
                        />
                        Cancelling...
                      </>
                    ) : (
                      <>
                        <X size={17} />
                        Cancel Order
                      </>
                    )}
                  </button>
                )}

                {normalizeStatus(selectedOrder.order_status) !== "delivered" &&
                  normalizeStatus(selectedOrder.order_status) !==
                    "cancelled" && (
                    <Link
                      to="/tracking"
                      className="my-order-track-btn"
                    >
                      <Truck size={17} />
                      Track Order
                    </Link>
                  )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default MyOrders;
