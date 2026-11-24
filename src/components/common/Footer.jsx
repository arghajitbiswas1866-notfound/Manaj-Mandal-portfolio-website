import { Link } from "react-router-dom";
import "./Footer.css";

const footerLinks = [
  { name: "Home", path: "/" },
  { name: "About", path: "/about" },
  { name: "News", path: "/news" },
  { name: "Events", path: "/events" },
  { name: "Resources", path: "/resources" },
  { name: "Gallery", path: "/gallery" },
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-container">
        <h2 className="footer-big">Manaj <span>Mandal</span></h2>

        <div className="footer-main">
          <div>
            <h3>The Association</h3>
            <p>
              All Post Graduate Teachers' Welfare Association — a platform for
              connection, information and collective representation of
              postgraduate teachers in West Bengal.
            </p>
          </div>
          <div>
            <h3>Explore</h3>
            <div className="footer-links">
              {footerLinks.map((l) => (<Link key={l.path} to={l.path}>{l.name}</Link>))}
            </div>
          </div>
          <div>
            <h3>Get in touch</h3>
            <p>Have a question or need information?</p>
            <Link to="/contact" className="footer-contact-link">Write to us →</Link>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} APGTWA. All rights reserved.</p>
          <Link to="/admin/login">Admin</Link>
        </div>
      </div>
    </footer>
  );
}
