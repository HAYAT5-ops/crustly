
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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
  AlertCircle,
} from "lucide-react";
import api from "../services/api";
import "./Settings.css";

const defaultSettings = {
  orderUpdates: true,
  promotions: false,
  emailNotifications: true,
  smsNotifications: true,
};

function Settings() {
  const navigate = useNavigate();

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
  const [messageType, setMessageType] = useState("success");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordChanged, setPasswordChanged] = useState(false);

  const togglePreference = (name) => {
    setPreferences((previous) => ({
      ...previous,
      [name]: !previous[name],
    }));
  };

  const savePreferences = () => {
    try {
      localStorage.setItem("crustlySettings", JSON.stringify(preferences));
      setMessageType("success");
      setMessage("Your notification preferences have been saved!");
    } catch {
      setMessageType("error");
      setMessage("Unable to save your preferences.");
    }
  };

  const handlePasswordChange = (e) => {
    setPasswords((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));

    setMessage("");
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (passwordLoading || passwordChanged) return;

    if (
      !passwords.currentPassword ||
      !passwords.newPassword ||
      !passwords.confirmPassword
    ) {
      setMessageType("error");
      setMessage("Please complete all password fields.");
      return;
    }

    if (passwords.newPassword.length < 8) {
      setMessageType("error");
      setMessage("Your new password must contain at least 8 characters.");
      return;
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      setMessageType("error");
      setMessage("Your new passwords do not match.");
      return;
    }

    if (passwords.currentPassword === passwords.newPassword) {
      setMessageType("error");
      setMessage(
        "Your new password must be different from your current password."
      );
      return;
    }

    try {
      setPasswordLoading(true);
      setMessage("");

      const response = await api.put("/auth/change-password", {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
        confirmPassword: passwords.confirmPassword,
      });

      // Password changed successfully.
      setPasswordChanged(true);
      setMessageType("success");
      setMessage(
        "Password changed successfully! All existing sessions have been invalidated. Redirecting you to login..."
      );

      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setShowPasswords(false);

      // Clear customer authentication data.
      localStorage.removeItem("crustlyCustomerToken");
      localStorage.removeItem("crustlyCustomerUser");
      sessionStorage.removeItem("crustlyCustomerToken");
      sessionStorage.removeItem("crustlyCustomerUser");

      // Allow the success message to be displayed before redirecting.
      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 2500);

    } catch (error) {
      setMessageType("error");

      setMessage(
        error.response?.data?.message ||
        "Unable to change your password. Please try again."
      );
    } finally {
      setPasswordLoading(false);
    }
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

        <p className="settings-sidebar-label">MENU</p>

        <nav className="settings-nav">
          <Link to="/dashboard">
            <LayoutDashboard size={19} />
            Overview
          </Link>

          <Link to="/pizza-builder">
            <Pizza size={19} />
            Order Pizza
          </Link>

          <Link to="/orders">
            <ShoppingBag size={19} />
            My Orders
          </Link>

          <Link to="/tracking">
            <MapPin size={19} />
            Track Order
          </Link>
        </nav>

        <div className="settings-sidebar-bottom">
          <Link to="/profile">
            <User size={19} />
            My Profile
          </Link>

          <Link to="/settings" className="active">
            <SettingsIcon size={19} />
            Settings
          </Link>

          <Link to="/login">
            <LogOut size={19} />
            Sign Out
          </Link>
        </div>
      </aside>

      <main className="settings-main">
        <header className="settings-topbar">
          <div>
            <p>ACCOUNT</p>
            <h2>Settings</h2>
          </div>

          <Link to="/" className="settings-home-link">
            Back to Home
          </Link>
        </header>

        <div className="settings-content">
          <div className="settings-heading">
            <span>YOUR PREFERENCES</span>
            <h1>Account Settings</h1>
            <p>
              Manage your security and how Crustly communicates with you.
            </p>
          </div>

          {message && (
            <div
              className={`settings-message ${
                messageType === "error" ? "settings-message-error" : ""
              }`}
              role={messageType === "error" ? "alert" : "status"}
            >
              {messageType === "error" ? (
                <AlertCircle size={18} />
              ) : (
                <CheckCircle size={18} />
              )}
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
                      autoComplete={
                        field.name === "currentPassword"
                          ? "current-password"
                          : "new-password"
                      }
                      required
                      disabled={passwordChanged}
                    />

                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowPasswords(!showPasswords)}
                      aria-label={
                        showPasswords ? "Hide passwords" : "Show passwords"
                      }
                      disabled={passwordChanged}
                    >
                      {showPasswords ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </label>
              ))}

              <button
                type="submit"
                className="settings-save-btn"
                disabled={passwordLoading || passwordChanged}
              >
                <LockKeyhole size={17} />
                {passwordLoading
                  ? "Updating Password..."
                  : passwordChanged
                    ? "Password Updated"
                    : "Update Password"}
              </button>

              <p className="settings-demo-note">
                Your current password is verified securely before your new
                password is saved. Changing your password signs you out of
                existing sessions.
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
                    className={`settings-switch ${
                      preferences[item.name] ? "on" : ""
                    }`}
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
              <Save size={17} />
              Save Preferences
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
                  Your passwords are protected using secure password hashing.
                  Only authenticated account holders can change their passwords.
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
