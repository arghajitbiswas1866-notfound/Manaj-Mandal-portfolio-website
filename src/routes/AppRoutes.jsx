
import { Routes, Route, Navigate } from "react-router-dom";

// Public website pages
import Home from "../pages/main/Home";
import About from "../pages/main/About";
import News from "../pages/main/News";
import NewsDetails from "../pages/main/NewsDetails";
import Events from "../pages/main/Events";
import Resources from "../pages/main/Resources";
import Gallery from "../pages/main/Gallery";
import Contact from "../pages/main/Contact";

// Admin authentication and layout
import AdminLogin from "../admin/pages/auth/AdminLogin";
import AdminLayout from "../admin/pages/auth/AdminLayout";

// Admin dashboard
import Dashboard from "../admin/pages/dashboard/Dashboard";

// Admin management pages
import NewsManagement from "../admin/pages/news/NewsManagement";
import EventsManagement from "../admin/pages/events/EventsManagement";
import ResourcesManagement from "../admin/pages/resources/ResourcesManagement";
import GalleryManagement from "../admin/pages/gallery/GalleryManagement";
import FacebookIntegration from "../admin/pages/facebook/FacebookIntegration";
import SettingsPage from "../admin/pages/settings/Settings";

function NotFound() {
  return (
    <div
      style={{
        minHeight: "70vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: "30px",
      }}
    >
      <h1 style={{ fontSize: "64px", margin: 0 }}>404</h1>
      <h2>Page Not Found</h2>
      <p>The page you are looking for does not exist.</p>
      <a href="/" style={{ color: "#4f83e8" }}>
        Return to Home
      </a>
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Website */}
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/news" element={<News />} />
      <Route path="/news/:id" element={<NewsDetails />} />
      <Route path="/events" element={<Events />} />
      <Route path="/resources" element={<Resources />} />
      <Route path="/gallery" element={<Gallery />} />
      <Route path="/contact" element={<Contact />} />

      {/* Admin Login */}
      <Route path="/admin/login" element={<AdminLogin />} />

      {/* Admin Panel */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />

        <Route path="dashboard" element={<Dashboard />} />
        <Route path="news" element={<NewsManagement />} />
        <Route path="events" element={<EventsManagement />} />
        <Route path="resources" element={<ResourcesManagement />} />
        <Route path="gallery" element={<GalleryManagement />} />
        <Route path="facebook" element={<FacebookIntegration />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
