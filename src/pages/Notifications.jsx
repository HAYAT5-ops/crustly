
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Bell,
  Check,
  CheckCheck,
  Clock,
  Package,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";

import api from "../services/api";
import "./Notifications.css";

function Notifications() {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [markingAll, setMarkingAll] = useState(false);

  const fetchNotifications = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/notifications");

      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unreadCount || 0);
    } catch (err) {
      console.error("Notification history error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load notifications. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (id) => {
    setUpdatingId(id);

    try {
      await api.patch(`/notifications/${id}/read`);

      setNotifications((previous) =>
        previous.map((item) =>
          item.id === id ? { ...item, is_read: true } : item
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (err) {
      console.error("Unable to mark notification as read:", err);
      setError("Unable to update this notification.");
    } finally {
      setUpdatingId(null);
    }
  };

  const markAllAsRead = async () => {
    if (unreadCount === 0) return;

    setMarkingAll(true);
    setError("");

    try {
      await api.patch("/notifications/read-all");

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, is_read: true }))
      );

      setUnreadCount(0);
    } catch (err) {
      console.error("Unable to mark all as read:", err);
      setError("Unable to update notifications.");
    } finally {
      setMarkingAll(false);
    }
  };

  const filteredNotifications = notifications.filter((item) => {
    if (filter === "unread") return !item.is_read;
    if (filter === "read") return item.is_read;
    return true;
  });

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleString([], {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.is_read) {
      setUpdatingId(notification.id);

      try {
        await api.patch(`/notifications/${notification.id}/read`);

        setNotifications((previous) =>
          previous.map((item) =>
            item.id === notification.id
              ? { ...item, is_read: true }
              : item
          )
        );

        setUnreadCount((previous) => Math.max(0, previous - 1));
      } catch (err) {
        console.error("Unable to mark notification as read:", err);
        setError("Unable to update this notification.");
        setUpdatingId(null);
        return;
      }

      setUpdatingId(null);
    }

    navigate("/orders");
  };

  return (
    <div className="notifications-page">
      <div className="notifications-container">

        {/* PAGE HEADER */}
        <header className="notifications-page-header">
          <div>
            <Link to="/dashboard" className="notifications-back">
              <ArrowLeft size={17} />
              Back to Dashboard
            </Link>

            <span className="notifications-eyebrow">
              CUSTOMER PORTAL
            </span>

            <h1>Notifications</h1>

            <p>
              Stay updated on your pizza orders and account activity.
            </p>
          </div>

          <div className="notifications-header-actions">
            <button
              type="button"
              className="notifications-refresh"
              onClick={fetchNotifications}
              disabled={loading}
              aria-label="Refresh notifications"
            >
              <RefreshCw size={17} />
              Refresh
            </button>

            <button
              type="button"
              className="notifications-mark-all"
              onClick={markAllAsRead}
              disabled={unreadCount === 0 || markingAll}
            >
              <CheckCheck size={17} />
              {markingAll ? "Updating..." : "Mark all as read"}
            </button>
          </div>
        </header>

        {/* SUMMARY CARDS */}
        <section className="notifications-stats">
          <div className="notification-stat-card">
            <span className="notification-stat-icon">
              <Bell size={20} />
            </span>

            <div>
              <span>Total Notifications</span>
              <strong>{notifications.length}</strong>
            </div>
          </div>

          <div className="notification-stat-card">
            <span className="notification-stat-icon unread-stat-icon">
              <Clock size={20} />
            </span>

            <div>
              <span>Unread</span>
              <strong>{unreadCount}</strong>
            </div>
          </div>

          <div className="notification-stat-card">
            <span className="notification-stat-icon read-stat-icon">
              <Check size={20} />
            </span>

            <div>
              <span>Read</span>
              <strong>{notifications.length - unreadCount}</strong>
            </div>
          </div>
        </section>

        {/* NOTIFICATION CONTENT */}
        <section className="notifications-content">

          <div className="notifications-content-header">
            <div>
              <h2>All Notifications</h2>
              <p>Manage your recent updates.</p>
            </div>

            <div className="notifications-filters">
              {["all", "unread", "read"].map((item) => (
                <button
                  type="button"
                  key={item}
                  className={filter === item ? "active" : ""}
                  onClick={() => setFilter(item)}
                >
                  {item.charAt(0).toUpperCase() + item.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="notifications-error">
              {error}

              <button type="button" onClick={fetchNotifications}>
                Try again
              </button>
            </div>
          )}

          {loading ? (
            <div className="notifications-loading">
              <RefreshCw size={25} />
              <p>Loading your notifications...</p>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="notifications-empty">
              <span>
                <Bell size={34} />
              </span>

              <h3>
                {notifications.length === 0
                  ? "No notifications yet"
                  : `No ${filter} notifications`}
              </h3>

              <p>
                {notifications.length === 0
                  ? "Updates about your pizza orders will appear here."
                  : "Try another filter to see your notifications."}
              </p>

              {notifications.length === 0 && (
                <Link to="/orders" className="notifications-orders-link">
                  <ShoppingBag size={17} />
                  View My Orders
                </Link>
              )}
            </div>
          ) : (
            <div className="notifications-list">
              {filteredNotifications.map((notification) => (
                <article
                  key={notification.id}
                  className={`notification-history-item ${
                    notification.is_read ? "is-read" : "is-unread"
                  }`}
                >
                  <div className="notification-history-icon">
                    <Package size={21} />
                  </div>

                  <div className="notification-history-details">
                    <div className="notification-history-title">
                      <h3>{notification.title}</h3>

                      {!notification.is_read && (
                        <span className="notification-new-label">
                          New
                        </span>
                      )}
                    </div>

                    <p>{notification.message}</p>

                    {notification.order_number && (
                      <span className="notification-history-order">
                        Order #{notification.order_number}
                      </span>
                    )}

                    <span className="notification-history-date">
                      <Clock size={13} />
                      {formatDate(notification.created_at)}
                    </span>

                    <div className="notification-history-actions">
                      <button
                        type="button"
                        onClick={() =>
                          handleNotificationClick(notification)
                        }
                        disabled={updatingId === notification.id}
                      >
                        View Orders
                      </button>

                      {!notification.is_read && (
                        <button
                          type="button"
                          className="history-mark-read"
                          onClick={() => markAsRead(notification.id)}
                          disabled={updatingId === notification.id}
                        >
                          <Check size={14} />
                          {updatingId === notification.id
                            ? "Updating..."
                            : "Mark as read"}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* FOOTER */}
        <footer className="notifications-page-footer">
          <Link to="/dashboard">Dashboard</Link>
          <span>·</span>
          <Link to="/orders">My Orders</Link>
          <span>·</span>
          <Link to="/support">Customer Support</Link>
        </footer>

      </div>
    </div>
  );
}

export default Notifications;
