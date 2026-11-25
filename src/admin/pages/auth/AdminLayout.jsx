
import { NavLink, Outlet, Link } from "react-router-dom";
import "./AdminLayout.css";

const navigationGroups = [
  {
    title: "OVERVIEW",
    items: [
      {
        name: "Dashboard",
        path: "/admin/dashboard",
        icon: "◫",
      },
    ],
  },
  {
    title: "CONTENT MANAGEMENT",
    items: [
      {
        name: "News & Updates",
        path: "/admin/news",
        icon: "▤",
      },
      {
        name: "Events",
        path: "/admin/events",
        icon: "▦",
      },
      {
        name: "Resources",
        path: "/admin/resources",
        icon: "▧",
      },
      {
        name: "Gallery",
        path: "/admin/gallery",
        icon: "▣",
      },
    ],
  },
  // {
  //   title: "INTEGRATIONS",
  //   items: [
  //     {
  //       name: "Facebook Integration",
  //       path: "/admin/facebook",
  //       icon: "f",
  //     },
  //   ],
  // },
    {
    title: "COMMUNICATION",
    items: [
      {
        name: "Contact Enquiries",
        path: "/admin/enquiries",
        icon: "✉",
      },
    ],
  },
  {
    title: "CONFIGURATION",
    items: [
      {
        name: "Settings",
        path: "/admin/settings",
        icon: "⚙",
      },
    ],
  },
];

export default function AdminLayout() {
  return (
    <div className="admin-layout">

      {/* Sidebar */}
      <aside className="admin-sidebar">

        <Link to="/" className="admin-sidebar-brand">
          <div className="admin-brand-logo">M</div>

          <div>
            <h2>MANAJ MANDAL</h2>
            <span></span>
          </div>
        </Link>

        <div className="admin-sidebar-divider"></div>

        <nav className="admin-sidebar-navigation">
          {navigationGroups.map((group) => (
            <div className="admin-nav-group" key={group.title}>
              <p className="admin-nav-heading">
                {group.title}
              </p>

              {group.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    isActive
                      ? "admin-nav-link active"
                      : "admin-nav-link"
                  }
                >
                  <span className="admin-nav-icon">
                    {item.icon}
                  </span>

                  <span>{item.name}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <Link to="/" className="admin-back-to-site">
            <span>↗</span>
            View Public Website
          </Link>
        </div>

      </aside>

      {/* Main Content */}
      <div className="admin-main-area">

        <header className="admin-topbar">
          <div>
            <span className="admin-topbar-label">
              MANAJ MANDAL MANAGEMENT
            </span>
            <h3>Administration Panel</h3>
          </div>

          <div className="admin-profile">
            <div className="admin-profile-avatar">M</div>

            <div>
              <strong>Manaj Mandal</strong>
              <span>Website Management</span>
            </div>
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>

      </div>
    </div>
  );
}
