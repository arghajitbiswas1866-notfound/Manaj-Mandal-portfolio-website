import "./Header.css";
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

const navigationLinks = [
  { name: "Home", path: "/" },
  { name: "About", path: "/about" },
  { name: "News", path: "/news" },
  { name: "Events", path: "/events" },
  { name: "Resources", path: "/resources" },
  { name: "Gallery", path: "/gallery" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <div className="topbar">
        <div className="topbar-inner">
          <span><b>West Bengal</b> · Postgraduate teachers, one voice</span>
          <span>Official website</span>
        </div>
      </div>
      <header className="site-header">
        <div className="header-container">
          <Link to="/" className="header-brand" onClick={closeMenu}>
            <div className="brand-logo">M</div>
            <div className="brand-text">
              <span>Manaj Mandal</span>
              <small>All Post Graduate Teachers' Welfare Association</small>
            </div>
          </Link>

          <button
            className="mobile-menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
          >
            <span></span><span></span><span></span>
          </button>

          <nav id="main-navigation" className={`main-navigation ${menuOpen ? "open" : ""}`}>
            {navigationLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === "/"}
                onClick={closeMenu}
                className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
              >
                {link.name}
              </NavLink>
            ))}
            <Link to="/contact" className="nav-cta" onClick={closeMenu}>Contact</Link>
            <Link
            to="/admin/login"
            className="admin-login-button"
            onClick={closeMenu}
            >
            Admin Login <span>→</span>
            </Link>
          </nav>
        </div>
      </header>
    </>
  );
}
