
import { useState } from "react";
import { Link } from "react-router-dom";
import "./AdminLogin.css";

export default function AdminLogin() {
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();

    // Authentication will be connected with Supabase later.
    alert("Login authentication is not connected yet.");
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">

        <Link to="/" className="login-brand">
          <div className="login-brand-logo">A</div>
          <div>
            <h2>APGTWA</h2>
            <span>Administration Portal</span>
          </div>
        </Link>

        <div className="login-heading">
          <span>ADMINISTRATOR ACCESS</span>
          <h1>Welcome back</h1>
          <p>
            Sign in to manage the APGTWA website and its content.
          </p>
        </div>

        <form onSubmit={handleLogin}>

          <div className="login-form-group">
            <label htmlFor="admin-email">Email Address</label>
            <input
              id="admin-email"
              type="email"
              placeholder="Enter your email address"
              required
              autoComplete="username"
            />
          </div>

          <div className="login-form-group">
            <label htmlFor="admin-password">Password</label>

            <div className="password-input-wrapper">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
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

          <div className="login-options">
            <label className="remember-option">
              <input type="checkbox" />
              <span>Remember me</span>
            </label>

            <Link to="/admin/forgot-password">
              Forgot password?
            </Link>
          </div>

          <button type="submit" className="admin-login-submit">
            Sign In <span>→</span>
          </button>

        </form>

        <div className="login-footer">
          <Link to="/">← Back to Public Website</Link>
          <p>© {new Date().getFullYear()} APGTWA. All rights reserved.</p>
        </div>

      </div>
    </div>
  );
}
