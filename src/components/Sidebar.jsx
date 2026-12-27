import {
  ScanSearch,
  Settings,
  CircleHelp,
  Layers3,
  X,
  ArrowUpRight,
} from "lucide-react";
import { NavLink, Link } from "react-router-dom";
import { workspaceLinks } from "./navigation";

const systemLinks = [
  { label: "Settings", icon: Settings, path: "/settings" },
  { label: "Documentation", icon: CircleHelp, path: "/documentation" },
];

export function Brand() {
  return (
    <Link to="/" className="brand">
      <div className="brand-mark">
        <Layers3 size={23} strokeWidth={2.5} />
      </div>
      <div>
        <strong>
          ReFrag<span> AI</span>
        </strong>
        <small>Digital forensics</small>
      </div>
    </Link>
  );
}

function Sidebar({ open, onClose, connection, drawerRef }) {
  const renderLinks = (items) =>
    items.map(({ label, icon: Icon, path }) => (
      <NavLink
        key={path}
        to={path}
        end={path === "/"}
        onClick={onClose}
        className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
      >
        <Icon size={19} />
        <span>{label}</span>
      </NavLink>
    ));
  return (
    <>
      {open && (
        <button
          className="drawer-backdrop"
          onClick={onClose}
          aria-label="Close navigation"
        />
      )}
      <aside
        ref={drawerRef}
        id="workspace-navigation"
        className={`sidebar ${open ? "is-open" : ""}`}
        aria-label="Workspace navigation"
      >
        <div className="sidebar-brand">
          <Brand />
          <button
            className="icon-button drawer-close"
            aria-label="Close navigation"
            onClick={onClose}
          >
            <X size={21} />
          </button>
        </div>
        <Link
          to="/scan"
          onClick={onClose}
          className="primary-button sidebar-cta"
        >
          <ScanSearch size={18} /> New scan <ArrowUpRight size={15} />
        </Link>
        <nav className="sidebar-nav" aria-label="Main navigation">
          <p className="nav-label">Workspace</p>
          {renderLinks(workspaceLinks)}
          <p className="nav-label">System</p>
          {renderLinks(systemLinks)}
        </nav>
        <div className="sidebar-status">
          <div className={`connection-dot ${connection}`} />
          <div>
            <strong>
              {connection === "online"
                ? "Engine connected"
                : connection === "checking"
                  ? "Connecting…"
                  : "Engine unavailable"}
            </strong>
            <small>Recovery API</small>
          </div>
        </div>
      </aside>
    </>
  );
}
export default Sidebar;
