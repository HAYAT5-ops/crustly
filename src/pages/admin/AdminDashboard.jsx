
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  ShoppingBag,
  Users,
  TrendingUp,
  DollarSign,
  Clock,
  ArrowUpRight,
  Package,
  RefreshCw,
  Trophy,
} from "lucide-react";

import {
  getDashboardSummary,
  getRevenueAnalytics,
  getRecentOrders,
  getTopProducts,
} from "../../services/api";

import "./AdminDashboard.css";

// FORMAT CURRENCY
function formatMoney(value) {
  return `ETB ${Number(value || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

// FORMAT ORDER STATUS
function formatStatus(status) {
  if (!status) return "Unknown";

  return status.charAt(0).toUpperCase() + status.slice(1);
}

function AdminDashboard() {
  const [summary, setSummary] = useState(null);
  const [revenue, setRevenue] = useState([]);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // LOAD DASHBOARD DATA
  const loadDashboard = useCallback(async () => {
    try {
      setError("");

      const [
        summaryResponse,
        revenueResponse,
        ordersResponse,
        productsResponse,
      ] = await Promise.all([
        getDashboardSummary(),
        getRevenueAnalytics(),
        getRecentOrders(),
        getTopProducts(),
      ]);

      setSummary(summaryResponse.data.summary);
      setRevenue(revenueResponse.data.months || []);
      setOrders(ordersResponse.data.orders || []);
      setProducts(productsResponse.data.products || []);
    } catch (err) {
      console.error("Dashboard loading error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load dashboard information. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // MAIN STATISTICS
  const stats = summary
    ? [
        {
          title: "Collected Revenue",
          value: formatMoney(summary.collected_revenue),
          icon: DollarSign,
          change: "Paid orders",
        },
        {
          title: "Total Orders",
          value: summary.total_orders,
          icon: ShoppingBag,
          change: "All orders",
        },
        {
          title: "Total Customers",
          value: summary.total_customers,
          icon: Users,
          change: "Registered customers",
        },
        {
          title: "Pending Orders",
          value: summary.pending_orders,
          icon: Clock,
          change: "Needs attention",
        },
      ]
    : [];

  // REVENUE CHART SCALING
  const maxRevenue = Math.max(
    ...revenue.map((item) =>
      Number(item.collected_revenue || 0)
    ),
    1
  );

  return (
    <main className="admin-main">
      {/* DASHBOARD HEADER */}
      <header className="admin-topbar">
        <div>
          <h1>Dashboard Overview</h1>
          <p>Welcome back, Administrator!</p>
        </div>

        <div className="admin-dashboard-actions">
          <button
            type="button"
            className="admin-refresh-button"
            onClick={loadDashboard}
            disabled={loading}
          >
            <RefreshCw
              size={16}
              className={loading ? "refresh-spinning" : ""}
            />
            Refresh
          </button>

          <div className="admin-profile">
            <div className="admin-avatar">A</div>

            <div>
              <strong>Administrator</strong>
              <span>Crustly Management</span>
            </div>
          </div>
        </div>
      </header>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="admin-dashboard-error" role="alert">
          <p>{error}</p>

          <button type="button" onClick={loadDashboard}>
            Try Again
          </button>
        </div>
      )}

      {/* LOADING STATE */}
      {loading && !summary ? (
        <div className="admin-loading">
          <RefreshCw size={25} />
          <p>Loading your dashboard...</p>
        </div>
      ) : (
        <>
          {/* MAIN STATISTICS */}
          <section className="admin-stats">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  className="admin-stat-card"
                  key={stat.title}
                >
                  <div className="stat-top">
                    <div className="stat-icon">
                      <Icon size={21} />
                    </div>

                    <span>
                      <TrendingUp size={14} />
                      Live data
                    </span>
                  </div>

                  <p>{stat.title}</p>
                  <h2>{stat.value}</h2>

                  <small className="admin-stat-note">
                    {stat.change}
                  </small>
                </div>
              );
            })}
          </section>

          {/* SECONDARY STATISTICS */}
          <section className="admin-secondary-stats">
            <div className="admin-mini-card">
              <div>
                <span>Preparing Orders</span>
                <strong>
                  {summary?.preparing_orders ?? 0}
                </strong>
              </div>

              <Package size={22} />
            </div>

            <div className="admin-mini-card">
              <div>
                <span>Delivered Orders</span>
                <strong>
                  {summary?.delivered_orders ?? 0}
                </strong>
              </div>

              <ShoppingBag size={22} />
            </div>

            <div className="admin-mini-card">
              <div>
                <span>Pending Payments</span>
                <strong>
                  {formatMoney(summary?.pending_payments)}
                </strong>
              </div>

              <Clock size={22} />
            </div>

            <div className="admin-mini-card">
              <div>
                <span>Available Products</span>
                <strong>
                  {summary?.total_products ?? 0}
                </strong>
              </div>

              <Package size={22} />
            </div>
          </section>

          {/* RECENT ORDERS */}
          <section className="admin-orders-section">
            <div className="section-heading">
              <div>
                <h2>Recent Orders</h2>
                <p>
                  Latest customer orders from your database.
                </p>
              </div>

              <Link to="/admin/orders">
                View All <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="admin-table-wrapper">
              <table className="admin-orders-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Phone</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {orders.length > 0 ? (
                    orders.map((order) => (
                      <tr key={order.id}>
                        <td>
                          {order.order_number || `#${order.id}`}
                        </td>

                        <td>{order.customer_name}</td>

                        <td>{order.customer_phone}</td>

                        <td>
                          {formatMoney(order.total_amount)}
                        </td>

                        <td>
                          <span
                            className={`order-status ${
                              order.order_status?.toLowerCase() ||
                              "unknown"
                            }`}
                          >
                            {formatStatus(order.order_status)}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="admin-empty">
                        No orders found yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* REVENUE AND TOP PRODUCTS */}
          <div className="admin-dashboard-grid">
            {/* MONTHLY REVENUE */}
            <section className="admin-data-section">
              <div className="section-heading">
                <div>
                  <h2>Monthly Revenue</h2>
                  <p>Collected revenue by month.</p>
                </div>
              </div>

              {revenue.length > 0 ? (
                <div className="admin-revenue-list">
                  {revenue.map((item) => {
                    const amount = Number(
                      item.collected_revenue || 0
                    );

                    return (
                      <div
                        className="admin-revenue-item"
                        key={item.month}
                      >
                        <div className="admin-revenue-info">
                          <strong>{item.month}</strong>
                          <span>{formatMoney(amount)}</span>
                        </div>

                        <div className="admin-revenue-track">
                          <div
                            className="admin-revenue-bar"
                            style={{
                              width: `${Math.max(
                                (amount / maxRevenue) * 100,
                                amount > 0 ? 3 : 0
                              )}%`,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="admin-empty">
                  No monthly revenue data available yet.
                </p>
              )}
            </section>

            {/* BEST-SELLING PRODUCTS */}
            <section className="admin-data-section">
              <div className="section-heading">
                <div>
                  <h2>Best-Selling Pizzas</h2>
                  <p>Your top-selling products.</p>
                </div>

                <Trophy size={21} color="#e63946" />
              </div>

              {products.length > 0 ? (
                <div className="admin-top-products">
                  {products.map((product, index) => (
                    <div
                      className="admin-product-item"
                      key={
                        product.product_id ??
                        `${product.product_name}-${index}`
                      }
                    >
                      <div className="admin-product-rank">
                        {index + 1}
                      </div>

                      <div className="admin-product-details">
                        <strong>{product.product_name}</strong>

                        <span>
                          {product.total_quantity_sold} sold ·{" "}
                          {product.total_orders} orders
                        </span>
                      </div>

                      <strong className="admin-product-sales">
                        {formatMoney(product.total_sales)}
                      </strong>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="admin-empty">
                  No product sales available yet.
                </p>
              )}
            </section>
          </div>

          {/* DASHBOARD FOOTER */}
          <div className="admin-dashboard-footer">
            <span>
              Cancelled orders: {summary?.cancelled_orders ?? 0}
            </span>

            <span>
              Dashboard data is loaded from your Crustly database.
            </span>
          </div>
        </>
      )}
    </main>
  );
}

export default AdminDashboard;
