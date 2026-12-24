
import { useEffect, useState } from "react";
import {
  Store,
  Clock,
  Truck,
  Bell,
  Save,
  Mail,
  Phone,
  MapPin,
  Settings,
  RefreshCw,
} from "lucide-react";
import "./AdminSettings.css";

const API_URL = "http://localhost:5000/api/admin/settings";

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

function AdminSettings() {
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const getAuthHeaders = () => {
    const token = localStorage.getItem("crustlyAdminToken");

    if (!token) {
      throw new Error("Admin session not found. Please log in again.");
    }

    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  };

  const formatSettings = (data) => ({
    restaurantName: data.restaurant_name,
    email: data.email,
    phone: data.phone,
    address: data.address,
    openingTime: String(data.opening_time).slice(0, 5),
    closingTime: String(data.closing_time).slice(0, 5),
    deliveryFee: Number(data.delivery_fee),
    minimumOrder: Number(data.minimum_order),
    orderNotifications: data.order_notifications,
    emailNotifications: data.email_notifications,
    lowStockAlerts: data.low_stock_alerts,
    acceptingOrders: data.accepting_orders,
  });

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        headers: getAuthHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load settings.");
      }

      setSettings(formatSettings(data.settings));
    } catch (err) {
      setError(err.message || "Unable to load restaurant settings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setSettings((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setSaved(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSaved(false);

      const response = await fetch(API_URL, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          ...settings,
          deliveryFee: Number(settings.deliveryFee),
          minimumOrder: Number(settings.minimumOrder),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save settings.");
      }

      setSettings(formatSettings(data.settings));
      setSaved(true);
    } catch (err) {
      setError(err.message || "Unable to save settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-settings-main">
        <p>Loading restaurant settings...</p>
      </div>
    );
  }

  return (
    <div className="admin-settings-main">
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

      {error && (
        <div className="admin-settings-error">
          {error}
          <button type="button" onClick={fetchSettings}>
            <RefreshCw size={15} /> Retry
          </button>
        </div>
      )}

      <form onSubmit={handleSave}>
        {/* RESTAURANT INFORMATION */}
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

        {/* BUSINESS HOURS */}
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

        {/* DELIVERY SETTINGS */}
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
                step="0.01"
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
                step="0.01"
                value={settings.minimumOrder}
                onChange={handleChange}
                required
              />
            </div>
          </div>
        </section>

        {/* NOTIFICATIONS */}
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

        {/* SAVE SETTINGS */}
        <div className="admin-settings-save-area">
          {saved && (
            <p className="admin-settings-saved">
              ✓ Settings saved successfully!
            </p>
          )}

          <button
            type="submit"
            className="admin-settings-save"
            disabled={saving}
          >
            <Save size={18} />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>

      <footer className="admin-settings-footer">
        © 2026 Crustly Admin Panel
      </footer>
    </div>
  );
}

export default AdminSettings;
