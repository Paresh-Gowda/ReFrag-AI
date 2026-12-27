import {
  LayoutDashboard,
  ScanSearch,
  Database,
  ShieldCheck,
  BarChart3,
} from "lucide-react";

export const workspaceLinks = [
  { label: "Overview", icon: LayoutDashboard, path: "/" },
  { label: "Scan data", icon: ScanSearch, path: "/scan" },
  { label: "Fragments", icon: Database, path: "/fragments" },
  { label: "Evidence", icon: ShieldCheck, path: "/evidence" },
  { label: "Analytics", icon: BarChart3, path: "/analytics" },
];
