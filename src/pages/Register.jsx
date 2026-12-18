
import { useState } from "react";
import { Link } from "react-router-dom";
import "./Register.css";

function Register() {
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    const password = e.target.password.value;
    const confirmPassword = e.target.confirmPassword.value;

    if (password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    alert("Registration will be connected to the backend later.");
  };

  return (
    <div className="auth-page">
      <div className="auth-visual register-visual">
        <Link to="/" className="auth-logo">
          🍕 Crustly<span>.</span>
        </Link>

        <div className="auth-visual-content">
          <span>JOIN THE CRUSTLY FAMILY</span>
          <h1>Good times are better with great pizza.</h1>
          <p>
            Create your account, discover your favorite flavors,
            and enjoy delicious pizza delivered to your door.
          </p>
        </div>

        <div className="auth-visual-footer">
          © 2026 Crustly. Made for pizza lovers.
        </div>
      </div>

      <div className="auth-form-side register-form-side">
        <Link to="/" className="auth-back">← Back to home</Link>

        <div className="auth-form-container register-container">
          <span className="auth-welcome">GET STARTED</span>
          <h2>Create your account</h2>
          <p className="auth-subtitle">
            Join Crustly and get your favorite pizza delivered.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="fullName">Full Name</label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                placeholder="Enter your full name"
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="registerEmail">Email Address</label>
              <input
                id="registerEmail"
                name="email"
                type="email"
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                placeholder="+251 9XX XXX XXX"
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="registerPassword">Password</label>
              <div className="password-wrapper">
                <input
                  id="registerPassword"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a password"
                  minLength="8"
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

            <div className="auth-field">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="Confirm your password"
                minLength="8"
                required
              />
            </div>

            <label className="register-terms">
              <input type="checkbox" required />
              <span>
                I agree to the <a href="#terms">Terms of Service</a> and
                <a href="#privacy"> Privacy Policy</a>.
              </span>
            </label>

            <button type="submit" className="auth-submit">
              Create Account →
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
