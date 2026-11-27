
import { useEffect, useState } from "react";
import {
  Settings,
  User,
  Shield,
  Save,
  CheckCircle2,
  Lock,
  LogOut,
} from "lucide-react";
import { supabase } from "../../../lib/supabaseClient";
import "./Settings.css";

export default function SettingsPage() {
  const [profile, setProfile] = useState({
    full_name: "",
    email: "",
  });

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) throw authError;
        if (!user) throw new Error("Administrator authentication not found.");

        const { data, error: profileError } = await supabase
          .from("profiles")
          .select("full_name, email")
          .eq("id", user.id)
          .single();

        if (profileError) throw profileError;
        if (!active) return;

        setProfile({
          full_name: data.full_name || "",
          email: user.email || data.email || "",
        });
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load administrator profile.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, []);

  const handleProfileSave = async (event) => {
    event.preventDefault();
    setSavingProfile(true);
    setMessage("");
    setError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;
      if (!user) throw new Error("Administrator authentication not found.");

      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          full_name: profile.full_name.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id);

      if (updateError) throw updateError;

      setMessage("Administrator profile updated successfully.");
    } catch (err) {
      setError(err.message || "Unable to update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSavingPassword(true);

    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });

      if (updateError) throw updateError;

      setPassword("");
      setConfirmPassword("");
      setMessage("Password changed successfully.");
    } catch (err) {
      setError(err.message || "Unable to change password.");
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to log out?"
    );

    if (!confirmed) return;

    setLoggingOut(true);
    setError("");

    try {
      const { error: logoutError } = await supabase.auth.signOut({
        scope: "local",
      });

      if (logoutError) throw logoutError;

      window.location.reload();
    } catch (err) {
      setError(err.message || "Unable to log out.");
      setLoggingOut(false);
    }
  };

  return (
    <div className="admin-settings">
      <div className="settings-heading">
        <div>
          <span className="settings-eyebrow">ADMINISTRATION</span>
          <h1>Settings</h1>
          <p>Manage your administrator profile and account security.</p>
        </div>

        <div className="settings-heading-icon">
          <Settings size={25} />
        </div>
      </div>

      {error && (
        <div className="settings-error-message">{error}</div>
      )}

      {message && (
        <div className="settings-saved-message">
          <CheckCircle2 size={16} />
          {message}
        </div>
      )}

      {loading ? (
        <div className="settings-card">
          Loading administrator profile...
        </div>
      ) : (
        <div className="settings-layout">
          <div className="settings-main">
            <section className="settings-card">
              <div className="settings-card-heading">
                <div className="settings-section-icon profile-icon">
                  <User size={20} />
                </div>
                <div>
                  <h2>Admin Profile</h2>
                  <p>Manage your administrator information.</p>
                </div>
              </div>

              <form onSubmit={handleProfileSave}>
                <div className="settings-form-grid">
                  <div className="settings-field">
                    <label htmlFor="adminName">Full Name</label>
                    <input
                      id="adminName"
                      type="text"
                      value={profile.full_name}
                      onChange={(e) =>
                        setProfile((prev) => ({
                          ...prev,
                          full_name: e.target.value,
                        }))
                      }
                      placeholder="Enter your name"
                      required
                    />
                  </div>

                  <div className="settings-field">
                    <label htmlFor="adminEmail">Email Address</label>
                    <input
                      id="adminEmail"
                      type="email"
                      value={profile.email}
                      readOnly
                    />
                    <small>
                      Your login email is managed through Supabase Auth.
                    </small>
                  </div>
                </div>

                <button
                  type="submit"
                  className="settings-save-btn"
                  disabled={savingProfile}
                >
                  <Save size={17} />
                  {savingProfile ? "Saving..." : "Save Profile"}
                </button>
              </form>
            </section>

            <section className="settings-card">
              <div className="settings-card-heading">
                <div className="settings-section-icon security-icon">
                  <Shield size={20} />
                </div>
                <div>
                  <h2>Account Security</h2>
                  <p>Change your administrator account password.</p>
                </div>
              </div>

              <form onSubmit={handlePasswordChange}>
                <div className="settings-field">
                  <label htmlFor="newPassword">New Password</label>
                  <input
                    id="newPassword"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter new password"
                    minLength={8}
                    required
                  />
                </div>

                <div className="settings-field">
                  <label htmlFor="confirmPassword">
                    Confirm New Password
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    minLength={8}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="settings-save-btn"
                  disabled={savingPassword}
                >
                  <Lock size={17} />
                  {savingPassword ? "Updating..." : "Change Password"}
                </button>
              </form>
            </section>

            <section className="settings-card">
              <div className="settings-card-heading">
                <div className="settings-section-icon security-icon">
                  <LogOut size={20} />
                </div>
                <div>
                  <h2>Sign Out</h2>
                  <p>Securely end your administrator session.</p>
                </div>
              </div>

              <button
                type="button"
                className="settings-reset-btn"
                onClick={handleLogout}
                disabled={loggingOut}
              >
                <LogOut size={17} />
                {loggingOut ? "Signing Out..." : "Log Out"}
              </button>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
