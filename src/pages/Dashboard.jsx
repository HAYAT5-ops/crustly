
import { Link } from "react-router-dom";
import "./Dashboard.css";

const recentOrders = [
  {
    id: "#CR-1024",
    pizza: "Pepperoni Feast",
    date: "Dec 18, 2026",
    amount: 580,
    status: "Delivered",
  },
  {
    id: "#CR-1023",
    pizza: "Margherita",
    date: "Dec 16, 2026",
    amount: 450,
    status: "Preparing",
  },
  {
    id: "#CR-1022",
    pizza: "BBQ Chicken",
    date: "Dec 14, 2026",
    amount: 620,
    status: "Delivered",
  },
];

function Dashboard() {
  return (
    <div className="dashboard-page">
      <aside className="dashboard-sidebar">
        <Link to="/" className="dashboard-logo">🍕 Crustly<span>.</span></Link>

        <p className="sidebar-label">MENU</p>
        <nav className="dashboard-nav">
          <Link to="/dashboard" className="dashboard-nav-link active">▦ Overview</Link>
          <Link to="/pizza-builder" className="dashboard-nav-link">🍕 Order Pizza</Link>
          <Link to="/orders" className="dashboard-nav-link">▤ My Orders</Link>
          <Link to="/tracking" className="dashboard-nav-link">⌖ Track Order</Link>
        </nav>

        <p className="sidebar-label">ACCOUNT</p>
        <nav className="dashboard-nav">
          <a href="#profile" className="dashboard-nav-link">♙ My Profile</a>
          <a href="#settings" className="dashboard-nav-link">⚙ Settings</a>
        </nav>

        <Link to="/login" className="dashboard-logout">↪ Sign Out</Link>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <span className="dashboard-date">CUSTOMER PORTAL</span>
            <h1>My Dashboard</h1>
          </div>
          <div className="dashboard-user">
            <div className="dashboard-avatar">H</div>
            <div>
              <strong>Hayat</strong>
              <span>Customer</span>
            </div>
          </div>
        </header>

        <section className="dashboard-welcome">
          <div>
            <span>WELCOME BACK 👋</span>
            <h2>Hungry for something delicious?</h2>
            <p>Your next favorite pizza is just a few clicks away.</p>
            <Link to="/pizza-builder" className="dashboard-order-button">
              Order Your Pizza →
            </Link>
          </div>
          <div className="dashboard-welcome-emoji">🍕</div>
        </section>

        <section className="dashboard-stats">
          <article className="dashboard-stat-card">
            <span className="stat-icon">🛍️</span>
            <p>Total Orders</p>
            <h3>12</h3>
            <span className="stat-note">Orders placed</span>
          </article>

          <article className="dashboard-stat-card">
            <span className="stat-icon">🚚</span>
            <p>Active Orders</p>
            <h3>1</h3>
            <span className="stat-note">Currently in progress</span>
          </article>

          <article className="dashboard-stat-card">
            <span className="stat-icon">❤️</span>
            <p>Favorite Pizza</p>
            <h3 className="favorite-stat">Pepperoni</h3>
            <span className="stat-note">Your top choice</span>
          </article>

          <article className="dashboard-stat-card">
            <span className="stat-icon">💰</span>
            <p>Total Spent</p>
            <h3>6,450</h3>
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
              <Link to="/orders">View All →</Link>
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
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td>{order.id}</td>
                      <td>{order.pizza}</td>
                      <td>{order.date}</td>
                      <td>{order.amount.toLocaleString()} ETB</td>
                      <td>
                        <span className={`order-status ${order.status.toLowerCase()}`}>
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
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
              <span>🍕</span>
              <div>
                <strong>Build Your Pizza</strong>
                <p>Create your own combination</p>
              </div>
              <b>→</b>
            </Link>

            <Link to="/orders" className="quick-action">
              <span>📦</span>
              <div>
                <strong>Order History</strong>
                <p>Check your previous orders</p>
              </div>
              <b>→</b>
            </Link>

            <Link to="/tracking" className="quick-action">
              <span>🚚</span>
              <div>
                <strong>Track Delivery</strong>
                <p>Follow your current order</p>
              </div>
              <b>→</b>
            </Link>
          </aside>
        </section>

        <footer className="dashboard-footer">
          © 2026 Crustly. Made with ❤️ for pizza lovers.
        </footer>
      </main>
    </div>
  );
}

export default Dashboard;
