import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LockKeyhole, Mail, ArrowLeft } from "lucide-react";
import { loginAdmin } from "../../services/api";
import "./AdminLogin.css";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const data = await loginAdmin(email.trim(), password);

      // Only admin accounts can enter the admin dashboard.
      if (data.user?.role !== "admin") {
        setError("Access denied. This account is not an administrator.");
        return;
      }

      if (!data.token) {
        setError("Authentication failed. Please try again.");
        return;
      }

      localStorage.setItem("crustlyAdminToken", data.token);
      localStorage.setItem(
        "crustlyAdminUser",
        JSON.stringify(data.user)
      );

      navigate("/admin/dashboard", { replace: true });

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to sign in. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <Link to="/" className="admin-back">
        <ArrowLeft size={18} /> Back to Crustly
      </Link>

      <div className="admin-login-card">
        <div className="admin-login-icon">🍕</div>

        <p className="admin-eyebrow">CRUSTLY MANAGEMENT</p>

        <h1>Admin Portal</h1>

        <p className="admin-subtitle">
          Sign in to manage your pizza business.
        </p>

        <form onSubmit={handleSubmit}>
          <label>Email Address</label>

          <div className="admin-input">
            <Mail size={18} />

            <input
              type="email"
              placeholder="admin@crustly.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="username"
              disabled={loading}
            />
          </div>

          <label>Password</label>

          <div className="admin-input">
            <LockKeyhole size={18} />

            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              disabled={loading}
            />
          </div>

          {error && (
            <p
              role="alert"
              style={{
                color: "#dc2626",
                fontSize: "13px",
                margin: "12px 0",
              }}
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            className="admin-login-button"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In to Dashboard"}
          </button>
        </form>

        <p className="admin-security-note">
          Authorized personnel only.
        </p>
      </div>
    </div>
  );
}

export default AdminLogin;