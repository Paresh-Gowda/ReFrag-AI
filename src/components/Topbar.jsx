import { Link, useLocation } from "react-router-dom";
import { Menu, CircleHelp, ChevronRight, ScanSearch } from "lucide-react";

const titles = {
  "/": "Overview",
  "/scan": "Scan data",
  "/fragments": "Fragments",
  "/evidence": "Evidence",
  "/analytics": "Analytics",
  "/settings": "Settings",
  "/documentation": "Documentation",
};

export default function Topbar({ onMenu, open, menuRef, connection }) {
  const location = useLocation();
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          ref={menuRef}
          type="button"
          className="icon-button mobile-menu"
          aria-label="Open navigation"
          aria-controls="workspace-navigation"
          aria-expanded={open}
          onClick={onMenu}
        >
          <Menu size={22} />
        </button>
        <div className="breadcrumbs">
          <span>Workspace</span>
          <ChevronRight size={15} />
          <strong>{titles[location.pathname] || "ReFrag AI"}</strong>
        </div>
      </div>
      <div className="topbar-actions">
        <div className="connection-pill" role="status">
          <span className={`connection-dot ${connection}`} />
          <span>
            {connection === "online"
              ? "API connected"
              : connection === "checking"
                ? "Connecting"
                : "API offline"}
          </span>
        </div>
        <Link
          className="icon-button topbar-help"
          to="/documentation"
          aria-label="Documentation"
        >
          <CircleHelp size={20} />
        </Link>
        <Link
          className="mobile-scan icon-button"
          to="/scan"
          aria-label="New scan"
        >
          <ScanSearch size={21} />
        </Link>
      </div>
    </header>
  );
}
