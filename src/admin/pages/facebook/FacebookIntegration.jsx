
import "./FacebookIntegration.css";

const syncItems = [
  {
    title: "News & Updates",
    description: "Synchronise published website news with Facebook.",
    icon: "N",
    status: "Enabled",
  },
  {
    title: "Events",
    description: "Share upcoming events and important announcements.",
    icon: "E",
    status: "Enabled",
  },
  {
    title: "Gallery",
    description: "Share selected website gallery images on Facebook.",
    icon: "G",
    status: "Disabled",
  },
];

const syncHistory = [
  {
    title: "News synchronisation",
    detail: "3 articles processed",
    date: "Demo record",
    status: "Successful",
  },
  {
    title: "Events synchronisation",
    detail: "2 events processed",
    date: "Demo record",
    status: "Successful",
  },
  {
    title: "Gallery synchronisation",
    detail: "Synchronisation not enabled",
    date: "Demo record",
    status: "Pending",
  },
];

const publishingQueue = [
  {
    title: "Annual General Meeting Announcement",
    category: "News",
    date: "Awaiting scheduling",
    status: "Pending review",
  },
  {
    title: "Upcoming Association Event",
    category: "Events",
    date: "Awaiting scheduling",
    status: "Scheduled",
  },
];

function SectionHeader({ title, description, action }) {
  return (
    <div className="fb-section-header">
      <div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}

function FacebookIntegration() {
  return (
    <div className="facebook-page">
      <div className="fb-page-heading">
        <div>
          <span className="fb-eyebrow">INTEGRATIONS</span>
          <h1>Facebook Integration</h1>
          <p>Manage your website's connection and content synchronisation with Facebook.</p>
        </div>

        <span className="fb-preview-badge">Frontend Preview</span>
      </div>

      {/* CONNECTION OVERVIEW */}
      <section className="fb-connection-card">
        <div className="fb-connection-main">
          <div className="fb-brand-icon">f</div>

          <div className="fb-connection-info">
            <span className="fb-small-label">FACEBOOK PAGE</span>
            <h2>APGTWA Official Page</h2>
            <p>Facebook Page connection has not been configured yet.</p>
          </div>
        </div>

        <div className="fb-connection-side">
          <span className="fb-status disconnected">
            <span />
            Not Connected
          </span>
          <button className="fb-primary-button" disabled>
            Connect Facebook
          </button>
          <small>Connection will be enabled during backend integration.</small>
        </div>
      </section>

      {/* OVERVIEW STATS */}
      <div className="fb-overview-grid">
        <div className="fb-overview-card">
          <span className="fb-overview-icon">↗</span>
          <span className="fb-overview-value">00</span>
          <span className="fb-overview-title">Posts Published</span>
          <small>Demo statistics</small>
        </div>

        <div className="fb-overview-card">
          <span className="fb-overview-icon">⟳</span>
          <span className="fb-overview-value">00</span>
          <span className="fb-overview-title">Successful Syncs</span>
          <small>Demo statistics</small>
        </div>

        <div className="fb-overview-card">
          <span className="fb-overview-icon">◷</span>
          <span className="fb-overview-value">02</span>
          <span className="fb-overview-title">Queue Items</span>
          <small>Demo statistics</small>
        </div>

        <div className="fb-overview-card">
          <span className="fb-overview-icon">!</span>
          <span className="fb-overview-value">00</span>
          <span className="fb-overview-title">Sync Errors</span>
          <small>Demo statistics</small>
        </div>
      </div>

      {/* CONTENT SYNCHRONISATION */}
      <section className="fb-panel">
        <SectionHeader
          title="Content Synchronisation"
          description="Choose which website content types can be synchronised with Facebook."
        />

        <div className="fb-sync-list">
          {syncItems.map((item) => (
            <div className="fb-sync-item" key={item.title}>
              <div className="fb-sync-icon">{item.icon}</div>

              <div className="fb-sync-description">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>

              <span
                className={`fb-sync-status ${
                  item.status === "Enabled" ? "enabled" : "disabled"
                }`}
              >
                {item.status}
              </span>

              <button className="fb-outline-button" disabled>
                Configure
              </button>
            </div>
          ))}
        </div>

        <p className="fb-note">
          Synchronisation controls will become functional after backend integration.
        </p>
      </section>

      {/* CONTENT MAPPING */}
      <section className="fb-panel">
        <SectionHeader
          title="Content Mapping"
          description="Define how website content fields will be represented in Facebook posts."
        />

        <div className="fb-mapping-table">
          <div className="fb-mapping-row fb-mapping-head">
            <span>Website Content</span>
            <span>Facebook Post Field</span>
            <span>Mapping Status</span>
          </div>

          <div className="fb-mapping-row">
            <span>News Title</span>
            <span>Post Message</span>
            <span className="mapping-pending">Not configured</span>
          </div>

          <div className="fb-mapping-row">
            <span>News Description</span>
            <span>Post Description</span>
            <span className="mapping-pending">Not configured</span>
          </div>

          <div className="fb-mapping-row">
            <span>Featured Image</span>
            <span>Post Image</span>
            <span className="mapping-pending">Not configured</span>
          </div>

          <div className="fb-mapping-row">
            <span>Content URL</span>
            <span>Website Link</span>
            <span className="mapping-pending">Not configured</span>
          </div>
        </div>

        <div className="fb-panel-footer">
          <button className="fb-outline-button" disabled>
            Edit Content Mapping
          </button>
        </div>
      </section>

      {/* PUBLISHING QUEUE */}
      <section className="fb-panel">
        <SectionHeader
          title="Publishing Queue"
          description="Review website content prepared for Facebook publishing."
          action={
            <button className="fb-outline-button" disabled>
              + Add to Queue
            </button>
          }
        />

        <div className="fb-queue-list">
          {publishingQueue.map((item) => (
            <div className="fb-queue-item" key={item.title}>
              <div className="fb-queue-content">
                <span className="fb-queue-category">{item.category}</span>
                <h3>{item.title}</h3>
                <p>{item.date}</p>
              </div>

              <span
                className={`fb-queue-status ${
                  item.status === "Scheduled" ? "scheduled" : "pending"
                }`}
              >
                {item.status}
              </span>

              <button className="fb-text-button" disabled>
                Manage
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* SYNC HISTORY */}
      <section className="fb-panel">
        <SectionHeader
          title="Synchronisation History"
          description="Review previous synchronisation attempts and their results."
          action={
            <button className="fb-outline-button" disabled>
              View All Logs
            </button>
          }
        />

        <div className="fb-history-list">
          {syncHistory.map((item) => (
            <div className="fb-history-item" key={item.title}>
              <div className="fb-history-indicator">
                {item.status === "Successful" ? "✓" : "•"}
              </div>

              <div className="fb-history-info">
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
              </div>

              <span className="fb-history-date">{item.date}</span>

              <span
                className={`fb-history-status ${
                  item.status === "Successful" ? "success" : "pending"
                }`}
              >
                {item.status}
              </span>
            </div>
          ))}
        </div>

        <p className="fb-note">
          All displayed records are placeholders for frontend development.
        </p>
      </section>
    </div>
  );
}

export default FacebookIntegration;
