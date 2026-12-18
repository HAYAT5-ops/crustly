
import { useState } from "react";
import { Link } from "react-router-dom";
import "./Login.css";

function Login() {
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Login functionality will be connected to the backend.");
  };

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <Link to="/" className="auth-logo">🍕 Crustly<span>.</span></Link>
        <div className="auth-visual-content">
          <span>GOOD FOOD, GOOD MOOD</span>
          <h1>Every great day starts with a great pizza.</h1>
          <p>Freshly made, delivered with love. Your favorite pizza is waiting for you.</p>
        </div>
        <div className="auth-visual-footer">© 2026 Crustly. Made for pizza lovers.</div>
      </div>

      <div className="auth-form-side">
        <Link to="/" className="auth-back">← Back to home</Link>

        <div className="auth-form-container">
          <span className="auth-welcome">WELCOME BACK!</span>
          <h2>Sign in to Crustly</h2>
          <p className="auth-subtitle">Enter your details to access your account.</p>

          <form onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="email">Email Address</label>
              <input id="email" type="email" placeholder="you@example.com" required />
            </div>

            <div className="auth-field">
              <label htmlFor="password">Password</label>
              <div className="password-wrapper">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  required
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
                <input type="checkbox" />
                Remember me
              </label>
              <a href="#forgot-password">Forgot password?</a>
            </div>

            <button type="submit" className="auth-submit">Sign In →</button>
          </form>

          <p className="auth-switch">
            Don't have an account? <Link to="/register">Create account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
