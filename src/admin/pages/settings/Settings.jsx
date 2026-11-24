
import { useEffect, useState } from "react";
import {
  Settings,
  User,
  Globe,
  Bell,
  Shield,
  Save,
  RotateCcw,
  CheckCircle2,
} from "lucide-react";
import "./Settings.css";

const defaultSettings = {
  adminName: "Administrator",
  adminEmail: "admin@apgtwa.org",
  organizationName: "APGTWA",
  websiteTitle: "APGTWA Official Website",
  websiteDescription: "Official website of APGTWA.",
  emailNotifications: true,
  eventNotifications: true,
  newsNotifications: true,
  maintenanceMode: false,
};

export default function SettingsPage() {
  const [settings, setSettings] = useState(defaultSettings);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("apgtwa_admin_settings");
      if (stored) {
        setSettings({ ...defaultSettings, ...JSON.parse(stored) });
      }
    } catch {
      setSettings(defaultSettings);
    }
  }, []);

  const updateSetting = (name, value) => {
    setSettings((prev) => ({
      ...prev,
      [name]: value,
    }));
    setSaved(false);
  };

  const handleSave = (event) => {
    event.preventDefault();

    try {
      localStorage.setItem(
        "apgtwa_admin_settings",
        JSON.stringify(settings)
      );
      setSaved(true);
    } catch {
      alert("Unable to save settings in this browser.");
    }
  };

  const handleReset = () => {
    const confirmed = window.confirm(
      "Are you sure you want to reset all settings?"
    );

    if (confirmed) {
      setSettings(defaultSettings);
      localStorage.removeItem("apgtwa_admin_settings");
      setSaved(false);
    }
  };

  return (
    <div className="admin-settings">
      <div className="settings-heading">
        <div>
          <span className="settings-eyebrow">ADMINISTRATION</span>
          <h1>Settings</h1>
          <p>Manage your admin profile and website preferences.</p>
        </div>

        <div className="settings-heading-icon">
          <Settings size={25} />
        </div>
      </div>

      <form onSubmit={handleSave}>
        <div className="settings-layout">
          <div className="settings-main">

            {/* Admin Profile */}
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

              <div className="settings-form-grid">
                <div className="settings-field">
                  <label htmlFor="adminName">Admin Name</label>
                  <input
                    id="adminName"
                    type="text"
                    value={settings.adminName}
                    onChange={(e) =>
                      updateSetting("adminName", e.target.value)
                    }
                    placeholder="Enter admin name"
                  />
                </div>

                <div className="settings-field">
                  <label htmlFor="adminEmail">Email Address</label>
                  <input
                    id="adminEmail"
                    type="email"
                    value={settings.adminEmail}
                    onChange={(e) =>
                      updateSetting("adminEmail", e.target.value)
                    }
                    placeholder="Enter email address"
                  />
                </div>
              </div>
            </section>

            {/* Website Settings */}
            <section className="settings-card">
              <div className="settings-card-heading">
                <div className="settings-section-icon website-icon">
                  <Globe size={20} />
                </div>
                <div>
                  <h2>Website Settings</h2>
                  <p>Configure your organization's website details.</p>
                </div>
              </div>

              <div className="settings-field">
                <label htmlFor="organizationName">
                  Organization Name
                </label>
                <input
                  id="organizationName"
                  type="text"
                  value={settings.organizationName}
                  onChange={(e) =>
                    updateSetting("organizationName", e.target.value)
                  }
                  placeholder="Enter organization name"
                />
              </div>

              <div className="settings-field">
                <label htmlFor="websiteTitle">Website Title</label>
                <input
                  id="websiteTitle"
                  type="text"
                  value={settings.websiteTitle}
                  onChange={(e) =>
                    updateSetting("websiteTitle", e.target.value)
                  }
                  placeholder="Enter website title"
                />
              </div>

              <div className="settings-field">
                <label htmlFor="websiteDescription">
                  Website Description
                </label>
                <textarea
                  id="websiteDescription"
                  rows="4"
                  value={settings.websiteDescription}
                  onChange={(e) =>
                    updateSetting("websiteDescription", e.target.value)
                  }
                  placeholder="Write a short website description..."
                />
              </div>
            </section>

            {/* Notifications */}
            <section className="settings-card">
              <div className="settings-card-heading">
                <div className="settings-section-icon notification-icon">
                  <Bell size={20} />
                </div>
                <div>
                  <h2>Notifications</h2>
                  <p>Choose which notifications you want to enable.</p>
                </div>
              </div>

              <div className="settings-toggle-list">
                <label className="settings-toggle-row">
                  <div>
                    <strong>Email Notifications</strong>
                    <span>Receive administrative email notifications.</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.emailNotifications}
                    onChange={(e) =>
                      updateSetting("emailNotifications", e.target.checked)
                    }
                  />
                  <span className="settings-switch" />
                </label>

                <label className="settings-toggle-row">
                  <div>
                    <strong>Event Notifications</strong>
                    <span>Get updates when events are created or changed.</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.eventNotifications}
                    onChange={(e) =>
                      updateSetting("eventNotifications", e.target.checked)
                    }
                  />
                  <span className="settings-switch" />
                </label>

                <label className="settings-toggle-row">
                  <div>
                    <strong>News Notifications</strong>
                    <span>Get updates about news and announcements.</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.newsNotifications}
                    onChange={(e) =>
                      updateSetting("newsNotifications", e.target.checked)
                    }
                  />
                  <span className="settings-switch" />
                </label>
              </div>
            </section>

            {/* Security */}
            <section className="settings-card">
              <div className="settings-card-heading">
                <div className="settings-section-icon security-icon">
                  <Shield size={20} />
                </div>
                <div>
                  <h2>Website Availability</h2>
                  <p>Manage the website's maintenance preference.</p>
                </div>
              </div>

              <label className="settings-toggle-row maintenance-row">
                <div>
                  <strong>Maintenance Mode</strong>
                  <span>
                    Enable this preference when the website is undergoing
                    maintenance.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.maintenanceMode}
                  onChange={(e) =>
                    updateSetting("maintenanceMode", e.target.checked)
                  }
                />
                <span className="settings-switch" />
              </label>

              <p className="settings-note">
                This is currently a saved admin preference only. It will not
                hide the public website until backend functionality is added.
              </p>
            </section>
          </div>

          {/* Side Panel */}
          <aside className="settings-sidebar">
            <div className="settings-save-card">
              <div className="settings-save-icon">
                <Save size={22} />
              </div>
              <h3>Save Changes</h3>
              <p>
                Save your updated preferences to keep them available in this
                browser.
              </p>

              <button type="submit" className="settings-save-btn">
                <Save size={17} />
                Save Settings
              </button>

              <button
                type="button"
                className="settings-reset-btn"
                onClick={handleReset}
              >
                <RotateCcw size={16} />
                Reset Settings
              </button>

              {saved && (
                <div className="settings-saved-message">
                  <CheckCircle2 size={16} />
                  Settings saved successfully
                </div>
              )}
            </div>

            <div className="settings-info-card">
              <Shield size={21} />
              <h3>Account Security</h3>
              <p>
                Your admin account and authentication should be protected
                through a secure backend before the website goes live.
              </p>
            </div>
          </aside>
        </div>
      </form>
    </div>
  );
}
