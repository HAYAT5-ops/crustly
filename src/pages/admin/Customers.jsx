
import { useEffect, useState } from "react";
import {
  Search,
  Eye,
  X,
  Mail,
  Phone,
  MapPin,
  ShoppingBag,
  CalendarDays,
  RefreshCw,
} from "lucide-react";

import "./Customers.css";

const API_URL = "http://localhost:5000/api/admin/customers";

function formatETB(value) {
  return `${Number(value || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} ETB`;
}

function formatDate(value) {
  if (!value) return "N/A";

  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getToken() {
  return localStorage.getItem("crustlyAdminToken");
}

async function apiRequest(url) {
  const token = getToken();

  if (!token) {
    throw new Error("Admin session not found. Please log in again.");
  }

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
}

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [customerStatistics, setCustomerStatistics] = useState(null);

  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  // FETCH ALL CUSTOMERS
  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest(API_URL);

      setCustomers(data.customers || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // SEARCH CUSTOMERS
  const filteredCustomers = customers.filter((customer) => {
    const searchValue = search.toLowerCase();

    return (
      customer.full_name?.toLowerCase().includes(searchValue) ||
      customer.email?.toLowerCase().includes(searchValue) ||
      customer.phone?.toLowerCase().includes(searchValue)
    );
  });

  // CUSTOMER STATISTICS
  const totalCustomers = customers.length;

  const totalOrders = customers.reduce(
    (total, customer) =>
      total + Number(customer.total_orders || 0),
    0
  );

  const totalSpent = customers.reduce(
    (total, customer) =>
      total + Number(customer.total_spent || 0),
    0
  );

  // FETCH CUSTOMER DETAILS, ORDERS AND STATISTICS
  const viewCustomer = async (customer) => {
    setSelectedCustomer(customer);
    setCustomerOrders([]);
    setCustomerStatistics(null);
    setDetailsError("");
    setDetailsLoading(true);

    try {
      const [detailsData, ordersData, statisticsData] =
        await Promise.all([
          apiRequest(`${API_URL}/${customer.id}`),
          apiRequest(`${API_URL}/${customer.id}/orders`),
          apiRequest(`${API_URL}/${customer.id}/statistics`),
        ]);

      setSelectedCustomer(detailsData.customer);
      setCustomerOrders(ordersData.orders || []);
      setCustomerStatistics(statisticsData.statistics);
    } catch (err) {
      setDetailsError(err.message);
    } finally {
      setDetailsLoading(false);
    }
  };

  // CLOSE CUSTOMER MODAL
  const closeModal = () => {
    setSelectedCustomer(null);
    setCustomerOrders([]);
    setCustomerStatistics(null);
    setDetailsError("");
  };

  return (
    <>
      <main className="admin-main customers-main">

        {/* PAGE HEADER */}
        <header className="customers-header">
          <div>
            <h1>Customers</h1>
            <p>View and manage your Crustly customers.</p>
          </div>

          <button
            type="button"
            className="customers-refresh-btn"
            onClick={fetchCustomers}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </header>

        {/* CUSTOMER STATISTICS */}
        <section className="customers-stats">
          <div className="customer-stat-card">
            <span>Total Customers</span>
            <h2>{totalCustomers}</h2>
          </div>

          <div className="customer-stat-card">
            <span>Total Orders</span>
            <h2>{totalOrders}</h2>
          </div>

          <div className="customer-stat-card">
            <span>Total Customer Spending</span>
            <h2>{formatETB(totalSpent)}</h2>
          </div>
        </section>

        {/* CUSTOMERS TABLE */}
        <section className="customers-panel">

          <div className="customers-toolbar">
            <div>
              <h2>All Customers</h2>
              <p>
                Customer information and activity from your database.
              </p>
            </div>

            <div className="customers-search">
              <Search size={19} />

              <input
                type="text"
                placeholder="Search name, email or phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* LOADING */}
          {loading && (
            <div className="customers-message">
              Loading customers...
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="customers-error">
              <p>{error}</p>

              <button type="button" onClick={fetchCustomers}>
                Try Again
              </button>
            </div>
          )}

          {/* TABLE */}
          {!loading && !error && (
            <div className="customers-table-wrap">
              <table className="customers-table">
                <thead>
                  <tr>
                    <th>CUSTOMER</th>
                    <th>PHONE</th>
                    <th>ORDERS</th>
                    <th>TOTAL SPENT</th>
                    <th>JOINED</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCustomers.length > 0 ? (
                    filteredCustomers.map((customer) => (
                      <tr key={customer.id}>
                        <td>
                          <div className="customer-name-cell">
                            <div className="customer-avatar">
                              {customer.full_name
                                ?.charAt(0)
                                .toUpperCase()}
                            </div>

                            <div>
                              <strong>{customer.full_name}</strong>
                              <small>{customer.email}</small>
                            </div>
                          </div>
                        </td>

                        <td>{customer.phone || "N/A"}</td>

                        <td>{customer.total_orders || 0}</td>

                        <td className="customer-spent">
                          {formatETB(customer.total_spent)}
                        </td>

                        <td>{formatDate(customer.created_at)}</td>

                        <td>
                          <div className="customer-actions">
                            <button
                              type="button"
                              className="view-customer-btn"
                              title="View customer details"
                              aria-label={`View ${customer.full_name}`}
                              onClick={() => viewCustomer(customer)}
                            >
                              <Eye size={17} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="no-customers">
                        {search
                          ? "No customers match your search."
                          : "No customers registered yet."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* CUSTOMER DETAILS MODAL */}
      {selectedCustomer && (
        <div
          className="customer-modal-overlay"
          onClick={closeModal}
        >
          <div
            className="customer-modal"
            onClick={(e) => e.stopPropagation()}
          >

            {/* MODAL HEADER */}
            <div className="customer-modal-header">
              <div>
                <h2>Customer Details</h2>
                <p>Customer profile, orders and activity.</p>
              </div>

              <button
                type="button"
                className="close-customer-modal"
                onClick={closeModal}
                aria-label="Close modal"
              >
                <X size={21} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="customers-message">
                Loading customer information...
              </div>
            ) : detailsError ? (
              <div className="customers-error">
                {detailsError}
              </div>
            ) : (
              <>
                {/* CUSTOMER PROFILE */}
                <div className="customer-profile">
                  <div className="customer-large-avatar">
                    {selectedCustomer.full_name
                      ?.charAt(0)
                      .toUpperCase()}
                  </div>

                  <h3>{selectedCustomer.full_name}</h3>
                  <p>Crustly Customer</p>
                </div>

                {/* CONTACT INFORMATION */}
                <div className="customer-detail-item">
                  <Mail size={19} />

                  <div>
                    <small>Email Address</small>
                    <strong>{selectedCustomer.email}</strong>
                  </div>
                </div>

                <div className="customer-detail-item">
                  <Phone size={19} />

                  <div>
                    <small>Phone Number</small>
                    <strong>{selectedCustomer.phone || "N/A"}</strong>
                  </div>
                </div>

                <div className="customer-detail-item">
                  <CalendarDays size={19} />

                  <div>
                    <small>Registration Date</small>
                    <strong>
                      {formatDate(selectedCustomer.created_at)}
                    </strong>
                  </div>
                </div>

                {/* SAVED ADDRESSES */}
                <div className="customer-address-section">
                  <h3>
                    <MapPin size={18} />
                    Saved Addresses
                  </h3>

                  {selectedCustomer.addresses?.length > 0 ? (
                    selectedCustomer.addresses.map((address) => (
                      <div
                        className="customer-detail-item"
                        key={address.id}
                      >
                        <MapPin size={19} />

                        <div>
                          <small>
                            {address.label || "Address"}
                            {address.is_default ? " (Default)" : ""}
                          </small>

                          <strong>
                            {address.street_address},{" "}
                            {address.city}
                          </strong>

                          {address.additional_info && (
                            <small>{address.additional_info}</small>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p>No saved addresses.</p>
                  )}
                </div>

                {/* CUSTOMER STATISTICS */}
                <div className="customer-detail-summary">
                  <div>
                    <small>Total Orders</small>
                    <strong>
                      {customerStatistics?.total_orders ?? 0}
                    </strong>
                  </div>

                  <div>
                    <small>Completed Orders</small>
                    <strong>
                      {customerStatistics?.completed_orders ?? 0}
                    </strong>
                  </div>

                  <div>
                    <small>Total Spent</small>
                    <strong>
                      {formatETB(customerStatistics?.total_spent)}
                    </strong>
                  </div>

                  <div>
                    <small>Average Order</small>
                    <strong>
                      {formatETB(
                        customerStatistics?.average_order_value
                      )}
                    </strong>
                  </div>
                </div>

                {/* ORDER HISTORY */}
                <div className="customer-order-history">
                  <h3>
                    <ShoppingBag size={19} />
                    Order History
                  </h3>

                  {customerOrders.length > 0 ? (
                    <div className="customer-orders-list">
                      {customerOrders.map((order) => (
                        <div
                          className="customer-order-card"
                          key={order.id}
                        >
                          <div className="customer-order-top">
                            <strong>{order.order_number}</strong>

                            <span className={`order-status ${order.order_status}`}>
                              {order.order_status}
                            </span>
                          </div>

                          <div className="customer-order-info">
                            <span>
                              {formatDate(order.created_at)}
                            </span>

                            <span>
                              {order.payment_method?.replaceAll("_", " ")}
                            </span>

                            <strong>
                              {formatETB(order.total_amount)}
                            </strong>
                          </div>

                          <small>
                            Payment: {order.payment_status}
                          </small>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p>No orders found for this customer.</p>
                  )}
                </div>

                {/* LAST ORDER DATE */}
                <div className="customer-last-order">
                  <small>Last Order Date</small>
                  <strong>
                    {formatDate(customerStatistics?.last_order_date)}
                  </strong>
                </div>

                <button
                  type="button"
                  className="customer-modal-close-btn"
                  onClick={closeModal}
                >
                  Close
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default Customers;
