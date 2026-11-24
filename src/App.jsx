import "./pages/main/Inner.css";

import { useLocation } from "react-router-dom";
import "./App.css";

import Header from "./components/common/Header";
import Footer from "./components/common/Footer";
import AppRoutes from "./routes/AppRoutes";

function App() {
  const { pathname } = useLocation();

  const isAdminRoute = pathname.startsWith("/admin");

  return (
    <div className="app">
      {!isAdminRoute && <Header />}

      <main className="main-content">
        <AppRoutes />
      </main>

      {!isAdminRoute && <Footer />}
    </div>
  );
}

export default App;
