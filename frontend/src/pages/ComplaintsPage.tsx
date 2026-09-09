import { useEffect, useState } from "react";
import { fetchComplaints } from "../services/api";
import type { Complaint, ComplaintFilters, Page, User } from "../types";
import {
  IconSearch,
  IconPlus,
  IconInbox,
  IconAlertCircle,
} from "../components/Icons";

interface ComplaintsPageProps {
  user: User | null;
  onNavigate: (page: Page) => void;
  onSelectComplaint: (id: number) => void;
}

const CATEGORIES = [
  "IT / Network",
  "IT / Equipment",
  "Maintenance",
  "Hostel",
  "Administration",
  "Academic",
  "Security",
  "Other",
];

const DEPARTMENTS = [
  "IT Support",
  "Facilities",
  "Hostel Administration",
  "Academic Office",
  "Administration",
  "Security",
  "General Support",
];

const STATUSES = ["OPEN", "REVIEWING", "ASSIGNED", "IN_PROGRESS", "RESOLVED", "CLOSED"];
const PRIORITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

export function ComplaintsPage({ user, onNavigate, onSelectComplaint }: ComplaintsPageProps) {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = user?.role === "ADMIN";

  const [filters, setFilters] = useState<ComplaintFilters>({
    status: "",
    priority: "",
    category: "",
    department: "",
    search: "",
  });

  const loadComplaints = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchComplaints(filters);
      setComplaints(data);
    } catch (err: any) {
      setError(err.message ?? "Failed to load complaints list");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, [filters.status, filters.priority, filters.category, filters.department, user]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadComplaints();
  };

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
    <div className="complaints-container">
      {/* Header */}
      <header className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <div>
          <h1 className="page-title">{isAdmin ? "Campus Complaint Register" : "My Complaints"}</h1>
          <p className="page-subtitle">
            {isAdmin
              ? "Manage, filter, and track student complaints across all campus departments."
              : "Track all your submitted issues, check status updates, and view audit timelines."}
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

      {/* Filter Bar */}
      <div className="card" style={{ padding: "1.25rem", marginBottom: "1.5rem" }}>
        <form onSubmit={handleSearchSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {/* Search Row */}
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            <div style={{ position: "relative", flex: 1, minWidth: "240px" }}>
              <input
                type="text"
                className="form-input"
                placeholder="Search reference #, title, description, or location..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                style={{ paddingLeft: "2.25rem", width: "100%" }}
              />
              <IconSearch
                size={16}
                style={{
                  position: "absolute",
                  left: "0.75rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--color-text-muted)",
                }}
              />
            </div>
            <button type="submit" className="btn btn-secondary">
              Search
            </button>
            {(filters.status || filters.priority || filters.category || filters.department || filters.search) && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() =>
                  setFilters({ status: "", priority: "", category: "", department: "", search: "" })
                }
              >
                Clear Filters
              </button>
            )}
          </div>

          {/* Select Filters Row */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: "0.75rem" }}>
            <div>
              <label style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--color-text-muted)", display: "block", marginBottom: "0.25rem" }}>
                Status
              </label>
              <select
                className="form-select"
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              >
                <option value="">All Statuses</option>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s.replace("_", " ")}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--color-text-muted)", display: "block", marginBottom: "0.25rem" }}>
                Priority
              </label>
              <select
                className="form-select"
                value={filters.priority}
                onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
              >
                <option value="">All Priorities</option>
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--color-text-muted)", display: "block", marginBottom: "0.25rem" }}>
                Department
              </label>
              <select
                className="form-select"
                value={filters.department}
                onChange={(e) => setFilters({ ...filters, department: e.target.value })}
              >
                <option value="">All Departments</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--color-text-muted)", display: "block", marginBottom: "0.25rem" }}>
                Category
              </label>
              <select
                className="form-select"
                value={filters.category}
                onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              >
                <option value="">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </form>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: "1.5rem" }}>
          <IconAlertCircle size={18} />
          <span>{error}</span>
          <button className="btn btn-secondary btn-sm" onClick={loadComplaints} style={{ marginLeft: "auto" }}>
            Retry
          </button>
        </div>
      )}

      {/* Complaints Table */}
      <div className="card">
        {loading ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "var(--color-text-muted)" }}>
            Loading complaints...
          </div>
        ) : complaints.length === 0 ? (
          <div style={{ padding: "3rem 1.5rem", textAlign: "center", color: "var(--color-text-muted)" }}>
            <IconInbox size={40} style={{ margin: "0 auto 1rem", opacity: 0.5 }} />
            <h3 style={{ fontSize: "1.125rem", fontWeight: 600, marginBottom: "0.5rem", color: "var(--color-text)" }}>
              No Complaints Found
            </h3>
            <p style={{ fontSize: "0.875rem" }}>
              {isAdmin
                ? "No complaint matches the selected filter criteria."
                : "You haven't submitted any complaints matching this filter."}
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Ref #</th>
                  <th>Title & Location</th>
                  <th>Category</th>
                  <th>Department</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => onSelectComplaint(item.id)}
                    style={{ cursor: "pointer" }}
                  >
                    <td style={{ fontWeight: 600, fontFamily: "var(--font-mono, monospace)" }}>
                      {item.ref_number}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: "var(--color-text)" }}>{item.title}</div>
                      <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>
                        {item.location}
                      </div>
                    </td>
                    <td>{item.category}</td>
                    <td>{item.department}</td>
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
                    <td style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)" }}>
                      {new Date(item.created_at).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectComplaint(item.id);
                        }}
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
