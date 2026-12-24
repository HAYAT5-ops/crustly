
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingBag,
  Pizza,
  MapPin,
  User,
  Settings,
  LogOut,
  Mail,
  Phone,
  Save,
  Pencil,
} from "lucide-react";
import "./Profile.css";

const defaultProfile = {
  fullName: "Crustly Customer",
  email: "",
  phone: "",
  address: "",
  city: "Addis Ababa",
};

function Profile() {
  const [profile, setProfile] = useState(() => {
    try {
      return {
        ...defaultProfile,
        ...JSON.parse(localStorage.getItem("crustlyProfile") || "{}"),
      };
    } catch {
      return defaultProfile;
    }
  });

  const [form, setForm] = useState(profile);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessage("");
  };

  const handleSave = (e) => {
    e.preventDefault();

    try {
      localStorage.setItem("crustlyProfile", JSON.stringify(form));
      setProfile(form);
      setEditing(false);
      setMessage("Your profile has been updated successfully!");
    } catch {
      setMessage("Unable to save your changes. Please try again.");
    }
  };

  const handleCancel = () => {
    setForm(profile);
    setEditing(false);
    setMessage("");
  };

  const initials = profile.fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");

  return (
    <div className="profile-layout">
      <aside className="profile-sidebar">
        <Link to="/" className="profile-brand">
          Crustly<span>.</span>
        </Link>

        <p className="profile-sidebar-label">MENU</p>

        <nav className="profile-nav">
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

        <div className="profile-sidebar-bottom">
          <Link to="/profile" className="active">
            <User size={19} />
            My Profile
          </Link>

          <Link to="/settings">
            <Settings size={19} />
            Settings
          </Link>

          <Link to="/login">
            <LogOut size={19} />
            Sign Out
          </Link>
        </div>
      </aside>

      <main className="profile-main">
        <header className="profile-topbar">
          <div>
            <p>ACCOUNT</p>
            <h2>My Profile</h2>
          </div>

          <Link to="/" className="profile-home-link">
            Back to Home
          </Link>
        </header>

        <div className="profile-content">
          <div className="profile-page-heading">
            <div>
              <span>YOUR ACCOUNT</span>
              <h1>Personal Information</h1>
              <p>
                Manage your personal details and delivery information.
              </p>
            </div>

            {!editing && (
              <button
                type="button"
                className="profile-edit-btn"
                onClick={() => {
                  setForm(profile);
                  setEditing(true);
                  setMessage("");
                }}
              >
                <Pencil size={16} />
                Edit Profile
              </button>
            )}
          </div>

          {message && (
            <div className="profile-message" role="status">
              {message}
            </div>
          )}

          <section className="profile-card">
            <div className="profile-card-heading">
              <h2>Profile Overview</h2>
              <span>YOUR DETAILS</span>
            </div>

            <div className="profile-user">
              <div className="profile-avatar">
                {initials || <User size={35} />}
              </div>

              <div>
                <h3>{profile.fullName}</h3>
                <p>{profile.email || "Add your email address"}</p>
                <span className="profile-member-tag">
                  Crustly Customer
                </span>
              </div>
            </div>
          </section>

          <form onSubmit={handleSave}>
            <section className="profile-card">
              <div className="profile-card-heading">
                <div>
                  <h2>Personal Details</h2>
                  <p>Your basic contact information.</p>
                </div>

                <User size={21} />
              </div>

              <div className="profile-fields">
                <label>
                  Full Name

                  <div className="profile-input-wrap">
                    <User size={18} />

                    <input
                      name="fullName"
                      value={form.fullName}
                      onChange={handleChange}
                      disabled={!editing}
                      required
                      placeholder="Enter your full name"
                    />
                  </div>
                </label>

                <label>
                  Email Address

                  <div className="profile-input-wrap">
                    <Mail size={18} />

                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      disabled={!editing}
                      placeholder="Enter your email"
                    />
                  </div>
                </label>

                <label>
                  Phone Number

                  <div className="profile-input-wrap">
                    <Phone size={18} />

                    <input
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      disabled={!editing}
                      placeholder="Enter your phone number"
                    />
                  </div>
                </label>
              </div>
            </section>

            <section className="profile-card">
              <div className="profile-card-heading">
                <div>
                  <h2>Delivery Address</h2>
                  <p>Where should we deliver your orders?</p>
                </div>

                <MapPin size={21} />
              </div>

              <div className="profile-fields">
                <label className="profile-full-field">
                  Street Address / Landmark

                  <div className="profile-input-wrap">
                    <MapPin size={18} />

                    <input
                      name="address"
                      value={form.address}
                      onChange={handleChange}
                      disabled={!editing}
                      placeholder="Enter your street, area or landmark"
                    />
                  </div>
                </label>

                <label>
                  City

                  <div className="profile-input-wrap">
                    <MapPin size={18} />

                    <input
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                      disabled={!editing}
                      placeholder="Enter your city"
                    />
                  </div>
                </label>
              </div>
            </section>

            {editing && (
              <div className="profile-form-actions">
                <button
                  type="button"
                  className="profile-cancel-btn"
                  onClick={handleCancel}
                >
                  Cancel
                </button>

                <button type="submit" className="profile-save-btn">
                  <Save size={17} />
                  Save Changes
                </button>
              </div>
            )}
          </form>
        </div>
      </main>
    </div>
  );
}

export default Profile;
