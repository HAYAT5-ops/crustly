
import { Link } from "react-router-dom";
import {
  ShoppingBag,
  Users,
  TrendingUp,
  DollarSign,
  Clock,
  ArrowUpRight
} from "lucide-react";
import AdminSidebar from "../../components/AdminSidebar";
import "./AdminDashboard.css";

function AdminDashboard() {
  const stats = [
    { title: "Total Revenue", value: "ETB 45,850", icon: DollarSign, change: "+12.5%" },
    { title: "Total Orders", value: "248", icon: ShoppingBag, change: "+8.2%" },
    { title: "Total Customers", value: "186", icon: Users, change: "+5.4%" },
    { title: "Pending Orders", value: "12", icon: Clock, change: "Needs attention" }
  ];

  const orders = [
    { id: "#CR-001", customer: "Abebe Kebede", item: "Pepperoni Pizza", amount: "ETB 650", status: "Preparing" },
    { id: "#CR-002", customer: "Sara Ahmed", item: "Chicken Pizza", amount: "ETB 720", status: "Delivered" },
    { id: "#CR-003", customer: "Dawit Alemu", item: "Custom Pizza", amount: "ETB 850", status: "Pending" },
    { id: "#CR-004", customer: "Mimi Tesfaye", item: "Margherita Pizza", amount: "ETB 450", status: "Preparing" }
  ];

  return (
    <div className="admin-dashboard">
      <AdminSidebar />

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <h1>Dashboard Overview</h1>
            <p>Welcome back, Administrator!</p>
          </div>

          <div className="admin-profile">
            <div className="admin-avatar">A</div>
            <div>
              <strong>Admin</strong>
              <span>Administrator</span>
            </div>
          </div>
        </header>

        <section className="admin-stats">
          {stats.map((stat, index) => {
            const Icon = stat.icon;

            return (
              <div className="admin-stat-card" key={index}>
                <div className="stat-top">
                  <div className="stat-icon">
                    <Icon size={21} />
                  </div>
                  <span>
                    <TrendingUp size={14} /> {stat.change}
                  </span>
                </div>
                <p>{stat.title}</p>
                <h2>{stat.value}</h2>
              </div>
            );
          })}
        </section>

        <section className="admin-orders-section">
          <div className="section-heading">
            <div>
              <h2>Recent Orders</h2>
              <p>Overview of your latest customer orders.</p>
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
                  <th>Item</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.id}</td>
                    <td>{order.customer}</td>
                    <td>{order.item}</td>
                    <td>{order.amount}</td>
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
        </section>
      </main>
    </div>
  );
}

export default AdminDashboard;
