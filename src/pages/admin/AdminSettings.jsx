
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
  Store,
  Clock,
  Truck,
  Bell,
  Save,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";
import "./AdminSettings.css";

function AdminSettings() {
  const defaultSettings = {
    restaurantName: "Crustly Pizza",
    email: "contact@crustly.com",
    phone: "+251 911 000 000",
    address: "Addis Ababa, Ethiopia",
    openingTime: "09:00",
    closingTime: "22:00",
    deliveryFee: 80,
    minimumOrder: 200,
    orderNotifications: true,
    emailNotifications: true,
    lowStockAlerts: true,
    acceptingOrders: true,
  };

  const [settings, setSettings] = useState(() => {
    return {
      ...defaultSettings,
      ...JSON.parse(localStorage.getItem("crustlyAdminSettings") || "{}"),
    };
  });

  const [saved, setSaved] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setSettings((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setSaved(false);
  };

  const handleSave = (e) => {
    e.preventDefault();

    localStorage.setItem(
      "crustlyAdminSettings",
      JSON.stringify(settings)
    );

    setSaved(true);
  };

  return (
    <div className="admin-settings-layout">
      <aside className="admin-settings-sidebar">
        <Link to="/" className="admin-settings-logo">
          🍕 Crustly<span>.</span>
        </Link>

        <p className="admin-settings-label">ADMIN MENU</p>

        <nav className="admin-settings-nav">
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
          <Link to="/admin/settings" className="active">
            <Settings size={19} /> Settings
          </Link>
        </nav>

        <Link to="/admin/login" className="admin-settings-logout">
          <LogOut size={19} /> Sign Out
        </Link>
      </aside>

      <main className="admin-settings-main">
        <header className="admin-settings-header">
          <div>
            <p>Admin / Settings</p>
            <h1>System Settings</h1>
          </div>
          <div className="admin-settings-header-icon">
            <Settings size={22} />
          </div>
        </header>

        <div className="admin-settings-intro">
          <div>
            <h2>Manage Your Restaurant</h2>
            <p>
              Update your restaurant information, delivery preferences,
              and system notifications.
            </p>
          </div>
          <Store size={42} />
        </div>

        <form onSubmit={handleSave}>
          <section className="admin-settings-card">
            <div className="admin-settings-card-heading">
              <Store size={21} />
              <div>
                <h2>Restaurant Information</h2>
                <p>Manage your restaurant's basic details.</p>
              </div>
            </div>

            <div className="admin-settings-fields">
              <div className="admin-settings-field">
                <label>Restaurant Name</label>
                <input
                  name="restaurantName"
                  value={settings.restaurantName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="admin-settings-field">
                <label>Email Address</label>
                <div className="admin-settings-input-icon">
                  <Mail size={17} />
                  <input
                    type="email"
                    name="email"
                    value={settings.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="admin-settings-field">
                <label>Phone Number</label>
                <div className="admin-settings-input-icon">
                  <Phone size={17} />
                  <input
                    name="phone"
                    value={settings.phone}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="admin-settings-field">
                <label>Restaurant Address</label>
                <div className="admin-settings-input-icon">
                  <MapPin size={17} />
                  <input
                    name="address"
                    value={settings.address}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="admin-settings-card">
            <div className="admin-settings-card-heading">
              <Clock size={21} />
              <div>
                <h2>Business Hours</h2>
                <p>Set your restaurant's operating hours.</p>
              </div>
            </div>

            <div className="admin-settings-fields">
              <div className="admin-settings-field">
                <label>Opening Time</label>
                <input
                  type="time"
                  name="openingTime"
                  value={settings.openingTime}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="admin-settings-field">
                <label>Closing Time</label>
                <input
                  type="time"
                  name="closingTime"
                  value={settings.closingTime}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </section>

          <section className="admin-settings-card">
            <div className="admin-settings-card-heading">
              <Truck size={21} />
              <div>
                <h2>Delivery Settings</h2>
                <p>Configure delivery charges and order limits.</p>
              </div>
            </div>

            <div className="admin-settings-fields">
              <div className="admin-settings-field">
                <label>Delivery Fee (ETB)</label>
                <input
                  type="number"
                  name="deliveryFee"
                  min="0"
                  value={settings.deliveryFee}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="admin-settings-field">
                <label>Minimum Order Amount (ETB)</label>
                <input
                  type="number"
                  name="minimumOrder"
                  min="0"
                  value={settings.minimumOrder}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </section>

          <section className="admin-settings-card">
            <div className="admin-settings-card-heading">
              <Bell size={21} />
              <div>
                <h2>Notifications & Preferences</h2>
                <p>Choose which system alerts you want to receive.</p>
              </div>
            </div>

            <div className="admin-settings-toggles">
              <label className="admin-toggle-row">
                <div>
                  <strong>Order Notifications</strong>
                  <p>Receive alerts when customers place new orders.</p>
                </div>
                <input
                  type="checkbox"
                  name="orderNotifications"
                  checked={settings.orderNotifications}
                  onChange={handleChange}
                />
                <span className="admin-toggle"></span>
              </label>

              <label className="admin-toggle-row">
                <div>
                  <strong>Email Notifications</strong>
                  <p>Receive important updates through email.</p>
                </div>
                <input
                  type="checkbox"
                  name="emailNotifications"
                  checked={settings.emailNotifications}
                  onChange={handleChange}
                />
                <span className="admin-toggle"></span>
              </label>

              <label className="admin-toggle-row">
                <div>
                  <strong>Low Stock Alerts</strong>
                  <p>Get notified when ingredients are running low.</p>
                </div>
                <input
                  type="checkbox"
                  name="lowStockAlerts"
                  checked={settings.lowStockAlerts}
                  onChange={handleChange}
                />
                <span className="admin-toggle"></span>
              </label>

              <label className="admin-toggle-row">
                <div>
                  <strong>Accepting Orders</strong>
                  <p>Allow customers to place new orders.</p>
                </div>
                <input
                  type="checkbox"
                  name="acceptingOrders"
                  checked={settings.acceptingOrders}
                  onChange={handleChange}
                />
                <span className="admin-toggle"></span>
              </label>
            </div>
          </section>

          <div className="admin-settings-save-area">
            {saved && (
              <p className="admin-settings-saved">
                ✓ Settings saved successfully!
              </p>
            )}

            <button type="submit" className="admin-settings-save">
              <Save size={18} /> Save Changes
            </button>
          </div>
        </form>

        <footer className="admin-settings-footer">
          © 2026 Crustly Admin Panel
        </footer>
      </main>
    </div>
  );
}

export default AdminSettings;
