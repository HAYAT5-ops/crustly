
import { useState } from "react";
import { Search } from "lucide-react";
import AdminSidebar from "../../components/AdminSidebar";
import "./Orders.css";

function Orders() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [orders, setOrders] = useState([
    { id: "CR-001", customer: "Abebe Kebede", item: "Pepperoni Pizza", amount: 650, status: "Preparing" },
    { id: "CR-002", customer: "Sara Ahmed", item: "Chicken Pizza", amount: 720, status: "Delivered" },
    { id: "CR-003", customer: "Dawit Alemu", item: "Custom Pizza", amount: 850, status: "Pending" },
    { id: "CR-004", customer: "Mimi Tesfaye", item: "Margherita Pizza", amount: 450, status: "Preparing" },
    { id: "CR-005", customer: "Yonas Bekele", item: "BBQ Pizza", amount: 780, status: "Out for Delivery" },
  ]);

  const updateStatus = (id, newStatus) => {
    setOrders((current) =>
      current.map((order) =>
        order.id === id ? { ...order, status: newStatus } : order
      )
    );
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.id.toLowerCase().includes(search.toLowerCase()) ||
      order.customer.toLowerCase().includes(search.toLowerCase());

    const matchesFilter = filter === "All" || order.status === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="orders-page">
      <AdminSidebar />

      <main className="orders-main">
        <header className="orders-header">
          <div>
            <h1>Order Management</h1>
            <p>Manage and monitor all customer orders.</p>
          </div>
          <div className="orders-count">{orders.length} Total Orders</div>
        </header>

        <section className="orders-content">
          <div className="orders-toolbar">
            <div className="orders-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search order ID or customer..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="All">All Orders</option>
              <option value="Pending">Pending</option>
              <option value="Preparing">Preparing</option>
              <option value="Out for Delivery">Out for Delivery</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          <div className="orders-table-wrapper">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>ORDER ID</th>
                  <th>CUSTOMER</th>
                  <th>ITEM</th>
                  <th>AMOUNT</th>
                  <th>STATUS</th>
                  <th>UPDATE STATUS</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td>#{order.id}</td>
                    <td>{order.customer}</td>
                    <td>{order.item}</td>
                    <td>{order.amount.toLocaleString()} ETB</td>
                    <td>
                      <span className={`order-status ${order.status.toLowerCase().replaceAll(" ", "-")}`}>
                        {order.status}
                      </span>
                    </td>
                    <td>
                      <select
                        className="status-select"
                        value={order.status}
                        onChange={(e) => updateStatus(order.id, e.target.value)}
                      >
                        <option>Pending</option>
                        <option>Preparing</option>
                        <option>Out for Delivery</option>
                        <option>Delivered</option>
                        <option>Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}

                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan="6" className="no-orders">
                      No orders found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Orders;
