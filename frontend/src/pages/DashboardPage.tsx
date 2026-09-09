import { useEffect, useState } from "react";
import {
  fetchDashboardStats,
  fetchRecentComplaints,
  fetchHighPriorityComplaints,
} from "../services/api";
import type { Complaint, DashboardStats, Page, User } from "../types";
import {
  IconInbox,
  IconClock,
  IconCheckCircle,
  IconAlertCircle,
  IconPlus,
  IconFileText,
} from "../components/Icons";

interface DashboardPageProps {
  user: User | null;
  onNavigate: (page: Page) => void;
  onSelectComplaint: (id: number) => void;
}

export function DashboardPage({ user, onNavigate, onSelectComplaint }: DashboardPageProps) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recent, setRecent] = useState<Complaint[]>([]);
  const [highPriority, setHighPriority] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = user?.role === "ADMIN";

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [sData, rData, hpData] = await Promise.all([
        fetchDashboardStats(),
        fetchRecentComplaints(),
        fetchHighPriorityComplaints(),
      ]);
      setStats(sData);
      setRecent(rData);
      setHighPriority(hpData);
    } catch (err: any) {
      setError(err.message ?? "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "OPEN":
        return "badge badge-open";
      case "REVIEWING":
        return "badge badge-reviewing";
      case "ASSIGNED":
        return "badge badge-assigned";
      case "IN_PROGRESS":
        return "badge badge-in-progress";
      case "RESOLVED":
        return "badge badge-resolved";
      case "CLOSED":
        return "badge badge-closed";
      default:
        return "badge";
    }
  };

  const getPriorityBadgeClass = (priority: string) => {
    switch (priority) {
      case "CRITICAL":
        return "badge badge-critical";
      case "HIGH":
        return "badge badge-high";
      case "MEDIUM":
        return "badge badge-medium";
      case "LOW":
        return "badge badge-low";
      default:
        return "badge";
    }
  };

  return (
    <div className="dashboard-container">
      {/* Header Banner */}
      <header className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 className="page-title">
            {isAdmin ? "College Administration Dashboard" : "Student Portal Dashboard"}
          </h1>
          <p className="page-subtitle">
            {isAdmin
              ? "Real-time complaint tracking, automated analysis, and status overview."
              : `Welcome back, ${user?.name ?? "Student"}. Track your submitted complaints and check resolution updates.`}
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => onNavigate("new-complaint")}
          style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}
        >
          <IconPlus size={16} />
          New Complaint
        </button>
      </header>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: "1.5rem" }}>
          <IconAlertCircle size={18} />
          <span>{error}</span>
          <button className="btn btn-secondary btn-sm" onClick={loadData} style={{ marginLeft: "auto" }}>
            Retry
          </button>
        </div>
      )}

      {/* Metric Cards */}
      <section className="stats-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "1.25rem", marginBottom: "2rem" }}>
        <div className="card stat-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <span className="stat-label">{isAdmin ? "Total Complaints" : "My Complaints"}</span>
              <div className="stat-value">{loading ? "..." : (stats?.total_complaints ?? 0)}</div>
            </div>
            <div className="stat-icon-wrapper" style={{ background: "rgba(59, 130, 246, 0.1)", color: "var(--color-primary-600)", padding: "0.6rem", borderRadius: "8px" }}>
              <IconInbox size={22} />
            </div>
          </div>
          <div className="stat-footer" style={{ marginTop: "0.75rem", fontSize: "0.8125rem", color: "var(--color-text-muted)" }}>
            {isAdmin ? "System-wide tracked items" : "Total complaints submitted"}
          </div>
        </div>

        <div className="card stat-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <span className="stat-label">Open</span>
              <div className="stat-value" style={{ color: "var(--color-warning-600)" }}>
                {loading ? "..." : (stats?.open_complaints ?? 0)}
              </div>
            </div>
            <div className="stat-icon-wrapper" style={{ background: "rgba(245, 158, 11, 0.1)", color: "var(--color-warning-600)", padding: "0.6rem", borderRadius: "8px" }}>
              <IconClock size={22} />
            </div>
          </div>
          <div className="stat-footer" style={{ marginTop: "0.75rem", fontSize: "0.8125rem", color: "var(--color-text-muted)" }}>
            Awaiting department review
          </div>
        </div>

        <div className="card stat-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <span className="stat-label">In Progress</span>
              <div className="stat-value" style={{ color: "var(--color-primary-600)" }}>
                {loading ? "..." : (stats?.in_progress_complaints ?? 0)}
              </div>
            </div>
            <div className="stat-icon-wrapper" style={{ background: "rgba(59, 130, 246, 0.1)", color: "var(--color-primary-600)", padding: "0.6rem", borderRadius: "8px" }}>
              <IconFileText size={22} />
            </div>
          </div>
          <div className="stat-footer" style={{ marginTop: "0.75rem", fontSize: "0.8125rem", color: "var(--color-text-muted)" }}>
            Currently under resolution
          </div>
        </div>

        <div className="card stat-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <span className="stat-label">Resolved</span>
              <div className="stat-value" style={{ color: "var(--color-success-600)" }}>
                {loading ? "..." : (stats?.resolved_complaints ?? 0)}
              </div>
            </div>
            <div className="stat-icon-wrapper" style={{ background: "rgba(16, 185, 129, 0.1)", color: "var(--color-success-600)", padding: "0.6rem", borderRadius: "8px" }}>
              <IconCheckCircle size={22} />
            </div>
          </div>
          <div className="stat-footer" style={{ marginTop: "0.75rem", fontSize: "0.8125rem", color: "var(--color-text-muted)" }}>
            {stats ? `${stats.resolution_rate_percent}% resolution rate` : "Successfully closed"}
          </div>
        </div>
      </section>

      {/* Main Grid */}
      <div style={{ display: "grid", gridTemplateColumns: isAdmin ? "repeat(auto-fit, minmax(320px, 1fr))" : "1fr", gap: "1.5rem" }}>
        {/* Recent Complaints Table */}
        <div className="card" style={{ gridColumn: isAdmin ? "span 2" : "span 1" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h2 style={{ fontSize: "1.125rem", fontWeight: 600, margin: 0 }}>
              {isAdmin ? "Recent Campus Complaints" : "My Recent Complaints"}
            </h2>
            <button className="btn btn-secondary btn-sm" onClick={() => onNavigate("complaints")}>
              View All
            </button>
          </div>

          {loading ? (
            <div className="skeleton-loader" style={{ height: "200px" }} />
          ) : recent.length === 0 ? (
            <div className="empty-state" style={{ padding: "2.5rem 1rem", textAlign: "center" }}>
              <IconInbox size={36} className="text-muted" />
              <p style={{ marginTop: "0.5rem" }}>No complaints submitted yet.</p>
              <button className="btn btn-primary btn-sm" onClick={() => onNavigate("new-complaint")}>
                Submit Your First Complaint
              </button>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Ref #</th>
                    <th>Title & Location</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => onSelectComplaint(item.id)}
                      style={{ cursor: "pointer" }}
                    >
                      <td style={{ fontWeight: 600, fontFamily: "var(--font-mono, monospace)" }}>
                        {item.ref_number}
                      </td>
                      <td>
                        <div style={{ fontWeight: 500, color: "var(--color-text)" }}>{item.title}</div>
                        <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>
                          {item.location}
                        </div>
                      </td>
                      <td>{item.category}</td>
                      <td>
                        <span className={getPriorityBadgeClass(item.priority)}>
                          {item.priority}
                        </span>
                      </td>
                      <td>
                        <span className={getStatusBadgeClass(item.status)}>
                          {item.status.replace("_", " ")}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectComplaint(item.id);
                          }}
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Admin Alerts Panel */}
        {isAdmin && (
          <div className="card">
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
              <IconAlertCircle size={20} style={{ color: "var(--color-danger-600)" }} />
              <h2 style={{ fontSize: "1.125rem", fontWeight: 600, margin: 0 }}>High Priority Alerts</h2>
            </div>

            {loading ? (
              <div className="skeleton-loader" style={{ height: "150px" }} />
            ) : highPriority.length === 0 ? (
              <div style={{ padding: "1.5rem 0", textAlign: "center", color: "var(--color-text-muted)" }}>
                <IconCheckCircle size={32} style={{ color: "var(--color-success-600)", marginBottom: "0.5rem" }} />
                <p style={{ fontSize: "0.875rem", margin: 0 }}>No active high-priority complaints.</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
                {highPriority.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => onSelectComplaint(item.id)}
                    style={{
                      padding: "0.875rem",
                      borderRadius: "8px",
                      border: "1px solid var(--color-border)",
                      borderLeft: "4px solid var(--color-danger-600)",
                      background: "var(--color-surface-hover)",
                      cursor: "pointer",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.25rem" }}>
                      <span style={{ fontSize: "0.75rem", fontWeight: 600, fontFamily: "monospace" }}>
                        {item.ref_number}
                      </span>
                      <span className={getPriorityBadgeClass(item.priority)}>
                        {item.priority}
                      </span>
                    </div>
                    <div style={{ fontWeight: 600, fontSize: "0.875rem", marginBottom: "0.25rem" }}>
                      {item.title}
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>
                      Dept: {item.department} | Loc: {item.location}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
