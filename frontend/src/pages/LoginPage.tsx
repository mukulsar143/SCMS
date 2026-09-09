import { useState } from "react";
import { IconShield, IconAlertCircle } from "../components/Icons";
import type { Page, User } from "../types";

interface LoginPageProps {
  onLogin: (email: string, password: string) => Promise<User>;
  onNavigate: (page: Page) => void;
}

export function LoginPage({ onLogin, onNavigate }: LoginPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Please enter both email and password.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await onLogin(email.trim(), password);
      onNavigate("dashboard");
    } catch (err: any) {
      setError(err.message ?? "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
  };

  return (
    <div style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "1.5rem" }}>
      <div className="card" style={{ width: "100%", maxWidth: "440px", padding: "2rem" }}>
        {/* Brand Header */}
        <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
          <div style={{ width: "48px", height: "48px", borderRadius: "12px", background: "rgba(59, 130, 246, 0.1)", color: "var(--color-primary-600)", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "0.75rem" }}>
            <IconShield size={28} />
          </div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, margin: "0 0 0.25rem 0" }}>Sign In to SCMS</h1>
          <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", margin: 0 }}>
            Smart Complaint Management System Portal
          </p>
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: "1.25rem" }}>
            <IconAlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* Demo Credentials Helper */}
        <div style={{ background: "var(--color-surface-hover)", border: "1px solid var(--color-border)", padding: "0.75rem", borderRadius: "8px", marginBottom: "1.5rem", fontSize: "0.8125rem" }}>
          <div style={{ fontWeight: "600", marginBottom: "0.4rem", color: "var(--color-text)" }}>
            ⚡ Demo Credentials Quick-Fill:
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ flex: 1, fontSize: "0.75rem" }}
              onClick={() => handleQuickFill("student@scms.edu", "Student@123")}
            >
              Demo Student
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ flex: 1, fontSize: "0.75rem" }}
              onClick={() => handleQuickFill("admin@scms.edu", "Admin@123")}
            >
              Demo Admin
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          <div>
            <label style={{ display: "block", fontSize: "0.875rem", fontWeight: 600, marginBottom: "0.375rem" }}>
              Campus Email Address *
            </label>
            <input
              type="email"
              className="input"
              placeholder="e.g. student@scms.edu or admin@scms.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.875rem", fontWeight: 600, marginBottom: "0.375rem" }}>
              Password *
            </label>
            <input
              type="password"
              className="input"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: "100%", padding: "0.75rem", fontSize: "0.9375rem", fontWeight: 600, marginTop: "0.5rem" }}
          >
            {loading ? "Authenticating..." : "Sign In"}
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: "1.5rem", paddingTop: "1rem", borderTop: "1px solid var(--color-border)", fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
          New student?{" "}
          <button
            type="button"
            style={{ background: "none", border: "none", color: "var(--color-primary-600)", fontWeight: 600, cursor: "pointer", textDecoration: "underline" }}
            onClick={() => onNavigate("register")}
          >
            Register Student Account
          </button>
        </div>
      </div>
    </div>
  );
}
