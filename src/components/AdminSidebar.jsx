
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Pizza,
  Users,
  Settings,
  LogOut,
  Headphones,
} from "lucide-react";
import "./AdminSidebar.css";

function AdminSidebar() {
  const location = useLocation();

  const links = [
    { path: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { path: "/admin/orders", label: "Orders", icon: ShoppingBag },
    { path: "/admin/inventory", label: "Inventory", icon: Package },
    { path: "/admin/products", label: "Products", icon: Pizza },
    { path: "/admin/customers", label: "Customers", icon: Users },
    { path: "/admin/settings", label: "Settings", icon: Settings },
    { path: "/admin/support", label: "Support Messages", icon: Headphones },
  ];

  return (
    <aside className="admin-sidebar">
      <Link to="/" className="admin-brand">
        🍕 Crustly<span>.</span>
      </Link>

      <p className="sidebar-label">MAIN MENU</p>

      <nav>
        {links.map((item) => {
          const Icon = item.icon;
          const active = location.pathname === item.path;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`admin-nav-link ${active ? "active" : ""}`}
              title={item.label}
            >
              <Icon size={19} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <Link to="/admin/login" className="admin-logout">
        <LogOut size={19} />
        <span>Sign Out</span>
      </Link>
    </aside>
  );
}

export default AdminSidebar;
