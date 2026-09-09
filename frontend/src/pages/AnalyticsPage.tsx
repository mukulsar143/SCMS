import { useEffect, useState } from "react";
import { fetchAnalytics } from "../services/api";
import type { AnalyticsData } from "../types";
import { IconAlertCircle } from "../components/Icons";

export function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAnalytics();
      setData(res);
    } catch (err: any) {
      setError(err.message ?? "Failed to load analytics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div style={{ padding: "3rem", textAlign: "center", color: "var(--color-text-muted)" }}>
        Loading real-time analytics data...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="alert alert-error">
        <IconAlertCircle size={18} />
        <span>{error ?? "No data available"}</span>
        <button className="btn btn-secondary btn-sm" onClick={loadData} style={{ marginLeft: "auto" }}>
          Retry
        </button>
      </div>
    );
  }

  const maxDeptCount = Math.max(...Object.values(data.by_department), 1);
  const maxCatCount = Math.max(...Object.values(data.by_category), 1);

  return (
    <div className="analytics-container">
      <header className="page-header" style={{ marginBottom: "1.5rem" }}>
        <h1 className="page-title">Analytics & Operational Insights</h1>
        <p className="page-subtitle">
          Real-time statistical distributions, department resolution metrics, and complaint trends.
        </p>
      </header>

      {/* Top Metrics Cards */}
      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1.25rem", marginBottom: "2rem" }}>
        <div className="card stat-card">
          <span className="stat-label">Total Volume</span>
          <div className="stat-value">{data.total_complaints}</div>
          <div className="stat-footer" style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)" }}>
            Processed items
          </div>
        </div>

        <div className="card stat-card">
          <span className="stat-label">Resolution Rate</span>
          <div className="stat-value" style={{ color: "var(--color-success-600)" }}>
            {data.resolution_rate_percent}%
          </div>
          <div className="stat-footer" style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)" }}>
            Closed or Resolved
          </div>
        </div>

        <div className="card stat-card">
          <span className="stat-label">Avg Resolution Time</span>
          <div className="stat-value" style={{ color: "var(--color-primary-600)" }}>
            {data.avg_resolution_hours} hrs
          </div>
          <div className="stat-footer" style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)" }}>
            Submission to resolution
          </div>
        </div>
      </section>

      {/* Breakdown Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))", gap: "1.5rem" }}>
        {/* Complaints by Department */}
        <div className="card">
          <h2 style={{ fontSize: "1.125rem", fontWeight: 600, marginBottom: "1rem" }}>
            Complaints by Department
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
            {Object.entries(data.by_department).map(([dept, count]) => {
              const pct = Math.round((count / maxDeptCount) * 100);
              return (
                <div key={dept}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem", marginBottom: "0.25rem" }}>
                    <span>{dept}</span>
                    <span style={{ fontWeight: 600 }}>{count}</span>
                  </div>
                  <div style={{ background: "var(--color-surface-hover)", height: "8px", borderRadius: "4px", overflow: "hidden" }}>
                    <div
                      style={{
                        width: `${pct}%`,
                        height: "100%",
                        background: "var(--color-primary-600)",
                        borderRadius: "4px",
                        transition: "width 0.3s ease",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Complaints by Category */}
        <div className="card">
          <h2 style={{ fontSize: "1.125rem", fontWeight: 600, marginBottom: "1rem" }}>
            Complaints by Category
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
            {Object.entries(data.by_category).map(([cat, count]) => {
              const pct = Math.round((count / maxCatCount) * 100);
              return (
                <div key={cat}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem", marginBottom: "0.25rem" }}>
                    <span>{cat}</span>
                    <span style={{ fontWeight: 600 }}>{count}</span>
                  </div>
                  <div style={{ background: "var(--color-surface-hover)", height: "8px", borderRadius: "4px", overflow: "hidden" }}>
                    <div
                      style={{
                        width: `${pct}%`,
                        height: "100%",
                        background: "var(--color-success-600)",
                        borderRadius: "4px",
                        transition: "width 0.3s ease",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Priority Distribution */}
        <div className="card">
          <h2 style={{ fontSize: "1.125rem", fontWeight: 600, marginBottom: "1rem" }}>
            Priority Distribution
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            {Object.entries(data.by_priority).map(([prio, count]) => (
              <div key={prio} style={{ padding: "0.875rem", borderRadius: "8px", background: "var(--color-surface-hover)", border: "1px solid var(--color-border)" }}>
                <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>{prio}</div>
                <div style={{ fontSize: "1.5rem", fontWeight: 700 }}>{count}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Status Distribution */}
        <div className="card">
          <h2 style={{ fontSize: "1.125rem", fontWeight: 600, marginBottom: "1rem" }}>
            Status Breakdown
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            {Object.entries(data.by_status).map(([st, count]) => (
              <div key={st} style={{ padding: "0.875rem", borderRadius: "8px", background: "var(--color-surface-hover)", border: "1px solid var(--color-border)" }}>
                <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>{st.replace("_", " ")}</div>
                <div style={{ fontSize: "1.5rem", fontWeight: 700 }}>{count}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
