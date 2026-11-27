
import {
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../context/AuthContextStore";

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

// Admin pages
import Dashboard from "../admin/pages/dashboard/Dashboard";
import NewsManagement from "../admin/pages/news/NewsManagement";
import EventsManagement from "../admin/pages/events/EventsManagement";
import ResourcesManagement from "../admin/pages/resources/ResourcesManagement";
import GalleryManagement from "../admin/pages/gallery/GalleryManagement";
import SettingsPage from "../admin/pages/settings/Settings";
import EnquiriesManagement from "../admin/pages/enquiries/EnquiriesManagement";

// Loading screen
function AuthLoading() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        fontSize: "15px",
        color: "#555",
      }}
    >
      Verifying administrator access...
    </div>
  );
}

// Protect admin routes
function ProtectedRoute({ children }) {
  const { user, profile, loading } = useAuth();
  const location = useLocation();

  if (loading || (user && !profile)) {
    return <AuthLoading />;
  }

  if (!user) {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: location }}
      />
    );
  }

  if (!profile || profile.id !== user.id) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}

// Redirect logged-in administrator away from login
function AdminLoginRoute() {
  const { user, profile, loading } = useAuth();

  if (loading || (user && !profile)) {
    return <AuthLoading />;
  }

  if (user && profile?.id === user.id) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <AdminLogin />;
}

// 404 page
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
      <Route
        path="/admin/login"
        element={<AdminLoginRoute />}
      />

      {/* Protected Admin Panel */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route
          index
          element={<Navigate to="dashboard" replace />}
        />

        <Route path="dashboard" element={<Dashboard />} />
        <Route path="news" element={<NewsManagement />} />
        <Route path="events" element={<EventsManagement />} />
        <Route path="resources" element={<ResourcesManagement />} />
        <Route path="gallery" element={<GalleryManagement />} />
        <Route path="enquiries" element={<EnquiriesManagement />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
