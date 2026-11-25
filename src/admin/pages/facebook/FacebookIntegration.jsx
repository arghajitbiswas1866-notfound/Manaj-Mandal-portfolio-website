
import {
  Share2,
  Newspaper,
  CalendarDays,
  Images,
  RefreshCw,
  Settings,
  Link2,
  History,
  Send,
  CircleAlert,
  Clock3,
  ShieldCheck,
} from "lucide-react";

import "./FacebookIntegration.css";

const syncSections = [
  {
    title: "News & Updates",
    description: "Synchronise published website news with your Facebook Page.",
    icon: Newspaper,
  },
  {
    title: "Events",
    description: "Share published events and important announcements.",
    icon: CalendarDays,
  },
  {
    title: "Gallery",
    description: "Share selected published gallery images on Facebook.",
    icon: Images,
  },
];

const contentMappings = [
  {
    source: "News Title",
    destination: "Facebook Post Message",
  },
  {
    source: "News Description",
    destination: "Post Description",
  },
  {
    source: "Cover Image",
    destination: "Post Image",
  },
  {
    source: "Published Content URL",
    destination: "Website Link",
  },
  {
    source: "Event Date and Venue",
    destination: "Post Details",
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

function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="fb-empty-state">
      <span className="fb-empty-icon">
        <Icon size={23} />
      </span>

      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}

function FacebookIntegration() {
  return (
    <main className="facebook-page">

      {/* PAGE HEADING */}

      <header className="fb-page-heading">
        <div>
          <span className="fb-eyebrow">INTEGRATIONS</span>

          <h1>Facebook Integration</h1>

          <p>
            Manage the connection between the Manaj Mandal website
            and its official Facebook Page.
          </p>
        </div>

        <div className="fb-heading-icon">
          <Share2 size={25} />
        </div>
      </header>

      {/* CONNECTION OVERVIEW */}

      <section className="fb-connection-card">
        <div className="fb-connection-main">
          <div className="fb-brand-icon">
            <Share2 size={29} />
          </div>

          <div className="fb-connection-info">
            <span className="fb-small-label">
              FACEBOOK PAGE CONNECTION
            </span>

            <h2>Facebook Page</h2>

            <p>
              No Facebook Page has been connected to Manaj Mandal yet.
            </p>
          </div>
        </div>

        <div className="fb-connection-side">
          <span className="fb-status disconnected">
            <span />
            Not Connected
          </span>

          <button
            type="button"
            className="fb-primary-button"
            disabled
            title="Facebook backend integration is not configured yet"
          >
            <Link2 size={16} />
            Connect Facebook
          </button>

          <small>
            Available after Meta API configuration.
          </small>
        </div>
      </section>

      {/* OVERVIEW */}

      <section className="fb-overview-grid">

        <div className="fb-overview-card">
          <span className="fb-overview-icon">
            <Send size={19} />
          </span>

          <span className="fb-overview-value">—</span>

          <span className="fb-overview-title">
            Posts Published
          </span>

          <small>Awaiting connection</small>
        </div>

        <div className="fb-overview-card">
          <span className="fb-overview-icon">
            <RefreshCw size={19} />
          </span>

          <span className="fb-overview-value">—</span>

          <span className="fb-overview-title">
            Successful Syncs
          </span>

          <small>Awaiting connection</small>
        </div>

        <div className="fb-overview-card">
          <span className="fb-overview-icon">
            <Clock3 size={19} />
          </span>

          <span className="fb-overview-value">—</span>

          <span className="fb-overview-title">
            Queue Items
          </span>

          <small>No queue data available</small>
        </div>

        <div className="fb-overview-card">
          <span className="fb-overview-icon">
            <CircleAlert size={19} />
          </span>

          <span className="fb-overview-value">—</span>

          <span className="fb-overview-title">
            Sync Errors
          </span>

          <small>No sync data available</small>
        </div>

      </section>

      {/* PAGE CONNECTION SETTINGS */}

      <section className="fb-panel">
        <SectionHeader
          title="Facebook Page Settings"
          description="Manage the Facebook Page associated with this website."
        />

        <div className="fb-settings-empty">
          <Settings size={21} />

          <div>
            <h3>Page connection not configured</h3>

            <p>
              Page selection, connection permissions and account details
              will become available after Meta authentication is integrated.
            </p>
          </div>
        </div>
      </section>

      {/* CONTENT SYNCHRONISATION */}

      <section className="fb-panel">
        <SectionHeader
          title="Content Synchronisation"
          description="Choose which website content types will be eligible for Facebook synchronisation."
        />

        <div className="fb-sync-list">
          {syncSections.map((item) => {
            const Icon = item.icon;

            return (
              <div
                className="fb-sync-item"
                key={item.title}
              >
                <div className="fb-sync-icon">
                  <Icon size={20} />
                </div>

                <div className="fb-sync-description">
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>

                <span className="fb-sync-status disabled">
                  Not Configured
                </span>

                <button
                  type="button"
                  className="fb-outline-button"
                  disabled
                >
                  Configure
                </button>
              </div>
            );
          })}
        </div>

        <p className="fb-note">
          Synchronisation settings will be saved through the backend
          after Facebook integration is implemented.
        </p>
      </section>

      {/* CONTENT MAPPING */}

      <section className="fb-panel">
        <SectionHeader
          title="Content Mapping"
          description="Define how website content fields will appear in Facebook posts."
        />

        <div className="fb-mapping-table">
          <div className="fb-mapping-row fb-mapping-head">
            <span>Website Content</span>
            <span>Facebook Post Field</span>
            <span>Configuration</span>
          </div>

          {contentMappings.map((mapping) => (
            <div
              className="fb-mapping-row"
              key={mapping.source}
            >
              <span>{mapping.source}</span>
              <span>{mapping.destination}</span>

              <span className="mapping-pending">
                Awaiting Setup
              </span>
            </div>
          ))}
        </div>

        <div className="fb-panel-footer">
          <button
            type="button"
            className="fb-outline-button"
            disabled
          >
            Edit Content Mapping
          </button>
        </div>
      </section>

      {/* PUBLISHING QUEUE */}

      <section className="fb-panel">
        <SectionHeader
          title="Publishing Queue"
          description="Review and manage website content prepared for Facebook publishing."
          action={
            <button
              type="button"
              className="fb-outline-button"
              disabled
            >
              <Send size={15} />
              Add to Queue
            </button>
          }
        />

        <EmptyState
          icon={Send}
          title="No publishing items"
          description="Content approved for Facebook publishing will appear here once the publishing queue is connected."
        />
      </section>

      {/* SYNCHRONISATION HISTORY */}

      <section className="fb-panel">
        <SectionHeader
          title="Synchronisation History"
          description="Review previous synchronisation attempts and their results."
          action={
            <button
              type="button"
              className="fb-outline-button"
              disabled
            >
              <History size={15} />
              View All Logs
            </button>
          }
        />

        <EmptyState
          icon={History}
          title="No synchronisation history"
          description="Actual synchronisation logs, timestamps and results will appear here after the backend integration is active."
        />
      </section>

      {/* INTEGRATION STATUS */}

      <section className="fb-integration-note">
        <ShieldCheck size={21} />

        <div>
          <h3>Backend integration pending</h3>

          <p>
            This page provides the frontend structure for Facebook
            integration. Facebook authentication, Page permissions,
            publishing, synchronisation and activity logging still
            need to be connected to the Meta API and backend.
          </p>
        </div>
      </section>

      {/* FOOTER */}

      <footer className="fb-footer">
        <span>Manaj Mandal Administration</span>
        <span>Facebook Integration</span>
      </footer>

    </main>
  );
}

export default FacebookIntegration;
