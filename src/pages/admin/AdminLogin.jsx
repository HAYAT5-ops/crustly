
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LockKeyhole, Mail, ArrowLeft } from "lucide-react";
import "./AdminLogin.css";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!email || !password) {
      alert("Please enter your email and password.");
      return;
    }

    alert("Admin authentication will be connected to the backend later.");
    navigate("/admin/dashboard");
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
        <p className="admin-subtitle">Sign in to manage your pizza business.</p>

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
            />
          </div>

          <button type="submit" className="admin-login-button">
            Sign In to Dashboard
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
