
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  Check,
  CheckCheck,
  Package,
  X,
  LoaderCircle,
} from "lucide-react";

import api from "../services/api";
import "./CustomerNotifications.css";

function CustomerNotifications() {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch customer notifications from the backend
  const fetchNotifications = async () => {
    setLoading(true);

    try {
      const response = await api.get("/notifications");

      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unreadCount || 0);
      setError("");
    } catch (err) {
      console.error("Notification loading error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load notifications. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Load notifications when the component mounts
  // Refresh automatically every 30 seconds
  useEffect(() => {
    fetchNotifications();

    const interval = setInterval(() => {
      fetchNotifications();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // Mark one notification as read
  const markAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);

      setNotifications((previous) =>
        previous.map((item) =>
          item.id === id
            ? { ...item, is_read: true }
            : item
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));

      return true;
    } catch (err) {
      console.error("Unable to mark notification as read:", err);
      return false;
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      await api.patch("/notifications/read-all");

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          is_read: true,
        }))
      );

      setUnreadCount(0);
    } catch (err) {
      console.error("Unable to mark all notifications as read:", err);
    }
  };

  // Handle clicking a notification
  const handleNotificationClick = async (notification) => {
    if (!notification.is_read) {
      const success = await markAsRead(notification.id);

      if (!success) return;
    }

    setIsOpen(false);
    navigate("/orders");
  };

  // Format notification date and time
  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="customer-notifications">

      {/* Notification Bell */}
      <button
        type="button"
        className="notification-bell"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label="Open notifications"
        aria-expanded={isOpen}
      >
        <Bell size={21} />

        {unreadCount > 0 && (
          <span className="notification-count">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Dropdown */}
      {isOpen && (
        <>
          <div
            className="notification-overlay"
            onClick={() => setIsOpen(false)}
          />

          <div className="notification-dropdown">

            {/* Dropdown Header */}
            <div className="notification-header">
              <div>
                <h3>Notifications</h3>

                <span>
                  {unreadCount} unread notification
                  {unreadCount !== 1 ? "s" : ""}
                </span>
              </div>

              <button
                type="button"
                className="notification-close"
                onClick={() => setIsOpen(false)}
                aria-label="Close notifications"
              >
                <X size={19} />
              </button>
            </div>

            {/* Mark All as Read */}
            {unreadCount > 0 && (
              <button
                type="button"
                className="mark-all-read"
                onClick={markAllAsRead}
              >
                <CheckCheck size={15} />
                Mark all as read
              </button>
            )}

            {/* Notification List */}
            <div className="notification-list">

              {loading && (
                <div className="notification-loading">
                  <LoaderCircle size={20} />
                  Loading notifications...
                </div>
              )}

              {!loading && error && (
                <div className="notification-error">
                  {error}

                  <button
                    type="button"
                    onClick={fetchNotifications}
                  >
                    Try again
                  </button>
                </div>
              )}

              {!loading &&
                !error &&
                notifications.length === 0 && (
                  <div className="notification-empty">
                    <Bell size={32} />

                    <h4>No notifications yet</h4>

                    <p>
                      Updates about your pizza orders will
                      appear here.
                    </p>
                  </div>
                )}

              {!loading &&
                !error &&
                notifications.map((notification) => (
                  <button
                    type="button"
                    key={notification.id}
                    className={`notification-item ${
                      notification.is_read ? "read" : "unread"
                    }`}
                    onClick={() =>
                      handleNotificationClick(notification)
                    }
                  >
                    <span className="notification-icon">
                      <Package size={19} />
                    </span>

                    <span className="notification-content">
                      <strong>
                        {notification.title}
                      </strong>

                      <span className="notification-message">
                        {notification.message}
                      </span>

                      {notification.order_number && (
                        <span className="notification-order">
                          Order #{notification.order_number}
                        </span>
                      )}

                      <span className="notification-date">
                        {formatDate(notification.created_at)}
                      </span>
                    </span>

                    {!notification.is_read && (
                      <span className="notification-unread-dot" />
                    )}
                  </button>
                ))}
            </div>

            {/* Dropdown Footer */}
            {notifications.length > 0 && !loading && (
              <button
  type="button"
  className="notification-footer"
  onClick={() => {
    setIsOpen(false);
    navigate("/notifications");
  }}
>
  View notification history
  <Bell size={16} />
</button>
            )}

          </div>
        </>
      )}
    </div>
  );
}

export default CustomerNotifications;
