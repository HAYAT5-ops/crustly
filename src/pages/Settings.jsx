
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingBag,
  Pizza,
  MapPin,
  User,
  Settings as SettingsIcon,
  LogOut,
  LockKeyhole,
  Bell,
  ShieldCheck,
  Eye,
  EyeOff,
  Save,
  CheckCircle,
} from "lucide-react";
import "./Settings.css";

const defaultSettings = {
  orderUpdates: true,
  promotions: false,
  emailNotifications: true,
  smsNotifications: true,
};

function Settings() {
  const [preferences, setPreferences] = useState(() => {
    try {
      return {
        ...defaultSettings,
        ...JSON.parse(localStorage.getItem("crustlySettings") || "{}"),
      };
    } catch {
      return defaultSettings;
    }
  });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState(false);
  const [message, setMessage] = useState("");

  const togglePreference = (name) => {
    setPreferences((previous) => ({
      ...previous,
      [name]: !previous[name],
    }));
  };

  const savePreferences = () => {
    try {
      localStorage.setItem("crustlySettings", JSON.stringify(preferences));
      setMessage("Your notification preferences have been saved!");
    } catch {
      setMessage("Unable to save your preferences.");
    }
  };

  const handlePasswordChange = (e) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
    setMessage("");
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();

    if (!passwords.currentPassword || !passwords.newPassword) {
      setMessage("Please complete all password fields.");
      return;
    }

    if (passwords.newPassword.length < 8) {
      setMessage("Your new password must contain at least 8 characters.");
      return;
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      setMessage("Your new passwords do not match.");
      return;
    }

    setMessage(
      "Password form validated. Real password changes require backend authentication."
    );

    setPasswords({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  };

  const preferencesList = [
    {
      name: "orderUpdates",
      title: "Order updates",
      description: "Get updates when your pizza order changes status.",
    },
    {
      name: "promotions",
      title: "Special offers and promotions",
      description: "Receive news about discounts and special deals.",
    },
    {
      name: "emailNotifications",
      title: "Email notifications",
      description: "Receive notifications through your email.",
    },
    {
      name: "smsNotifications",
      title: "SMS notifications",
      description: "Receive important updates through SMS.",
    },
  ];

  return (
    <div className="settings-layout">
      <aside className="settings-sidebar">
        <Link to="/" className="settings-brand">
          Crustly<span>.</span>
        </Link>

        <p className="settings-sidebar-label">CUSTOMER MENU</p>

        <nav className="settings-nav">
          <Link to="/dashboard">
            <LayoutDashboard size={19} /> Dashboard
          </Link>
          <Link to="/pizza-builder">
            <Pizza size={19} /> Order Pizza
          </Link>
          <Link to="/orders">
            <ShoppingBag size={19} /> My Orders
          </Link>
          <Link to="/tracking">
            <MapPin size={19} /> Track Order
          </Link>
          <Link to="/profile">
            <User size={19} /> My Profile
          </Link>
          <Link to="/settings" className="active">
            <SettingsIcon size={19} /> Settings
          </Link>
        </nav>

        <div className="settings-sidebar-bottom">
          <Link to="/login">
            <LogOut size={19} /> Sign Out
          </Link>
        </div>
      </aside>

      <main className="settings-main">
        <header className="settings-topbar">
          <div>
            <p>ACCOUNT</p>
            <h2>Settings</h2>
          </div>
          <Link to="/" className="settings-home-link">Back to Home</Link>
        </header>

        <div className="settings-content">
          <div className="settings-heading">
            <span>YOUR PREFERENCES</span>
            <h1>Account Settings</h1>
            <p>Manage your security and how Crustly communicates with you.</p>
          </div>

          {message && (
            <div className="settings-message" role="status">
              <CheckCircle size={18} />
              {message}
            </div>
          )}

          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-heading-icon">
                <LockKeyhole size={21} />
              </div>
              <div>
                <h2>Change Password</h2>
                <p>Keep your account safe with a strong password.</p>
              </div>
            </div>

            <form onSubmit={handlePasswordSubmit}>
              {[
                { name: "currentPassword", label: "Current Password" },
                { name: "newPassword", label: "New Password" },
                { name: "confirmPassword", label: "Confirm New Password" },
              ].map((field) => (
                <label className="settings-field" key={field.name}>
                  {field.label}
                  <div className="settings-input-wrap">
                    <input
                      type={showPasswords ? "text" : "password"}
                      name={field.name}
                      value={passwords[field.name]}
                      onChange={handlePasswordChange}
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowPasswords(!showPasswords)}
                      aria-label={showPasswords ? "Hide passwords" : "Show passwords"}
                    >
                      {showPasswords ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </label>
              ))}

              <button type="submit" className="settings-save-btn">
                <LockKeyhole size={17} /> Update Password
              </button>
              <p className="settings-demo-note">
                Password changes will be connected to secure backend authentication later.
              </p>
            </form>
          </section>

          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-heading-icon">
                <Bell size={21} />
              </div>
              <div>
                <h2>Notification Preferences</h2>
                <p>Choose which updates you want to receive.</p>
              </div>
            </div>

            <div className="settings-preferences">
              {preferencesList.map((item) => (
                <div className="settings-preference" key={item.name}>
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.description}</p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={preferences[item.name]}
                    aria-label={item.title}
                    className={`settings-switch ${preferences[item.name] ? "on" : ""}`}
                    onClick={() => togglePreference(item.name)}
                  >
                    <span />
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              className="settings-save-btn"
              onClick={savePreferences}
            >
              <Save size={17} /> Save Preferences
            </button>
          </section>

          <section className="settings-card security-card">
            <div className="settings-card-heading">
              <div className="settings-heading-icon">
                <ShieldCheck size={21} />
              </div>
              <div>
                <h2>Privacy & Security</h2>
                <p>Information about your account protection.</p>
              </div>
            </div>

            <div className="security-info">
              <ShieldCheck size={22} />
              <div>
                <strong>Your account security</strong>
                <p>
                  Secure authentication, account verification, and data protection
                  will be implemented with the backend.
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default Settings;
