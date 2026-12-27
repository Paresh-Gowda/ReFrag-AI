import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Database,
  ShieldCheck,
  AlertTriangle,
  FileSearch,
  Activity,
  Brain,
  Network,
  Layers3,
  ArrowUpRight,
  ScanSearch,
  RefreshCw,
  ArrowRight,
  CircleHelp,
} from "lucide-react";
import { getDashboard, getAnalytics } from "../services/api";
import "../styles/dashboard.css";

const count = (value) => Number(value) || 0;
const format = (value) => (value == null ? "—" : value.toLocaleString());
const ratio = (value, total) =>
  total > 0 ? Math.min(100, Math.max(0, (value / total) * 100)) : 0;

function Dashboard() {
  const [session, setSession] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let mounted = true;
    Promise.all([getDashboard(), getAnalytics()])
      .then(([dashboard, metrics]) => {
        if (mounted) {
          setSession(dashboard);
          setAnalytics(metrics);
        }
      })
      .catch((err) => {
        if (mounted) {
          setError(err.message || "Could not reach the recovery API.");
          setSession(null);
          setAnalytics(null);
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [revision]);
  const stats = session?.statistics || {};
  const integrity = analytics?.integrity || {};
  const priority = analytics?.priority || {};
  const available = !!session;
  const total = count(stats.total_fragments);
  const candidates = count(stats.reconstruction_candidates);
  const valid = count(stats.valid_evidence ?? integrity.valid);
  const partial = count(stats.partial_evidence ?? integrity.partial);
  const corrupt = count(stats.corrupted_evidence ?? integrity.corrupted);
  const sum = valid + partial + corrupt;
  const rate = ratio(valid, candidates);
  const cards = [
    {
      label: "Fragments scanned",
      value: total,
      sub: "Detected storage fragments",
      icon: Database,
      to: "/fragments",
      tone: "primary",
    },
    {
      label: "Recovery candidates",
      value: candidates,
      sub: "Potentially recoverable files",
      icon: FileSearch,
      to: "/evidence",
      tone: "blue",
    },
    {
      label: "Valid evidence",
      value: valid,
      sub: "Passed integrity validation",
      icon: ShieldCheck,
      to: "/evidence",
      tone: "green",
    },
    {
      label: "Corrupted evidence",
      value: corrupt,
      sub: "Requires further analysis",
      icon: AlertTriangle,
      to: "/analytics",
      tone: "amber",
    },
  ];
  const groups = [
    { label: "Valid", value: valid, tone: "green" },
    { label: "Partial", value: partial, tone: "amber" },
    { label: "Corrupted", value: corrupt, tone: "red" },
  ];
  const priorities = [
    {
      label: "High",
      value: count(stats.high_priority ?? priority.HIGH),
      tone: "red",
    },
    {
      label: "Medium",
      value: count(stats.medium_priority ?? priority.MEDIUM),
      tone: "amber",
    },
    {
      label: "Low",
      value: count(stats.low_priority ?? priority.LOW),
      tone: "blue",
    },
  ];
  const pipeline = [
    {
      title: "Storage scan",
      icon: Database,
      detail: available ? `${format(total)} fragments` : "Raw data acquisition",
    },
    { title: "Fragment detection", icon: Layers3, detail: "File signatures" },
    { title: "AI relationships", icon: Network, detail: "ML analysis" },
    {
      title: "Reconstruction",
      icon: Brain,
      detail: available
        ? `${format(candidates)} candidates`
        : "Candidate recovery",
    },
    {
      title: "Integrity",
      icon: ShieldCheck,
      detail: available ? `${format(valid)} valid` : "Evidence validation",
    },
  ];
  return (
    <div className="dashboard-page">
      <header className="dashboard-title">
        <div>
          <h1>Recovery overview</h1>
          <p>Monitor your digital evidence and recovery sessions.</p>
        </div>
        <button
          className="secondary-button"
          onClick={() => {
            setLoading(true);
            setError("");
            setRevision((v) => v + 1);
          }}
          disabled={loading}
        >
          <RefreshCw size={16} className={loading ? "dashboard-spin" : ""} />{" "}
          Refresh
        </button>
      </header>
      <section className="dashboard-hero">
        <div className="dashboard-hero-copy">
          <div className="hero-session">
            <span className="hero-session-dot" />
            {session?.active_scan
              ? "Active recovery session"
              : loading
                ? "Connecting to recovery engine"
                : error
                  ? "Recovery API unavailable"
                  : "No active recovery session"}
          </div>
          <h2>
            Make sense of
            <br />
            the fragments.
          </h2>
          <p>
            Analyze damaged data, reconstruct recoverable files and assess
            evidence integrity in one workspace.
          </p>
          <Link className="primary-button" to="/scan">
            <ScanSearch size={19} /> Start a scan <ArrowRight size={18} />
          </Link>
          {session?.file && (
            <div className="current-session">
              Current file: <strong>{session.file}</strong>
            </div>
          )}
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="hero-grid" />
          <div className="orbit orbit-outer" />
          <div className="orbit orbit-middle" />
          <div className="orbit orbit-inner" />
          <div className="fragment-chip chip-a">
            <Database size={23} />
          </div>
          <div className="fragment-chip chip-b">
            <Layers3 size={25} />
          </div>
          <div className="fragment-chip chip-c">
            <FileSearch size={22} />
          </div>
          <div className="fragment-chip chip-d">
            <Activity size={21} />
          </div>
          <div className="hero-core">
            <ShieldCheck size={43} strokeWidth={1.5} />
          </div>
          <div className="hero-scan-line" />
        </div>
      </section>
      {error && (
        <div className="dashboard-notice" role="status">
          <AlertTriangle size={20} />
          <div>
            <strong>Unable to retrieve live recovery metrics</strong>
            <span>{error} Connect the configured backend and refresh.</span>
          </div>
          <Link to="/settings" className="inline-action">
            Settings <ArrowUpRight size={14} />
          </Link>
        </div>
      )}
      <section
        className="dashboard-stats"
        aria-label="Current recovery metrics"
      >
        {cards.map(({ label, value, sub, icon: Icon, to, tone }, index) => (
          <Link
            className={`dashboard-stat ${tone}`}
            style={{ "--delay": `${index * 55}ms` }}
            key={label}
            to={to}
          >
            <div className="dashboard-stat-top">
              <span className="dashboard-icon">
                <Icon size={19} />
              </span>
              <ArrowUpRight size={17} />
            </div>
            <div className="dashboard-stat-value">
              {loading ? (
                <span className="metric-skeleton" />
              ) : (
                format(available ? value : null)
              )}
            </div>
            <strong>{label}</strong>
            <small>{sub}</small>
          </Link>
        ))}
      </section>
      <div className="dashboard-section-title">
        <h2>Reconstruction health</h2>
        <Link className="inline-action" to="/analytics">
          View analytics <ArrowRight size={16} />
        </Link>
      </div>
      <section className="dashboard-reconstruction">
        <div className="dashboard-panel health-panel">
          <h3>Recovery rate</h3>
          <div
            className="recovery-ring"
            style={{ "--rate": `${available ? rate : 0}%` }}
          >
            <div>
              <strong>
                {available && !loading ? `${Math.round(rate)}%` : "—"}
              </strong>
              <small>valid / candidates</small>
            </div>
          </div>
          <p>
            {available
              ? `${valid.toLocaleString()} valid evidence items of ${candidates.toLocaleString()} candidates`
              : "Recovery metrics appear after connecting to the engine."}
          </p>
        </div>
        <div className="dashboard-panel distribution-panel">
          <div>
            <h3>Evidence integrity</h3>
            <p>
              {available
                ? `${sum.toLocaleString()} evidence items analyzed`
                : "Awaiting live recovery metrics"}
            </p>
          </div>
          <div className="distribution-track" aria-hidden="true">
            {groups.map((g) => (
              <span
                key={g.label}
                className={g.tone}
                style={{ width: `${ratio(g.value, sum)}%` }}
              />
            ))}
          </div>
          <div className="distribution-list">
            {groups.map((g) => (
              <div key={g.label}>
                <span className={`legend-dot ${g.tone}`} />
                <span>{g.label}</span>
                <strong>{format(available ? g.value : null)}</strong>
                <small>
                  {available ? `${Math.round(ratio(g.value, sum))}%` : "—"}
                </small>
              </div>
            ))}
          </div>
        </div>
      </section>
      <div className="dashboard-section-title">
        <h2>Recovery pipeline</h2>
        <Link className="inline-action" to="/documentation">
          <CircleHelp size={16} /> How it works
        </Link>
      </div>
      <section className="dashboard-pipeline-new">
        {pipeline.map(({ title, icon: Icon, detail }, i) => (
          <div key={title}>
            <div className="stage-icon">
              <Icon size={20} />
              <span>{String(i + 1).padStart(2, "0")}</span>
            </div>
            <strong>{title}</strong>
            <small>{detail}</small>
          </div>
        ))}
      </section>
      <div className="dashboard-section-title">
        <h2>Evidence prioritization</h2>
        <Link className="inline-action" to="/evidence">
          Open evidence <ArrowRight size={16} />
        </Link>
      </div>
      <section className="dashboard-priorities">
        {priorities.map((g) => (
          <div key={g.label} className="dashboard-panel">
            <div className="priority-label">
              <span className={`legend-dot ${g.tone}`} />
              {g.label} priority
            </div>
            <strong>{format(available ? g.value : null)}</strong>
            <div className="dashboard-priority-track">
              <span
                className={g.tone}
                style={{ width: `${ratio(g.value, candidates)}%` }}
              />
            </div>
            <small>
              {available
                ? `${Math.round(ratio(g.value, candidates))}% of candidates`
                : "No live data"}
            </small>
          </div>
        ))}
      </section>
      <div className="dashboard-section-title">
        <h2>Recovery engine</h2>
        <Link className="inline-action" to="/settings">
          System settings <ArrowRight size={16} />
        </Link>
      </div>
      <section className="dashboard-engine-list">
        {[
          {
            icon: Database,
            title: "Fragment scanner",
            detail: available
              ? `${format(total)} fragments available`
              : "Storage analysis",
          },
          {
            icon: Network,
            title: "Relationship engine",
            detail: "Fragment relationship analysis",
          },
          {
            icon: Brain,
            title: "AI prioritization",
            detail: available
              ? `${format(priorities[0].value)} high-priority candidates`
              : "Candidate ranking",
          },
          {
            icon: ShieldCheck,
            title: "Integrity analyzer",
            detail: available
              ? `${Math.round(ratio(valid, sum))}% valid integrity rate`
              : "Evidence validation",
          },
        ].map(({ icon: Icon, title, detail }) => (
          <div key={title}>
            <span className="dashboard-icon">
              <Icon size={19} />
            </span>
            <div>
              <strong>{title}</strong>
              <small>{detail}</small>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
export default Dashboard;
