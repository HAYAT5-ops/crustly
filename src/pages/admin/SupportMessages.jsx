
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Pizza,
  Users,
  Settings,
  LogOut,
  Headphones,
  Search,
  Eye,
  Trash2,
  X,
  Mail,
  Phone,
  CalendarDays,
  MessageSquare,
} from "lucide-react";
import "./SupportMessages.css";

function SupportMessages() {
  const [messages, setMessages] = useState(() =>
    JSON.parse(localStorage.getItem("crustlySupportRequests") || "[]").map(
      (message) => ({
        ...message,
        status: message.status || "Pending",
      })
    )
  );

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [topicFilter, setTopicFilter] = useState("All");
  const [selectedMessage, setSelectedMessage] = useState(null);

  const saveMessages = (updatedMessages) => {
    setMessages(updatedMessages);
    localStorage.setItem(
      "crustlySupportRequests",
      JSON.stringify(updatedMessages)
    );
    setSelectedMessage(null);
  };

  const updateStatus = (id, status) => {
    const updated = messages.map((message) =>
      message.id === id ? { ...message, status } : message
    );
    saveMessages(updated);
  };

  const deleteMessage = (id) => {
    if (window.confirm("Are you sure you want to delete this message?")) {
      saveMessages(messages.filter((message) => message.id !== id));
    }
  };

  const filteredMessages = messages.filter((message) => {
    const matchesSearch = [
      message.name,
      message.email,
      message.orderNumber,
      message.id,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || message.status === statusFilter;

    const matchesTopic =
      topicFilter === "All" || message.topic === topicFilter;

    return matchesSearch && matchesStatus && matchesTopic;
  });

  const pendingCount = messages.filter(
    (message) => message.status === "Pending"
  ).length;

  const progressCount = messages.filter(
    (message) => message.status === "In Progress"
  ).length;

  const resolvedCount = messages.filter(
    (message) => message.status === "Resolved"
  ).length;

  const formatDate = (date) => {
    if (!date) return "Date unavailable";
    return new Date(date).toLocaleDateString();
  };

  return (
    <div className="support-messages-layout">
      <aside className="support-messages-sidebar">
        <Link to="/" className="support-messages-logo">
          🍕 Crustly<span>.</span>
        </Link>

        <p className="support-messages-label">ADMIN MENU</p>

        <nav className="support-messages-nav">
          <Link to="/admin/dashboard">
            <LayoutDashboard size={19} /> Dashboard
          </Link>
          <Link to="/admin/orders">
            <ShoppingBag size={19} /> Orders
          </Link>
          <Link to="/admin/products">
            <Pizza size={19} /> Products
          </Link>
          <Link to="/admin/inventory">
            <Package size={19} /> Inventory
          </Link>
          <Link to="/admin/customers">
            <Users size={19} /> Customers
          </Link>
          <Link to="/admin/support" className="active">
            <Headphones size={19} /> Support Messages
          </Link>
          <Link to="/admin/settings">
            <Settings size={19} /> Settings
          </Link>
        </nav>

        <Link to="/admin/login" className="support-messages-logout">
          <LogOut size={19} /> Sign Out
        </Link>
      </aside>

      <main className="support-messages-main">
        <header className="support-messages-header">
          <div>
            <p>Admin / Support Messages</p>
            <h1>Customer Messages</h1>
          </div>
          <div className="support-messages-header-icon">
            <Headphones size={22} />
          </div>
        </header>

        <section className="support-messages-welcome">
          <div>
            <span>CUSTOMER SERVICE</span>
            <h2>Manage Customer Requests</h2>
            <p>
              Review customer questions, handle reported problems, and keep
              track of support requests.
            </p>
          </div>
          <MessageSquare size={48} />
        </section>

        <section className="support-messages-stats">
          <div className="support-message-stat">
            <span>Total Messages</span>
            <strong>{messages.length}</strong>
          </div>
          <div className="support-message-stat pending">
            <span>Pending</span>
            <strong>{pendingCount}</strong>
          </div>
          <div className="support-message-stat progress">
            <span>In Progress</span>
            <strong>{progressCount}</strong>
          </div>
          <div className="support-message-stat resolved">
            <span>Resolved</span>
            <strong>{resolvedCount}</strong>
          </div>
        </section>

        <section className="support-messages-table-card">
          <div className="support-messages-table-heading">
            <div>
              <h2>All Support Requests</h2>
              <p>View and manage customer messages.</p>
            </div>
            <span>{filteredMessages.length} messages</span>
          </div>

          <div className="support-messages-filters">
            <div className="support-messages-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search name, email, order..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>

            <select
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
            >
              <option value="All">All Topics</option>
              <option value="Order Issue">Order Issue</option>
              <option value="Payment Problem">Payment Problem</option>
              <option value="Delivery Problem">Delivery Problem</option>
              <option value="Food Quality">Food Quality</option>
              <option value="Account Problem">Account Problem</option>
              <option value="Other Question">Other Question</option>
            </select>
          </div>

          {filteredMessages.length === 0 ? (
            <div className="support-messages-empty">
              <MessageSquare size={42} />
              <h3>No messages found</h3>
              <p>
                Customer support messages will appear here when submitted.
              </p>
              <Link to="/support">Open Customer Support</Link>
            </div>
          ) : (
            <div className="support-messages-table-wrapper">
              <table className="support-messages-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Topic</th>
                    <th>Order Number</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMessages.map((message) => (
                    <tr key={message.id}>
                      <td>
                        <div className="support-message-customer">
                          <div className="support-message-avatar">
                            {(message.name || "?").charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <strong>{message.name}</strong>
                            <span>{message.email}</span>
                          </div>
                        </div>
                      </td>
                      <td>{message.topic}</td>
                      <td>{message.orderNumber || "—"}</td>
                      <td>{formatDate(message.date)}</td>
                      <td>
                        <span
                          className={`support-message-status ${message.status
                            .toLowerCase()
                            .replace(" ", "-")}`}
                        >
                          {message.status}
                        </span>
                      </td>
                      <td>
                        <div className="support-message-actions">
                          <button
                            title="View message"
                            onClick={() => setSelectedMessage(message)}
                          >
                            <Eye size={17} />
                          </button>
                          <button
                            title="Delete message"
                            className="delete"
                            onClick={() => deleteMessage(message.id)}
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {selectedMessage && (
          <div
            className="support-message-modal-overlay"
            onClick={() => setSelectedMessage(null)}
          >
            <div
              className="support-message-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="support-message-modal-header">
                <div>
                  <span>SUPPORT REQUEST</span>
                  <h2>Message Details</h2>
                </div>
                <button onClick={() => setSelectedMessage(null)}>
                  <X size={21} />
                </button>
              </div>

              <div className="support-message-details">
                <div>
                  <strong>Customer</strong>
                  <p>{selectedMessage.name}</p>
                </div>
                <div>
                  <strong>Email Address</strong>
                  <p><Mail size={15} /> {selectedMessage.email}</p>
                </div>
                <div>
                  <strong>Order Number</strong>
                  <p>{selectedMessage.orderNumber || "Not provided"}</p>
                </div>
                <div>
                  <strong>Topic</strong>
                  <p>{selectedMessage.topic}</p>
                </div>
                <div>
                  <strong>Submitted Date</strong>
                  <p><CalendarDays size={15} /> {formatDate(selectedMessage.date)}</p>
                </div>
                <div className="support-message-full-text">
                  <strong>Customer Message</strong>
                  <p>{selectedMessage.message}</p>
                </div>
              </div>

              <div className="support-message-status-control">
                <label>Update Request Status</label>
                <select
                  value={selectedMessage.status}
                  onChange={(e) =>
                    updateStatus(selectedMessage.id, e.target.value)
                  }
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>

              <div className="support-message-modal-footer">
                <button onClick={() => setSelectedMessage(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        <footer className="support-messages-footer">
          © 2026 Crustly Admin Panel
        </footer>
      </main>
    </div>
  );
}

export default SupportMessages;
