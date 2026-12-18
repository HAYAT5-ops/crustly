
import { useState } from "react";
import {
  LayoutDashboard,
  ShoppingBag,
  Pizza,
  MapPin,
  User,
  Settings,
  LogOut,
  Search,
  Eye,
  Truck,
  X,
  Clock,
  CheckCircle,
  Package,
} from "lucide-react";
import { Link } from "react-router-dom";
import "./MyOrders.css";

const initialOrders = [
  {
    id: "CR-2026-001",
    date: "Dec 18, 2026",
    items: ["Pepperoni Pizza", "Garlic Bread"],
    quantity: 2,
    total: 720,
    status: "Preparing",
    address: "Bole, Addis Ababa",
    payment: "Cash on Delivery",
  },
  {
    id: "CR-2026-002",
    date: "Dec 16, 2026",
    items: ["Margherita Pizza"],
    quantity: 1,
    total: 450,
    status: "Delivered",
    address: "CMC, Addis Ababa",
    payment: "Cash on Delivery",
  },
  {
    id: "CR-2026-003",
    date: "Dec 12, 2026",
    items: ["BBQ Chicken Pizza", "Soft Drink"],
    quantity: 2,
    total: 700,
    status: "Delivered",
    address: "Bole, Addis Ababa",
    payment: "Cash on Delivery",
  },
  {
    id: "CR-2026-004",
    date: "Dec 10, 2026",
    items: ["Four Cheese Pizza"],
    quantity: 1,
    total: 700,
    status: "Cancelled",
    address: "Piassa, Addis Ababa",
    payment: "Cash on Delivery",
  },
  {
    id: "CR-2026-005",
    date: "Dec 08, 2026",
    items: ["Veggie Supreme", "Garlic Bread"],
    quantity: 2,
    total: 580,
    status: "Delivered",
    address: "Kazanchis, Addis Ababa",
    payment: "Cash on Delivery",
  },
];

function MyOrders() {
  const [orders] = useState(initialOrders);
  const [activeFilter, setActiveFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);

  const filters = ["All", "Preparing", "Delivered", "Cancelled"];

  const filteredOrders = orders.filter((order) => {
    const matchesFilter =
      activeFilter === "All" || order.status === activeFilter;

    const matchesSearch =
      order.id.toLowerCase().includes(search.toLowerCase()) ||
      order.items.join(" ").toLowerCase().includes(search.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const getStatusClass = (status) => {
    if (status === "Delivered") return "my-order-delivered";
    if (status === "Preparing") return "my-order-preparing";
    if (status === "Cancelled") return "my-order-cancelled";
    return "";
  };

  return (
    <div className="my-orders-layout">
      <aside className="my-orders-sidebar">
        <Link to="/dashboard" className="my-orders-brand">
          <Pizza size={28} />
          <span>Crustly</span>
        </Link>

        <p className="my-orders-menu-label">MENU</p>

        <nav className="my-orders-nav">
          <Link to="/dashboard" className="my-orders-nav-link">
            <LayoutDashboard size={19} />
            Dashboard
          </Link>

          <Link to="/pizza-builder" className="my-orders-nav-link">
            <Pizza size={19} />
            Order Pizza
          </Link>

          <Link to="/orders" className="my-orders-nav-link active">
            <ShoppingBag size={19} />
            My Orders
          </Link>

          <Link to="/tracking" className="my-orders-nav-link">
            <MapPin size={19} />
            Track Order
          </Link>

          <a href="/dashboard" className="my-orders-nav-link">
            <User size={19} />
            Profile
          </a>

          <a href="/dashboard" className="my-orders-nav-link">
            <Settings size={19} />
            Settings
          </a>
        </nav>

        <Link to="/login" className="my-orders-logout">
          <LogOut size={19} />
          Sign Out
        </Link>
      </aside>

      <main className="my-orders-main">
        <header className="my-orders-header">
          <div>
            <span className="my-orders-eyebrow">YOUR ACTIVITY</span>
            <h1>My Orders</h1>
            <p>Keep track of all your delicious Crustly orders.</p>
          </div>

          <Link to="/pizza-builder" className="my-orders-new-btn">
            <Pizza size={18} />
            Order Again
          </Link>
        </header>

        <section className="my-orders-stats">
          <div className="my-orders-stat-card">
            <div className="my-orders-stat-icon red">
              <ShoppingBag size={21} />
            </div>
            <div>
              <span>Total Orders</span>
              <h2>{orders.length}</h2>
            </div>
          </div>

          <div className="my-orders-stat-card">
            <div className="my-orders-stat-icon orange">
              <Clock size={21} />
            </div>
            <div>
              <span>In Progress</span>
              <h2>{orders.filter((o) => o.status === "Preparing").length}</h2>
            </div>
          </div>

          <div className="my-orders-stat-card">
            <div className="my-orders-stat-icon green">
              <CheckCircle size={21} />
            </div>
            <div>
              <span>Delivered</span>
              <h2>{orders.filter((o) => o.status === "Delivered").length}</h2>
            </div>
          </div>

          <div className="my-orders-stat-card">
            <div className="my-orders-stat-icon dark">
              <Package size={21} />
            </div>
            <div>
              <span>Total Spent</span>
              <h2>
                {orders
                  .filter((o) => o.status !== "Cancelled")
                  .reduce((sum, o) => sum + o.total, 0)
                  .toLocaleString()} ETB
              </h2>
            </div>
          </div>
        </section>

        <section className="my-orders-panel">
          <div className="my-orders-panel-header">
            <div>
              <h2>Order History</h2>
              <p>View and manage your previous orders.</p>
            </div>

            <div className="my-orders-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search orders..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="my-orders-filters">
            {filters.map((filter) => (
              <button
                key={filter}
                className={activeFilter === filter ? "selected" : ""}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
                {filter === "All" && (
                  <span>{orders.length}</span>
                )}
              </button>
            ))}
          </div>

          <div className="my-orders-table-wrap">
            <table className="my-orders-table">
              <thead>
                <tr>
                  <th>ORDER ID</th>
                  <th>DATE</th>
                  <th>ITEMS</th>
                  <th>TOTAL</th>
                  <th>STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.length > 0 ? (
                  filteredOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="my-order-id">{order.id}</td>
                      <td>{order.date}</td>
                      <td>
                        <div className="my-order-items">
                          {order.items.map((item) => (
                            <span key={item}>{item}</span>
                          ))}
                        </div>
                      </td>
                      <td className="my-order-total">
                        {order.total.toLocaleString()} ETB
                      </td>
                      <td>
                        <span className={`my-order-status ${getStatusClass(order.status)}`}>
                          {order.status}
                        </span>
                      </td>
                      <td>
                        <button
                          className="my-order-view-btn"
                          onClick={() => setSelectedOrder(order)}
                          title="View order details"
                        >
                          <Eye size={17} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="my-orders-empty">
                      No orders found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <div className="my-orders-help">
          <div>
            <h3>Craving something delicious?</h3>
            <p>Your next favorite pizza is just a few clicks away.</p>
          </div>
          <Link to="/pizza-builder">Explore Menu</Link>
        </div>
      </main>

      {selectedOrder && (
        <div
          className="my-order-modal-overlay"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="my-order-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="my-order-modal-header">
              <div>
                <span>ORDER DETAILS</span>
                <h2>{selectedOrder.id}</h2>
              </div>

              <button onClick={() => setSelectedOrder(null)}>
                <X size={21} />
              </button>
            </div>

            <div className="my-order-modal-status">
              <span className={`my-order-status ${getStatusClass(selectedOrder.status)}`}>
                {selectedOrder.status}
              </span>
              <p>Placed on {selectedOrder.date}</p>
            </div>

            <div className="my-order-modal-section">
              <h3>Order Items</h3>
              {selectedOrder.items.map((item) => (
                <div className="my-order-modal-item" key={item}>
                  <span>{item}</span>
                  <strong>Included</strong>
                </div>
              ))}
            </div>

            <div className="my-order-modal-section">
              <h3>Delivery Information</h3>
              <p><MapPin size={17} /> {selectedOrder.address}</p>
              <p><Truck size={17} /> {selectedOrder.payment}</p>
            </div>

            <div className="my-order-modal-total">
              <span>Total Amount</span>
              <strong>{selectedOrder.total.toLocaleString()} ETB</strong>
            </div>

            {selectedOrder.status === "Preparing" && (
              <Link
                to="/tracking"
                className="my-order-track-btn"
              >
                Track This Order
              </Link>
            )}

            <button
              className="my-order-close-btn"
              onClick={() => setSelectedOrder(null)}
            >
              Close Details
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyOrders;
