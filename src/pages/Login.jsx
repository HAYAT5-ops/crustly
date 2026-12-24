
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { loginCustomer } from "../services/api";
import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState(location.state?.email || "");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(
    location.state?.registered
      ? "Account created successfully! Please sign in."
      : ""
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const data = await loginCustomer(email.trim(), password);

      // Keep admin and customer sessions separate.
      if (data.user.role === "admin") {
        localStorage.setItem("crustlyAdminToken", data.token);
        localStorage.setItem(
          "crustlyAdminUser",
          JSON.stringify(data.user)
        );

        navigate("/admin/dashboard");
        return;
      }

      if (rememberMe) {
        localStorage.setItem("crustlyCustomerToken", data.token);
        localStorage.setItem(
          "crustlyCustomerUser",
          JSON.stringify(data.user)
        );

        sessionStorage.removeItem("crustlyCustomerToken");
        sessionStorage.removeItem("crustlyCustomerUser");
      } else {
        sessionStorage.setItem("crustlyCustomerToken", data.token);
        sessionStorage.setItem(
          "crustlyCustomerUser",
          JSON.stringify(data.user)
        );

        localStorage.removeItem("crustlyCustomerToken");
        localStorage.removeItem("crustlyCustomerUser");
      }

      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <Link to="/" className="auth-logo">
          {"\u{1F355}"} Crustly<span>.</span>
        </Link>

        <div className="auth-visual-content">
          <span>GOOD FOOD, GOOD MOOD</span>
          <h1>Every great day starts with a great pizza.</h1>
          <p>
            Freshly made, delivered with love. Your favorite
            pizza is waiting for you.
          </p>
        </div>

        <div className="auth-visual-footer">
          {"\u00A9"} 2026 Crustly. Made for pizza lovers.
        </div>
      </div>

      <div className="auth-form-side">
        <Link to="/" className="auth-back">
          {"\u2190"} Back to home
        </Link>

        <div className="auth-form-container">
          <span className="auth-welcome">WELCOME BACK</span>
          <h2>Sign in to Crustly</h2>

          <p className="auth-subtitle">
            Enter your details to access your account.
          </p>

          {success && (
            <p className="auth-success" role="status">
              {success}
            </p>
          )}

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className="auth-field">
              <label htmlFor="password">Password</label>

              <div className="password-wrapper">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="auth-options">
              <label className="remember-option">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                Remember me
              </label>

              <Link to="/support">Need help?</Link>
            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account?{" "}
            <Link to="/register">Create account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
