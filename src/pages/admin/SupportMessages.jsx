
import { useEffect, useState } from "react";

import {
  Headphones,
  Search,
  Eye,
  X,
  Mail,
  CalendarDays,
  MessageSquare,
  RefreshCw,
  Send,
} from "lucide-react";

import "./SupportMessages.css";

const API_URL = "http://localhost:5000/api/support";

function SupportMessages() {
  const [messages, setMessages] = useState([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [subjectFilter, setSubjectFilter] = useState("All");

  const [selectedMessage, setSelectedMessage] = useState(null);
  const [reply, setReply] = useState("");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // API REQUEST HELPER
  const apiRequest = async (url, options = {}) => {
    const token = localStorage.getItem("crustlyAdminToken");

    if (!token) {
      throw new Error("Admin session expired. Please log in again.");
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.message || "Something went wrong. Please try again."
      );
    }

    return data;
  };

  // FETCH SUPPORT MESSAGES
  const fetchMessages = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");
      setSuccess("");

      const data = await apiRequest(API_URL);

      setMessages(
        Array.isArray(data.messages) ? data.messages : []
      );

      // Refresh selected message if it is currently open
      if (selectedMessage) {
        const updatedSelected = data.messages?.find(
          (message) => message.id === selectedMessage.id
        );

        setSelectedMessage(updatedSelected || null);

        if (updatedSelected) {
          setReply(updatedSelected.admin_reply || "");
        }
      }
    } catch (err) {
      console.error("Fetch support messages error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  // OPEN MESSAGE DETAILS
  const viewMessage = (message) => {
    setSelectedMessage(message);
    setReply(message.admin_reply || "");
    setError("");
    setSuccess("");
  };

  // UPDATE MESSAGE STATUS OR SEND ADMIN REPLY
  const updateMessage = async (updates) => {
    if (!selectedMessage || saving) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const data = await apiRequest(
        `${API_URL}/${selectedMessage.id}`,
        {
          method: "PUT",
          body: JSON.stringify(updates),
        }
      );

      const updatedMessage = data.supportMessage;

      setMessages((previousMessages) =>
        previousMessages.map((message) =>
          message.id === updatedMessage.id
            ? updatedMessage
            : message
        )
      );

      setSelectedMessage(updatedMessage);
      setReply(updatedMessage.admin_reply || "");

      setSuccess(
        updates.admin_reply !== undefined
          ? "Your reply has been saved successfully."
          : "Message status updated successfully."
      );
    } catch (err) {
      console.error("Update support message error:", err);
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // UPDATE STATUS
  const handleStatusChange = (status) => {
    updateMessage({ status });
  };

  // SEND ADMIN REPLY
  const handleSendReply = () => {
    if (!reply.trim()) {
      setError("Please enter a reply before sending.");
      return;
    }

    updateMessage({
      admin_reply: reply.trim(),
    });
  };

  // SEARCH AND FILTER
  const filteredMessages = messages.filter((message) => {
    const matchesSearch = [
      message.customer_name,
      message.customer_email,
      message.subject,
      message.message,
      message.id,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" ||
      message.status === statusFilter;

    const matchesSubject =
      subjectFilter === "All" ||
      message.subject === subjectFilter;

    return matchesSearch && matchesStatus && matchesSubject;
  });

  // STATISTICS
  const openCount = messages.filter(
    (message) => message.status === "open"
  ).length;

  const progressCount = messages.filter(
    (message) => message.status === "in_progress"
  ).length;

  const resolvedCount = messages.filter(
    (message) => message.status === "resolved"
  ).length;

  // FORMAT STATUS LABEL
  const formatStatus = (status) => {
    const labels = {
      open: "Open",
      in_progress: "In Progress",
      resolved: "Resolved",
    };

    return labels[status] || status || "Open";
  };

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleString();
  };

  // UNIQUE SUBJECTS FOR FILTER
  const subjects = [
    ...new Set(
      messages
        .map((message) => message.subject)
        .filter(Boolean)
    ),
  ];

  return (
    <main className="support-messages-main">

      {/* PAGE HEADER */}
      <header className="support-messages-header">
        <div>
          <p>Admin / Support Messages</p>
          <h1>Customer Messages</h1>
        </div>

        <div className="support-messages-header-actions">
          <button
            type="button"
            className="support-refresh-btn"
            onClick={() => fetchMessages(true)}
            disabled={refreshing}
          >
            <RefreshCw
              size={17}
              className={refreshing ? "spinning" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>

          <div className="support-messages-header-icon">
            <Headphones size={22} />
          </div>
        </div>
      </header>

      {/* WELCOME SECTION */}
      <section className="support-messages-welcome">
        <div>
          <span>CUSTOMER SERVICE</span>
          <h2>Manage Customer Requests</h2>
          <p>
            Review customer questions, handle reported problems,
            and keep track of support requests.
          </p>
        </div>

        <MessageSquare size={48} />
      </section>

      {/* ERROR AND SUCCESS MESSAGES */}
      {error && (
        <div className="support-api-error">
          {error}
        </div>
      )}

      {success && (
        <div className="support-api-success">
          {success}
        </div>
      )}

      {/* MESSAGE STATISTICS */}
      <section className="support-messages-stats">
        <div className="support-message-stat">
          <span>Total Messages</span>
          <strong>{messages.length}</strong>
        </div>

        <div className="support-message-stat pending">
          <span>Open</span>
          <strong>{openCount}</strong>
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

      {/* SUPPORT REQUESTS */}
      <section className="support-messages-table-card">

        <div className="support-messages-table-heading">
          <div>
            <h2>All Support Requests</h2>
            <p>View and manage customer messages.</p>
          </div>

          <span>{filteredMessages.length} messages</span>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="support-messages-filters">

          <div className="support-messages-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search name, email, message..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
          </select>

          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
          >
            <option value="All">All Subjects</option>

            {subjects.map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>

        </div>

        {/* LOADING */}
        {loading ? (
          <div className="support-messages-empty">
            <RefreshCw size={30} className="spinning" />
            <h3>Loading messages...</h3>
            <p>Please wait while we retrieve customer messages.</p>
          </div>
        ) : filteredMessages.length === 0 ? (

          /* EMPTY STATE */
          <div className="support-messages-empty">
            <MessageSquare size={42} />
            <h3>No messages found</h3>
            <p>
              {messages.length === 0
                ? "Customer support messages will appear here when submitted."
                : "Try changing your search or filters."}
            </p>
          </div>

        ) : (

          /* MESSAGES TABLE */
          <div className="support-messages-table-wrapper">
            <table className="support-messages-table">

              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Subject</th>
                  <th>Message ID</th>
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
                          {(message.customer_name || "?")
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div>
                          <strong>{message.customer_name}</strong>
                          <span>{message.customer_email}</span>
                        </div>

                      </div>
                    </td>

                    <td>{message.subject}</td>

                    <td>#{message.id}</td>

                    <td>{formatDate(message.created_at)}</td>

                    <td>
                      <span
                        className={`support-message-status ${
                          message.status || "open"
                        }`}
                      >
                        {formatStatus(message.status)}
                      </span>
                    </td>

                    <td>
                      <div className="support-message-actions">
                        <button
                          type="button"
                          title="View message"
                          aria-label="View message"
                          onClick={() => viewMessage(message)}
                        >
                          <Eye size={17} />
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

      {/* MESSAGE DETAILS MODAL */}
      {selectedMessage && (
        <div
          className="support-message-modal-overlay"
          onClick={() => setSelectedMessage(null)}
        >
          <div
            className="support-message-modal"
            onClick={(e) => e.stopPropagation()}
          >

            {/* MODAL HEADER */}
            <div className="support-message-modal-header">
              <div>
                <span>SUPPORT REQUEST #{selectedMessage.id}</span>
                <h2>Message Details</h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedMessage(null)}
                aria-label="Close modal"
              >
                <X size={21} />
              </button>
            </div>

            {/* MESSAGE DETAILS */}
            <div className="support-message-details">

              <div>
                <strong>Customer</strong>
                <p>{selectedMessage.customer_name}</p>
              </div>

              <div>
                <strong>Email Address</strong>
                <p>
                  <Mail size={15} />
                  {selectedMessage.customer_email}
                </p>
              </div>

              <div>
                <strong>Subject</strong>
                <p>{selectedMessage.subject}</p>
              </div>

              <div>
                <strong>Submitted Date</strong>
                <p>
                  <CalendarDays size={15} />
                  {formatDate(selectedMessage.created_at)}
                </p>
              </div>

              <div className="support-message-full-text">
                <strong>Customer Message</strong>
                <p>{selectedMessage.message}</p>
              </div>

              {/* EXISTING ADMIN REPLY */}
              {selectedMessage.admin_reply && (
                <div className="support-existing-reply">
                  <strong>Previous Admin Reply</strong>
                  <p>{selectedMessage.admin_reply}</p>
                </div>
              )}

            </div>

            {/* STATUS CONTROL */}
            <div className="support-message-status-control">
              <label htmlFor="support-status">
                Update Request Status
              </label>

              <select
                id="support-status"
                value={selectedMessage.status || "open"}
                onChange={(e) =>
                  handleStatusChange(e.target.value)
                }
                disabled={saving}
              >
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>

            {/* ADMIN REPLY */}
            <div className="support-admin-reply">
              <label htmlFor="support-reply">
                Reply to Customer
              </label>

              <textarea
                id="support-reply"
                rows="5"
                placeholder="Write your reply to the customer..."
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                disabled={saving}
              />

              <button
                type="button"
                onClick={handleSendReply}
                disabled={saving || !reply.trim()}
                className="support-send-reply-btn"
              >
                <Send size={16} />
                {saving ? "Saving..." : "Save Reply"}
              </button>
            </div>

            {/* MODAL FEEDBACK */}
            {error && (
              <div className="support-api-error">
                {error}
              </div>
            )}

            {success && (
              <div className="support-api-success">
                {success}
              </div>
            )}

            {/* MODAL FOOTER */}
            <div className="support-message-modal-footer">
              <button
                type="button"
                onClick={() => setSelectedMessage(null)}
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="support-messages-footer">
        © 2026 Crustly Admin Panel
      </footer>

    </main>
  );
}

export default SupportMessages;
