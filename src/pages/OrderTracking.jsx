
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle,
  Clock,
  ChefHat,
  Bike,
  PackageCheck,
  MapPin,
  RefreshCw,
  ShoppingBag,
  Pizza,
  Banknote,
  AlertCircle,
  Truck,
  XCircle,
} from "lucide-react";

import api from "../services/api";
import "./OrderTracking.css";
import CustomerNotifications from "../components/CustomerNotifications";

const TRACKING_STEPS = [
  {
    key: "pending",
    title: "Order Received",
    description: "Your order has been received successfully.",
    icon: ShoppingBag,
  },
  {
    key: "confirmed",
    title: "Order Confirmed",
    description: "Your order has been confirmed by Crustly.",
    icon: CheckCircle,
  },
  {
    key: "preparing",
    title: "Preparing Your Pizza",
    description: "Our chefs are preparing your delicious pizza.",
    icon: ChefHat,
  },
  {
    key: "out_for_delivery",
    title: "Out for Delivery",
    description: "Your pizza is on its way to your doorstep.",
    icon: Bike,
  },
  {
    key: "delivered",
    title: "Delivered",
    description: "Your order has been delivered. Enjoy!",
    icon: PackageCheck,
  },
];

const normalizeStatus = (status) =>
  String(status || "pending")
    .toLowerCase()
    .replaceAll("-", "_")
    .replaceAll(" ", "_")
    .trim();

const getStatusLabel = (status) => {
  return normalizeStatus(status)
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const getProgressIndex = (status) => {
  const normalized = normalizeStatus(status);

  const index = TRACKING_STEPS.findIndex(
    (step) => step.key === normalized
  );

  return index === -1 ? 0 : index;
};

const formatMoney = (amount) =>
  `ETB ${Number(amount || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDateTime = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const getOrderNumber = (order) =>
  order.order_number || `CR-${order.id}`;

const getPaymentMethod = (method) => {
  if (!method) return "Not specified";

  return String(method)
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

function OrderTracking() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchOrders = useCallback(
    async (isAutomatic = false) => {
      if (isAutomatic) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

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
        setLastUpdated(new Date());

        setSelectedOrderId((currentId) => {
          if (
            currentId &&
            fetchedOrders.some(
              (order) => String(order.id) === String(currentId)
            )
          ) {
            return currentId;
          }

          const activeOrder = fetchedOrders.find((order) => {
            const status = normalizeStatus(order.order_status);

            return status !== "delivered" && status !== "cancelled";
          });

          return String(
            activeOrder?.id || fetchedOrders[0]?.id || ""
          );
        });
      } catch (err) {
        console.error("Order tracking error:", err);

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
            "Unable to retrieve your orders. Please try again."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [navigate]
  );

  useEffect(() => {
    fetchOrders();

    const interval = window.setInterval(() => {
      fetchOrders(true);
    }, 20000);

    return () => window.clearInterval(interval);
  }, [fetchOrders]);

  const selectedOrder = useMemo(() => {
    return orders.find(
      (order) => String(order.id) === String(selectedOrderId)
    );
  }, [orders, selectedOrderId]);

  const currentStatus = normalizeStatus(
    selectedOrder?.order_status
  );

  const isCancelled = currentStatus === "cancelled";
  const isDelivered = currentStatus === "delivered";

  const progressIndex = getProgressIndex(currentStatus);

  const orderItems = Array.isArray(selectedOrder?.items)
    ? selectedOrder.items
    : [];

  const itemCount = orderItems.reduce(
    (total, item) => total + (Number(item.quantity) || 1),
    0
  );

  const handleOrderChange = (event) => {
    setSelectedOrderId(event.target.value);
  };

  return (
    <div className="tracking-page">
      {/* HEADER */}
      <header className="tracking-header">
        <Link to="/" className="tracking-logo">
          🍕 Crustly<span>.</span>
        </Link>

        <Link to="/dashboard" className="tracking-back">
          <ArrowLeft size={17} />
          Dashboard
        </Link>
        <CustomerNotifications />
      </header>

      <main className="tracking-container">
        {/* PAGE HEADING */}
        <div className="tracking-heading">
          <span className="tracking-eyebrow">ORDER UPDATES</span>
          <h1>Track Your Order</h1>
          <p>
            Follow your pizza's journey from our kitchen to your doorstep.
          </p>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="tracking-message">
            <RefreshCw className="tracking-spinner" size={30} />
            <p>Loading your order information...</p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="tracking-message tracking-error">
            <AlertCircle size={32} />
            <h3>Something went wrong</h3>
            <p>{error}</p>

            <button onClick={() => fetchOrders()}>
              Try Again
            </button>
          </div>
        )}

        {/* EMPTY ORDERS */}
        {!loading && !error && orders.length === 0 && (
          <div className="tracking-empty">
            <div className="tracking-empty-icon">
              <ShoppingBag size={38} />
            </div>

            <h2>No Orders to Track</h2>
            <p>
              You haven't placed an order yet. Order your favorite pizza
              and track its journey here.
            </p>

            <Link to="/pizza-builder" className="tracking-primary-btn">
              <Pizza size={18} />
              Order Pizza
            </Link>
          </div>
        )}

        {/* SELECTED ORDER */}
        {!loading && !error && selectedOrder && (
          <>
            {/* ORDER CARD */}
            <section className="tracking-card">
              {/* ORDER INFORMATION */}
              <div className="tracking-order-info">
                <div>
                  <span>ORDER NUMBER</span>
                  <h2>{getOrderNumber(selectedOrder)}</h2>
                  <p>
                    Placed on {formatDateTime(selectedOrder.created_at)}
                  </p>
                </div>

                <div className={`tracking-status ${isCancelled ? "cancelled" : isDelivered ? "delivered" : ""}`}>
                  {isCancelled ? (
                    <XCircle size={15} />
                  ) : isDelivered ? (
                    <CheckCircle size={15} />
                  ) : (
                    <Clock size={15} />
                  )}

                  {getStatusLabel(selectedOrder.order_status)}
                </div>
              </div>

              {/* ORDER SELECTOR */}
              {orders.length > 1 && (
                <div className="tracking-order-selector">
                  <label htmlFor="tracking-order-select">
                    Select an order to track
                  </label>

                  <select
                    id="tracking-order-select"
                    value={selectedOrderId}
                    onChange={handleOrderChange}
                  >
                    {orders.map((order) => (
                      <option key={order.id} value={String(order.id)}>
                        {getOrderNumber(order)} —{" "}
                        {getStatusLabel(order.order_status)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* CANCELLED STATE */}
              {isCancelled ? (
                <div className="tracking-cancelled">
                  <div>
                    <XCircle size={30} />
                  </div>

                  <h2>This Order Was Cancelled</h2>

                  <p>
                    This order is no longer being prepared or delivered.
                    You can review its details in your order history.
                  </p>

                  <Link to="/orders">
                    View My Orders
                  </Link>
                </div>
              ) : (
                <>
                  {/* CURRENT STATUS */}
                  <div className="tracking-current-status">
                    <div className="tracking-current-icon">
                      {isDelivered ? (
                        <PackageCheck size={25} />
                      ) : currentStatus === "out_for_delivery" ? (
                        <Truck size={25} />
                      ) : currentStatus === "preparing" ? (
                        <ChefHat size={25} />
                      ) : (
                        <Clock size={25} />
                      )}
                    </div>

                    <div>
                      <span>CURRENT ORDER STATUS</span>

                      <h3>
                        {isDelivered
                          ? "Your Pizza Has Arrived!"
                          : currentStatus === "out_for_delivery"
                          ? "Your Pizza Is on Its Way!"
                          : currentStatus === "preparing"
                          ? "Your Pizza Is Being Prepared"
                          : currentStatus === "confirmed"
                          ? "Your Order Is Confirmed"
                          : "Your Order Has Been Received"}
                      </h3>

                      <p>
                        {isDelivered
                          ? "Thank you for ordering with Crustly. Enjoy your meal!"
                          : "We'll keep you updated as your order progresses."}
                      </p>
                    </div>
                  </div>

                  {/* DELIVERY PROGRESS */}
                  <div className="tracking-progress">
                    <div className="tracking-section-heading">
                      <div>
                        <h2>Delivery Progress</h2>
                        <p>Follow each stage of your order.</p>
                      </div>

                      <span className="tracking-progress-count">
                        {progressIndex + 1} / {TRACKING_STEPS.length}
                      </span>
                    </div>

                    <div className="tracking-progress-bar">
                      <div
                        className="tracking-progress-fill"
                        style={{
                          width: `${
                            (progressIndex /
                              (TRACKING_STEPS.length - 1)) *
                            100
                          }%`,
                        }}
                      />
                    </div>

                    <div className="tracking-steps">
                      {TRACKING_STEPS.map((step, index) => {
                        const Icon = step.icon;
                        const completed = index <= progressIndex;
                        const current = index === progressIndex;

                        return (
                          <div
                            className={`tracking-step ${
                              completed ? "completed" : ""
                            } ${current ? "current" : ""}`}
                            key={step.key}
                          >
                            <div className="tracking-step-icon">
                              {completed && !current ? (
                                <CheckCircle size={21} />
                              ) : (
                                <Icon size={21} />
                              )}
                            </div>

                            <div className="tracking-step-details">
                              <h3>{step.title}</h3>
                              <p>{step.description}</p>

                              {current && (
                                <span className="tracking-current-label">
                                  CURRENT STAGE
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {/* ORDER DETAILS */}
              <div className="tracking-details">
                <h2>Order Information</h2>

                <div className="tracking-detail-row">
                  <div className="tracking-detail-icon">
                    <MapPin size={19} />
                  </div>

                  <div>
                    <span>DELIVERY ADDRESS</span>
                    <p>
                      {selectedOrder.delivery_address ||
                        "No delivery address available"}
                    </p>
                  </div>
                </div>

                <div className="tracking-detail-row">
                  <div className="tracking-detail-icon">
                    <Banknote size={19} />
                  </div>

                  <div>
                    <span>PAYMENT METHOD</span>
                    <p>
                      {getPaymentMethod(selectedOrder.payment_method)}
                    </p>
                  </div>
                </div>

                <div className="tracking-detail-row">
                  <div className="tracking-detail-icon">
                    <Pizza size={19} />
                  </div>

                  <div>
                    <span>ORDER ITEMS</span>
                    <p>
                      {itemCount} item{itemCount === 1 ? "" : "s"}
                      {orderItems.length > 0
                        ? ` — ${orderItems
                            .map(
                              (item) =>
                                item.product_name || "Pizza"
                            )
                            .join(", ")}`
                        : ""}
                    </p>
                  </div>
                </div>

                <div className="tracking-detail-row">
                  <div className="tracking-detail-icon">
                    <PackageCheck size={19} />
                  </div>

                  <div>
                    <span>ORDER TOTAL</span>
                    <p className="tracking-total">
                      {formatMoney(selectedOrder.total_amount)}
                    </p>
                  </div>
                </div>
              </div>

              {/* FOOTER */}
              <div className="tracking-card-footer">
                <div>
                  <span>LAST UPDATED</span>
                  <p>
                    {lastUpdated
                      ? lastUpdated.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "Waiting for update"}
                  </p>
                </div>

                <button
                  className="tracking-refresh-btn"
                  onClick={() => fetchOrders(true)}
                  disabled={refreshing}
                >
                  <RefreshCw
                    size={16}
                    className={refreshing ? "tracking-spinner" : ""}
                  />
                  {refreshing ? "Updating..." : "Refresh Status"}
                </button>
              </div>
            </section>

            {/* FOOTER LINKS */}
            <div className="tracking-bottom-links">
              <Link to="/orders">
                <ShoppingBag size={17} />
                My Orders
              </Link>

              <Link to="/dashboard">
                <ArrowLeft size={17} />
                Back to Dashboard
              </Link>
            </div>

            <p className="tracking-auto-update">
              <Clock size={14} />
              Order status automatically refreshes every 20 seconds.
            </p>
          </>
        )}
      </main>
    </div>
  );
}

export default OrderTracking;
