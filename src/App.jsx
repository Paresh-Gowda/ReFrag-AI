import { useEffect, useRef, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  NavLink,
} from "react-router-dom";
import Sidebar from "./components/Sidebar";
import { workspaceLinks } from "./components/navigation";
import Topbar from "./components/Topbar";
import Dashboard from "./pages/Dashboard";
import ScanData from "./pages/ScanData";
import Fragments from "./pages/Fragments";
import Evidence from "./pages/Evidence";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";
import Documentation from "./pages/Documentation";
import { getHealth } from "./services/api";
import "./App.css";
import "./styles/interface.css";

function Workspace() {
  const [drawerLocation, setDrawerLocation] = useState(null);
  const [connection, setConnection] = useState("checking");
  const location = useLocation();
  const open = drawerLocation === location.key;
  const menuRef = useRef(null);
  const drawerRef = useRef(null);

  useEffect(() => {
    let current = true;
    async function update() {
      try {
        const status = await getHealth();
        if (current)
          setConnection(status?.status === "online" ? "online" : "offline");
      } catch {
        if (current) setConnection("offline");
      }
    }
    update();
    const interval = setInterval(update, 30000);
    return () => {
      current = false;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const drawer = drawerRef.current;
    const trigger = menuRef.current;
    const close = drawer?.querySelector(".drawer-close");
    close?.focus();
    function keydown(event) {
      if (event.key === "Escape") setDrawerLocation(null);
      if (event.key !== "Tab") return;
      const focusable = [
        ...(drawer?.querySelectorAll("a[href], button:not(:disabled)") || []),
      ];
      if (!focusable.length) return;
      const first = focusable[0],
        last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    const media = window.matchMedia("(min-width: 901px)");
    const resize = () => {
      if (media.matches) setDrawerLocation(null);
    };
    const closeOnHistory = () => setDrawerLocation(null);
    window.addEventListener("popstate", closeOnHistory);
    document.addEventListener("keydown", keydown);
    media.addEventListener("change", resize);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("popstate", closeOnHistory);
      document.removeEventListener("keydown", keydown);
      media.removeEventListener("change", resize);
      trigger?.focus();
    };
  }, [open]);

  return (
    <div className="app-shell">
      <Sidebar
        open={open}
        onClose={() => setDrawerLocation(null)}
        connection={connection}
        drawerRef={drawerRef}
      />
      <div className="main-content">
        <Topbar
          onMenu={() => setDrawerLocation(location.key)}
          open={open}
          menuRef={menuRef}
          connection={connection}
        />
        <main
          className="page-transition"
          key={location.pathname}
          id="main-content"
        >
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/scan" element={<ScanData />} />
            <Route path="/fragments" element={<Fragments />} />
            <Route path="/evidence" element={<Evidence />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route
              path="/settings"
              element={<Settings connection={connection} />}
            />
            <Route path="/documentation" element={<Documentation />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <footer className="app-footer">
          <div className="footer-info">
            <span>ReFrag AI · Digital Evidence Recovery</span>
          </div>
          <span className="footer-copyright">
            © Paresh R. All rights reserved.
          </span>
        </footer>
      </div>
      <nav className="mobile-dock" aria-label="Quick navigation">
        {workspaceLinks.map(({ label, path, icon: Icon }) => (
          <NavLink
            to={path}
            key={path}
            end={path === "/"}
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            <Icon size={20} />
            <span>{label === "Scan data" ? "Scan" : label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
export default function App() {
  return (
    <BrowserRouter>
      <Workspace />
    </BrowserRouter>
  );
}
