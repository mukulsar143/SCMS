import { useState, type ReactNode } from "react";
import { IconSun, IconMoon, IconMonitor, IconDatabase, IconCheckCircle, IconAlertCircle } from "../components/Icons";
import { triggerSeed } from "../services/api";
import type { Theme, User } from "../types";

interface SettingsPageProps {
  user: User | null;
  theme: Theme;
  onThemeChange: (t: Theme) => void;
  onLogout: () => void;
}

const SYSTEM_INFO = [
  { label: "Application", value: "Smart Complaint Management System" },
  { label: "Current Phase", value: "Phase 3 – Final Core Product & Security MVP" },
  { label: "Intelligence Engine", value: "Local Deterministic Keyword Classifier (No External API Required)" },
  { label: "Frontend", value: "React 19 · Vite · TypeScript · CSS Tokens" },
  { label: "Backend", value: "Python 3.14 · FastAPI · SQLAlchemy 2 · SQLite" },
  { label: "Version", value: "0.1.0" },
];

const THEME_OPTIONS: { value: Theme; label: string; icon: ReactNode; desc: string }[] = [
  {
    value: "light",
    label: "Light",
    icon: <IconSun size={15} />,
    desc: "Always light",
  },
  {
    value: "dark",
    label: "Dark",
    icon: <IconMoon size={15} />,
    desc: "Always dark",
  },
  {
    value: "system",
    label: "System",
    icon: <IconMonitor size={15} />,
    desc: "Follow OS",
  },
];

export function SettingsPage({ user, theme, onThemeChange, onLogout }: SettingsPageProps) {
  const [seeding, setSeeding] = useState(false);
  const [seedMsg, setSeedMsg] = useState<string | null>(null);
  const [seedError, setSeedError] = useState<string | null>(null);

  const isAdmin = user?.role === "ADMIN";

  const handleSeed = async () => {
    setSeeding(true);
    setSeedMsg(null);
    setSeedError(null);
    try {
      const res = await triggerSeed();
      setSeedMsg(res.message);
      setTimeout(() => setSeedMsg(null), 4000);
    } catch (err: any) {
      setSeedError(err.message ?? "Failed to seed demo data");
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">
          Account details, appearance preferences, and system information
        </p>
      </div>

      {/* Account Profile Card */}
      <section aria-labelledby="section-account" style={{ marginBottom: "var(--space-5)" }}>
        <div className="card">
          <div className="card-header" style={{ marginBottom: "var(--space-3)" }}>
            <div>
              <p className="card-title" id="section-account">User Profile & Account</p>
              <p className="card-subtitle">Authenticated session details</p>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={onLogout}>
              Sign Out
            </button>
          </div>
          <table className="info-table" aria-label="Account details">
            <tbody>
              <tr>
                <td>Full Name</td>
                <td><strong>{user?.name ?? "Guest User"}</strong></td>
              </tr>
              <tr>
                <td>Email Address</td>
                <td><strong>{user?.email ?? "Not logged in"}</strong></td>
              </tr>
              <tr>
                <td>Assigned Role</td>
                <td>
                  <span
                    style={{
                      fontSize: "0.75rem",
                      padding: "0.15rem 0.5rem",
                      borderRadius: "4px",
                      background: isAdmin ? "var(--color-primary-600)" : "var(--color-success-600)",
                      color: "#fff",
                      fontWeight: 700,
                    }}
                  >
                    {user?.role ?? "STUDENT"}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Appearance */}
      <section aria-labelledby="section-appearance" style={{ marginBottom: "var(--space-5)" }}>
        <div className="card">
          <div className="card-header" style={{ marginBottom: "var(--space-4)" }}>
            <div>
              <p className="card-title" id="section-appearance">Appearance</p>
              <p className="card-subtitle">Choose how SCMS looks on your device</p>
            </div>
          </div>
          <div className="appearance-options" role="group" aria-label="Theme selection">
            {THEME_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                id={`theme-option-${opt.value}`}
                className={`appearance-option${theme === opt.value ? " selected" : ""}`}
                onClick={() => onThemeChange(opt.value)}
                aria-pressed={theme === opt.value}
                title={opt.desc}
              >
                {opt.icon}
                {opt.label}
              </button>
            ))}
          </div>
          <p style={{ fontSize: "12px", color: "var(--color-text-muted)", marginTop: "var(--space-3)" }}>
            Your preference is saved automatically and persists across sessions.
          </p>
        </div>
      </section>

      {/* Demo Seed Data (Admin Only) */}
      {isAdmin && (
        <section aria-labelledby="section-demo-seed" style={{ marginBottom: "var(--space-5)" }}>
          <div className="card">
            <div className="card-header" style={{ marginBottom: "var(--space-3)" }}>
              <div>
                <p className="card-title" id="section-demo-seed">Development Demo Data</p>
                <p className="card-subtitle">Populate realistic test complaints for demonstration</p>
              </div>
            </div>

            {seedMsg && (
              <div className="alert alert-success" style={{ marginBottom: "1rem" }}>
                <IconCheckCircle size={18} />
                <span>{seedMsg}</span>
              </div>
            )}

            {seedError && (
              <div className="alert alert-error" style={{ marginBottom: "1rem" }}>
                <IconAlertCircle size={18} />
                <span>{seedError}</span>
              </div>
            )}

            <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", marginBottom: "1rem" }}>
              If your database is empty, click below to populate sample complaints (Wi-Fi issue, projector failure, hostel water, ID card, fan noise, etc.). Idempotent script ensures duplicates are not auto-inserted.
            </p>

            <button
              className="btn btn-secondary"
              onClick={handleSeed}
              disabled={seeding}
              style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}
            >
              <IconDatabase size={16} />
              {seeding ? "Seeding Data..." : "Seed Sample Complaints"}
            </button>
          </div>
        </section>
      )}

      {/* System Information */}
      <section aria-labelledby="section-system">
        <div className="card">
          <div className="card-header" style={{ marginBottom: "var(--space-2)" }}>
            <div>
              <p className="card-title" id="section-system">System Information</p>
              <p className="card-subtitle">Current build details</p>
            </div>
          </div>
          <table className="info-table" aria-label="System information">
            <tbody>
              {SYSTEM_INFO.map(({ label, value }) => (
                <tr key={label}>
                  <td>{label}</td>
                  <td>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
