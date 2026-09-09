import { useEffect, useState } from "react";
import { fetchHealth, type HealthData } from "../services/api";
import { ThemeToggle } from "../components/ThemeToggle";
import { IconMenu } from "../components/Icons";
import type { Page, Theme, User } from "../types";

interface TopHeaderProps {
  user: User | null;
  currentPage: Page;
  theme: Theme;
  onThemeToggle: () => void;
  onMenuClick: () => void;
  onLogout: () => void;
}

type ApiStatus = "checking" | "ok" | "error";

const PAGE_LABELS: Record<Page, string> = {
  login:              "Sign In",
  register:           "Register",
  dashboard:          "Dashboard",
  complaints:         "Complaints",
  "new-complaint":    "New Complaint",
  "complaint-detail": "Complaint Details",
  analytics:          "Analytics",
  settings:           "Settings",
};

export function TopHeader({
  user,
  currentPage,
  theme,
  onThemeToggle,
  onMenuClick,
  onLogout,
}: TopHeaderProps) {
  const [apiStatus, setApiStatus] = useState<ApiStatus>("checking");
  const [healthData, setHealthData] = useState<HealthData | null>(null);

  useEffect(() => {
    let cancelled = false;

    const check = async () => {
      setApiStatus("checking");
      try {
        const data = await fetchHealth();
        if (!cancelled) {
          setHealthData(data);
          setApiStatus(data.status === "ok" ? "ok" : "error");
        }
      } catch {
        if (!cancelled) setApiStatus("error");
      }
    };

    check();
    const interval = setInterval(check, 30_000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  const statusLabel = {
    checking: "Connecting…",
    ok:       `API v${healthData?.version ?? "–"}`,
    error:    "API Offline",
  }[apiStatus];

  const chipTitle =
    healthData
      ? `Backend: ${healthData.status} · DB: ${healthData.database} · ${new Date(
          healthData.timestamp
        ).toLocaleTimeString()}`
      : "Checking API status…";

  return (
    <header className="top-header">
      {/* Left side: hamburger + breadcrumb */}
      <div className="header-left">
        {user && (
          <button
            className="header-menu-btn"
            onClick={onMenuClick}
            aria-label="Open navigation menu"
            title="Open navigation menu"
          >
            <IconMenu size={20} />
          </button>
        )}

        <nav className="header-breadcrumb" aria-label="Breadcrumb">
          <span className="breadcrumb-root">SCMS</span>
          <span className="breadcrumb-sep" aria-hidden="true">›</span>
          <span className="breadcrumb-current" aria-current="page">
            {PAGE_LABELS[currentPage] ?? "Portal"}
          </span>
        </nav>
      </div>

      {/* Right side: User Chip + API status + theme toggle */}
      <div className="header-actions">
        {user && (
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              fontSize: "0.75rem",
              fontWeight: 600,
              padding: "0.25rem 0.65rem",
              borderRadius: "20px",
              background: "var(--color-surface-alt)",
              border: "1px solid var(--color-border)",
            }}
          >
            <span>{user.name}</span>
            <span
              style={{
                fontSize: "0.6875rem",
                padding: "0.1rem 0.4rem",
                borderRadius: "10px",
                background: user.role === "ADMIN" ? "var(--color-primary-600)" : "var(--color-success-600)",
                color: "#fff",
                fontWeight: 700,
              }}
            >
              {user.role}
            </span>
            <button
              onClick={onLogout}
              style={{
                background: "none",
                border: "none",
                color: "var(--color-text-muted)",
                cursor: "pointer",
                paddingLeft: "0.3rem",
                fontSize: "0.75rem",
              }}
              title="Sign Out"
            >
              (Logout)
            </button>
          </div>
        )}

        <div
          id="api-status-chip"
          className="api-status-chip"
          title={chipTitle}
          role="status"
          aria-live="polite"
          aria-label={`API status: ${statusLabel}`}
        >
          <span className={`status-dot ${apiStatus}`} />
          {statusLabel}
        </div>

        <ThemeToggle theme={theme} onToggle={onThemeToggle} />
      </div>
    </header>
  );
}
