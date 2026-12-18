
import { useState } from "react";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Pizza,
  Users,
  Settings,
  LogOut,
  Search,
  Eye,
  Trash2,
  X,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";
 import "./Customers.css";

const initialCustomers = [
  {
    id: 1,
    name: "Abel Tesfaye",
    email: "abel@example.com",
    phone: "+251 911 234 567",
    address: "Bole, Addis Ababa",
    orders: 12,
    spent: 6450,
    joined: "Dec 02, 2026",
  },
  {
    id: 2,
    name: "Sara Mohammed",
    email: "sara@example.com",
    phone: "+251 922 345 678",
    address: "Kazanchis, Addis Ababa",
    orders: 8,
    spent: 4200,
    joined: "Dec 05, 2026",
  },
  {
    id: 3,
    name: "Daniel Bekele",
    email: "daniel@example.com",
    phone: "+251 933 456 789",
    address: "CMC, Addis Ababa",
    orders: 5,
    spent: 2850,
    joined: "Dec 08, 2026",
  },
  {
    id: 4,
    name: "Hana Girma",
    email: "hana@example.com",
    phone: "+251 944 567 890",
    address: "Piassa, Addis Ababa",
    orders: 15,
    spent: 8900,
    joined: "Dec 10, 2026",
  },
  {
    id: 5,
    name: "Yonas Alemu",
    email: "yonas@example.com",
    phone: "+251 955 678 901",
    address: "Megenagna, Addis Ababa",
    orders: 3,
    spent: 1350,
    joined: "Dec 12, 2026",
  },
];

function Customers() {
  const [customers, setCustomers] = useState(initialCustomers);
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const filteredCustomers = customers.filter((customer) =>
    customer.name.toLowerCase().includes(search.toLowerCase()) ||
    customer.email.toLowerCase().includes(search.toLowerCase()) ||
    customer.phone.includes(search)
  );

  const totalSpent = customers.reduce(
    (total, customer) => total + customer.spent,
    0
  );

  const deleteCustomer = (id) => {
    if (window.confirm("Are you sure you want to remove this customer?")) {
      setCustomers(customers.filter((customer) => customer.id !== id));
      setSelectedCustomer(null);
    }
  };

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <Pizza size={27} />
          <span>Crustly Admin</span>
        </div>

        <p className="sidebar-label">MAIN MENU</p>

        <nav className="admin-nav">
          <a href="/admin/dashboard" className="admin-nav-link"><LayoutDashboard size={19} /> Dashboard</a>
          <a href="/admin/orders" className="admin-nav-link"><ShoppingBag size={19} /> Orders</a>
          <a href="/admin/products" className="admin-nav-link"><Pizza size={19} /> Products</a>
          <a href="/admin/inventory" className="admin-nav-link"><Package size={19} /> Inventory</a>
          <a href="/admin/customers" className="admin-nav-link active"><Users size={19} /> Customers</a>
          <a href="#" className="admin-nav-link"><Settings size={19} /> Settings</a>
        </nav>

        <a href="/admin/login" className="admin-logout"><LogOut size={19} /> Sign Out</a>
      </aside>

      <main className="admin-main customers-main">
        <header className="customers-header">
          <div>
            <h1>Customers</h1>
            <p>View and manage your Crustly customers.</p>
          </div>
        </header>

        <section className="customers-stats">
          <div className="customer-stat-card">
            <span>Total Customers</span>
            <h2>{customers.length}</h2>
          </div>

          <div className="customer-stat-card">
            <span>Total Orders</span>
            <h2>{customers.reduce((total, customer) => total + customer.orders, 0)}</h2>
          </div>

          <div className="customer-stat-card">
            <span>Total Customer Spending</span>
            <h2>{totalSpent.toLocaleString()} ETB</h2>
          </div>
        </section>

        <section className="customers-panel">
          <div className="customers-toolbar">
            <div>
              <h2>All Customers</h2>
              <p>Customer information and activity.</p>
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
                            {customer.name.charAt(0)}
                          </div>
                          <div>
                            <strong>{customer.name}</strong>
                            <small>{customer.email}</small>
                          </div>
                        </div>
                      </td>

                      <td>{customer.phone}</td>
                      <td>{customer.orders}</td>
                      <td className="customer-spent">
                        {customer.spent.toLocaleString()} ETB
                      </td>
                      <td>{customer.joined}</td>

                      <td>
                        <div className="customer-actions">
                          <button
                            className="view-customer-btn"
                            title="View details"
                            onClick={() => setSelectedCustomer(customer)}
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            className="remove-customer-btn"
                            title="Remove customer"
                            onClick={() => deleteCustomer(customer.id)}
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="no-customers">
                      No customers found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {selectedCustomer && (
        <div
          className="customer-modal-overlay"
          onClick={() => setSelectedCustomer(null)}
        >
          <div
            className="customer-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="customer-modal-header">
              <div>
                <h2>Customer Details</h2>
                <p>Full customer information.</p>
              </div>

              <button
                className="close-customer-modal"
                onClick={() => setSelectedCustomer(null)}
              >
                <X size={21} />
              </button>
            </div>

            <div className="customer-profile">
              <div className="customer-large-avatar">
                {selectedCustomer.name.charAt(0)}
              </div>
              <h3>{selectedCustomer.name}</h3>
              <p>Crustly Customer</p>
            </div>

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
                <strong>{selectedCustomer.phone}</strong>
              </div>
            </div>

            <div className="customer-detail-item">
              <MapPin size={19} />
              <div>
                <small>Delivery Address</small>
                <strong>{selectedCustomer.address}</strong>
              </div>
            </div>

            <div className="customer-detail-summary">
              <div>
                <small>Total Orders</small>
                <strong>{selectedCustomer.orders}</strong>
              </div>
              <div>
                <small>Total Spent</small>
                <strong>{selectedCustomer.spent.toLocaleString()} ETB</strong>
              </div>
            </div>

            <button
              className="customer-modal-close-btn"
              onClick={() => setSelectedCustomer(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Customers;
