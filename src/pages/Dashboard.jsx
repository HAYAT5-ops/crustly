
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Dashboard.css";
import CustomerNotifications from "../components/CustomerNotifications";

function formatDate(date) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatStatus(status) {
  if (!status) return "Unknown";

  return status.charAt(0).toUpperCase() + status.slice(1);
}

function Dashboard() {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const fetchDashboard = async () => {
      const token =
        localStorage.getItem("crustlyCustomerToken") ||
        sessionStorage.getItem("crustlyCustomerToken");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await api.get("/orders/dashboard-summary");

        if (isMounted) {
          setDashboard(response.data);
        }
      } catch (err) {
        if (!isMounted) return;

        if (err.response?.status === 401) {
          localStorage.removeItem("crustlyCustomerToken");
          localStorage.removeItem("crustlyCustomerUser");
          sessionStorage.removeItem("crustlyCustomerToken");
          sessionStorage.removeItem("crustlyCustomerUser");

          navigate("/login", { replace: true });
          return;
        }

        setError(
          err.response?.data?.message ||
            "Unable to load your dashboard. Please try again."
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDashboard();

    return () => {
      isMounted = false;
    };
  }, [navigate, retry]);

  const handleSignOut = () => {
    localStorage.removeItem("crustlyCustomerToken");
    localStorage.removeItem("crustlyCustomerUser");
    sessionStorage.removeItem("crustlyCustomerToken");
    sessionStorage.removeItem("crustlyCustomerUser");

    navigate("/login", { replace: true });
  };

  const stats = dashboard?.stats || {};
  const recentOrders = dashboard?.recent_orders || [];

  return (
    <div className="dashboard-page">
      <aside className="dashboard-sidebar">
        <Link to="/" className="dashboard-logo">
          {"🍕"} Crustly<span>.</span>
        </Link>

        <p className="sidebar-label">MENU</p>

        <nav className="dashboard-nav">
          <Link to="/dashboard" className="dashboard-nav-link active">
            {"▦"} Overview
          </Link>

          <Link to="/pizza-builder" className="dashboard-nav-link">
            {"🍕"} Order Pizza
          </Link>

          <Link to="/orders" className="dashboard-nav-link">
            {"▤"} My Orders
          </Link>

          <Link to="/tracking" className="dashboard-nav-link">
            {"🚚"} Track Order
          </Link>
        </nav>

        <div className="dashboard-sidebar-bottom">
          <Link to="/profile" className="dashboard-nav-link">
            {"♙"} My Profile
          </Link>

          <Link to="/settings" className="dashboard-nav-link">
            {"⚙"} Settings
          </Link>

          <button
            type="button"
            className="dashboard-logout"
            onClick={handleSignOut}
          >
            {"↪"} Sign Out
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <span className="dashboard-date">CUSTOMER PORTAL</span>
            <h1>My Dashboard</h1>
          </div>

          <CustomerNotifications />
        </header>

        <section className="dashboard-welcome">
          <div>
            <span>WELCOME BACK {"👋"}</span>
            <h2>Hungry for something delicious?</h2>
            <p>Your next favorite pizza is just a few clicks away.</p>

            <Link
              to="/pizza-builder"
              className="dashboard-order-button"
            >
              Order Your Pizza {"→"}
            </Link>
          </div>

          <div className="dashboard-welcome-emoji">{"🍕"}</div>
        </section>

        {error && (
          <div className="dashboard-error">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => setRetry((value) => value + 1)}
            >
              Try Again
            </button>
          </div>
        )}

        <section className="dashboard-stats">
          <article className="dashboard-stat-card">
            <span className="stat-icon">{"🛍️"}</span>
            <p>Total Orders</p>
            <h3>{loading ? "..." : stats.total_orders ?? 0}</h3>
            <span className="stat-note">Orders placed</span>
          </article>

          <article className="dashboard-stat-card">
            <span className="stat-icon">{"🚚"}</span>
            <p>Active Orders</p>
            <h3>{loading ? "..." : stats.active_orders ?? 0}</h3>
            <span className="stat-note">Currently in progress</span>
          </article>

          <article className="dashboard-stat-card">
            <span className="stat-icon">{"❤️"}</span>
            <p>Favorite Pizza</p>
            <h3 className="favorite-stat">
              {loading ? "..." : stats.favorite_pizza || "Not yet"}
            </h3>
            <span className="stat-note">Your top choice</span>
          </article>

          <article className="dashboard-stat-card">
            <span className="stat-icon">{"💰"}</span>
            <p>Total Spent</p>
            <h3>
              {loading
                ? "..."
                : Number(stats.total_spent || 0).toLocaleString()}
            </h3>
            <span className="stat-note">ETB overall</span>
          </article>
        </section>

        <section className="dashboard-content-grid">
          <div className="dashboard-orders">
            <div className="dashboard-section-heading">
              <div>
                <span>YOUR ACTIVITY</span>
                <h2>Recent Orders</h2>
              </div>

              <Link to="/orders">View All {"→"}</Link>
            </div>

            <div className="orders-table-wrapper">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>ORDER</th>
                    <th>ITEM</th>
                    <th>DATE</th>
                    <th>AMOUNT</th>
                    <th>STATUS</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="5" className="dashboard-empty">
                        Loading your orders...
                      </td>
                    </tr>
                  ) : recentOrders.length > 0 ? (
                    recentOrders.map((order) => {
                      const itemNames = (order.items || [])
                        .map(
                          (item) =>
                            `${item.product_name} x${item.quantity}`
                        )
                        .join(", ");

                      return (
                        <tr key={order.id}>
                          <td>
                            {order.order_number || `#${order.id}`}
                          </td>

                          <td>{itemNames || "Pizza order"}</td>

                          <td>{formatDate(order.created_at)}</td>

                          <td>
                            {Number(order.total_amount).toLocaleString()} ETB
                          </td>

                          <td>
                            <span
                              className={`order-status ${String(
                                order.order_status || "unknown"
                              ).toLowerCase()}`}
                            >
                              {formatStatus(order.order_status)}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="5" className="dashboard-empty">
                        <div>
                          <span>{"🍕"}</span>
                          <strong>No orders yet</strong>
                          <p>
                            Your pizza orders will appear here.
                          </p>
                          <Link to="/pizza-builder">
                            Place Your First Order {"→"}
                          </Link>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <aside className="dashboard-side-card">
            <div className="dashboard-section-heading">
              <div>
                <span>QUICK ACCESS</span>
                <h2>Explore</h2>
              </div>
            </div>

            <Link to="/pizza-builder" className="quick-action">
              <span>{"🍕"}</span>
              <div>
                <strong>Build Your Pizza</strong>
                <p>Create your own combination</p>
              </div>
              <b>{"→"}</b>
            </Link>

            <Link to="/orders" className="quick-action">
              <span>{"📦"}</span>
              <div>
                <strong>Order History</strong>
                <p>Check your previous orders</p>
              </div>
              <b>{"→"}</b>
            </Link>

            <Link to="/tracking" className="quick-action">
              <span>{"🚚"}</span>
              <div>
                <strong>Track Delivery</strong>
                <p>Follow your current order</p>
              </div>
              <b>{"→"}</b>
            </Link>
          </aside>
        </section>

        <footer className="dashboard-footer">
          © 2026 Crustly. Made with {"❤️"} for pizza lovers.
        </footer>
      </main>
    </div>
  );
}

export default Dashboard;
