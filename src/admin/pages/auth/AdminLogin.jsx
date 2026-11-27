
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

import { useAuth } from "../../../context/AuthContextStore";

import "./AdminLogin.css";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { signIn } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = async (e) => {
    e.preventDefault();

    setErrorMessage("");
    setSubmitting(true);

    try {
      const { error } = await signIn(
        email.trim(),
        password
      );

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      const destination =
        location.state?.from?.pathname || "/admin/dashboard";

      navigate(destination, { replace: true });

    } catch (error) {
      setErrorMessage(
        error.message || "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">

        <Link to="/" className="login-brand">
          <div className="login-brand-logo">M</div>

          <div>
            <h2>MANAJ MANDAL</h2>
            <span>Administration Portal</span>
          </div>
        </Link>

        <div className="login-heading">
          <span>ADMINISTRATOR ACCESS</span>
          <h1>Welcome back</h1>

          <p>
            Sign in to manage the Manaj Mandal website
            and its content.
          </p>
        </div>

        <form onSubmit={handleLogin}>

          <div className="login-form-group">
            <label htmlFor="admin-email">
              Email Address
            </label>

            <input
              id="admin-email"
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="username"
            />
          </div>

          <div className="login-form-group">
            <label htmlFor="admin-password">
              Password
            </label>

            <div className="password-input-wrapper">
              <input
                id="admin-password"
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

          {errorMessage && (
            <div
              className="login-error"
              role="alert"
              aria-live="polite"
            >
              {errorMessage}
            </div>
          )}

          <div className="login-options">
            <span>Authorized administrator only</span>
          </div>

          <button
            type="submit"
            className="admin-login-submit"
            disabled={submitting}
          >
            {submitting ? "Signing in..." : "Sign In"}
            {!submitting && <span>→</span>}
          </button>

        </form>

        <div className="login-footer">
          <Link to="/">← Back to Public Website</Link>

          <p>
            © {new Date().getFullYear()} Manaj Mandal.
            All rights reserved.
          </p>
        </div>

      </div>
    </div>
  );
}
