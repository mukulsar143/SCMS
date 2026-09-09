import { useEffect, useState } from "react";
import { fetchComplaintDetail, updateComplaint } from "../services/api";
import type { Complaint, ComplaintPriority, ComplaintStatus, Page, User } from "../types";
import {
  IconArrowLeft,
  IconBrain,
  IconAlertCircle,
  IconCheckCircle,
} from "../components/Icons";

interface ComplaintDetailPageProps {
  user: User | null;
  complaintId: number;
  onNavigate: (page: Page) => void;
  onSelectComplaint: (id: number) => void;
}

const DEPARTMENTS = [
  "IT Support",
  "Facilities",
  "Hostel Administration",
  "Academic Office",
  "Administration",
  "Security",
  "General Support",
];

const STATUSES: ComplaintStatus[] = [
  "OPEN",
  "REVIEWING",
  "ASSIGNED",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
];

const PRIORITIES: ComplaintPriority[] = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

export function ComplaintDetailPage({
  user,
  complaintId,
  onNavigate,
  onSelectComplaint,
}: ComplaintDetailPageProps) {
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = user?.role === "ADMIN";

  // Admin form state
  const [selectedDept, setSelectedDept] = useState<string>("");
  const [selectedPriority, setSelectedPriority] = useState<ComplaintPriority>("LOW");
  const [selectedStatus, setSelectedStatus] = useState<ComplaintStatus>("OPEN");
  const [updating, setUpdating] = useState<boolean>(false);
  const [updateMsg, setUpdateMsg] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchComplaintDetail(complaintId);
      setComplaint(data);
      setSelectedDept(data.department);
      setSelectedPriority(data.priority);
      setSelectedStatus(data.status);
    } catch (err: any) {
      setError(err.message ?? "Failed to load complaint details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [complaintId, user]);

  const handleUpdate = async () => {
    if (!complaint || !isAdmin) return;
    setUpdating(true);
    setUpdateMsg(null);
    setError(null);

    try {
      const updated = await updateComplaint(complaint.id, {
        department: selectedDept,
        priority: selectedPriority,
        status: selectedStatus,
      });
      setComplaint(updated);
      setUpdateMsg("Complaint updated successfully.");
      setTimeout(() => setUpdateMsg(null), 3000);
    } catch (err: any) {
      setError(err.message ?? "Failed to update complaint.");
    } finally {
      setUpdating(false);
    }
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

  if (loading) {
    return (
      <div style={{ padding: "3rem", textAlign: "center", color: "var(--color-text-muted)" }}>
        Loading complaint details...
      </div>
    );
  }

  if (error && !complaint) {
    return (
      <div>
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => onNavigate("complaints")}
          style={{ marginBottom: "1rem" }}
        >
          <IconArrowLeft size={16} /> Back to Register
        </button>
        <div className="alert alert-error">
          <IconAlertCircle size={18} />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  if (!complaint) return null;

  return (
    <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
      {/* Navigation & Header */}
      <button
        className="btn btn-secondary btn-sm"
        onClick={() => onNavigate("complaints")}
        style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", marginBottom: "1rem" }}
      >
        <IconArrowLeft size={16} /> Back to Register
      </button>

      {updateMsg && (
        <div className="alert alert-success" style={{ marginBottom: "1rem" }}>
          <IconCheckCircle size={18} />
          <span>{updateMsg}</span>
        </div>
      )}

      {error && (
        <div className="alert alert-error" style={{ marginBottom: "1rem" }}>
          <IconAlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Main Header Banner */}
      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem", marginBottom: "1rem" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
              <span style={{ fontSize: "0.875rem", fontWeight: 700, fontFamily: "monospace", padding: "0.2rem 0.5rem", borderRadius: "4px", background: "var(--color-surface-hover)" }}>
                {complaint.ref_number}
              </span>
              <span className={getPriorityBadgeClass(complaint.priority)}>
                {complaint.priority} Priority
              </span>
              <span className={getStatusBadgeClass(complaint.status)}>
                {complaint.status.replace("_", " ")}
              </span>
            </div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 700, margin: 0 }}>{complaint.title}</h1>
            <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", marginTop: "0.25rem" }}>
              Location: <strong>{complaint.location}</strong> | Category: <strong>{complaint.category}</strong>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap", fontSize: "0.8125rem", color: "var(--color-text-muted)", borderTop: "1px solid var(--color-border)", paddingTop: "0.75rem" }}>
          <div>
            Submitted: <strong>{new Date(complaint.created_at).toLocaleString()}</strong>
          </div>
          <div>
            Department: <strong>{complaint.department}</strong>
          </div>
          {complaint.resolved_at && (
            <div style={{ color: "var(--color-success-600)" }}>
              Resolved: <strong>{new Date(complaint.resolved_at).toLocaleString()}</strong>
            </div>
          )}
        </div>
      </div>

      {/* Two Column Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "1.5rem" }}>
        {/* Left Column: Complaint Details & Timeline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {/* Description */}
          <div className="card">
            <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "0.75rem", margin: 0 }}>Description</h3>
            <p style={{ whiteSpace: "pre-wrap", lineHeight: 1.6, color: "var(--color-text)", fontSize: "0.9375rem", marginTop: "0.5rem" }}>
              {complaint.description}
            </p>

            {complaint.keywords && complaint.keywords.length > 0 && (
              <div style={{ marginTop: "1rem", paddingTop: "0.75rem", borderTop: "1px solid var(--color-border)" }}>
                <span style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", marginRight: "0.5rem" }}>
                  Extracted Keywords:
                </span>
                <div style={{ display: "inline-flex", gap: "0.35rem", flexWrap: "wrap" }}>
                  {complaint.keywords.map((kw, idx) => (
                    <span
                      key={idx}
                      style={{
                        fontSize: "0.75rem",
                        padding: "0.15rem 0.45rem",
                        borderRadius: "4px",
                        background: "var(--color-surface-hover)",
                        border: "1px solid var(--color-border)",
                      }}
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* AI Intelligence Analysis Card */}
          <div className="card" style={{ background: "rgba(59, 130, 246, 0.03)", borderColor: "rgba(59, 130, 246, 0.2)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
              <IconBrain size={20} style={{ color: "var(--color-primary-600)" }} />
              <h3 style={{ fontSize: "1rem", fontWeight: 600, margin: 0 }}>Local Intelligence Classification</h3>
            </div>
            <div style={{ fontSize: "0.875rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "0.75rem" }}>
              <div>
                <span className="text-muted" style={{ fontSize: "0.75rem" }}>Confidence Score:</span>
                <div style={{ fontWeight: 600, color: "var(--color-primary-600)" }}>
                  {Math.round(complaint.classification_confidence * 100)}%
                </div>
              </div>
              <div>
                <span className="text-muted" style={{ fontSize: "0.75rem" }}>Assigned Category:</span>
                <div style={{ fontWeight: 600 }}>{complaint.category}</div>
              </div>
            </div>
            <div style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)", fontStyle: "italic", background: "var(--color-surface)", padding: "0.6rem", borderRadius: "6px" }}>
              {complaint.classification_reason || "Automated keyword and rule evaluation."}
            </div>
          </div>

          {/* Timeline Events Stream */}
          <div className="card">
            <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "1rem", margin: 0 }}>Activity & Event Timeline</h3>
            {(!complaint.timeline_events || complaint.timeline_events.length === 0) ? (
              <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", marginTop: "0.5rem" }}>No timeline events recorded.</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "1rem" }}>
                {complaint.timeline_events.map((ev) => (
                  <div key={ev.id} style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start" }}>
                    <div style={{ background: "var(--color-primary-600)", width: "8px", height: "8px", borderRadius: "50%", marginTop: "0.4rem" }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontWeight: 600, fontSize: "0.8125rem", color: "var(--color-primary-600)" }}>
                          {ev.event_type}
                        </span>
                        <span style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>
                          {new Date(ev.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                      <div style={{ fontSize: "0.875rem", marginTop: "0.15rem" }}>{ev.message}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Admin Actions or Student Info */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {isAdmin ? (
            /* Admin Control Panel */
            <div className="card">
              <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "1rem", margin: 0 }}>Admin Management Actions</h3>

              <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "1rem" }}>
                <div>
                  <label style={{ fontSize: "0.75rem", fontWeight: 600, display: "block", marginBottom: "0.25rem" }}>
                    Assign Department
                  </label>
                  <select
                    className="form-select"
                    value={selectedDept}
                    onChange={(e) => setSelectedDept(e.target.value)}
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: "0.75rem", fontWeight: 600, display: "block", marginBottom: "0.25rem" }}>
                    Update Priority
                  </label>
                  <select
                    className="form-select"
                    value={selectedPriority}
                    onChange={(e) => setSelectedPriority(e.target.value as ComplaintPriority)}
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: "0.75rem", fontWeight: 600, display: "block", marginBottom: "0.25rem" }}>
                    Update Status
                  </label>
                  <select
                    className="form-select"
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value as ComplaintStatus)}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s.replace("_", " ")}</option>
                    ))}
                  </select>
                </div>

                <button
                  className="btn btn-primary"
                  onClick={handleUpdate}
                  disabled={updating}
                  style={{ marginTop: "0.5rem" }}
                >
                  {updating ? "Saving Changes..." : "Apply Updates"}
                </button>
              </div>
            </div>
          ) : (
            /* Student Read-Only Info Box */
            <div className="card" style={{ background: "var(--color-surface-hover)" }}>
              <h3 style={{ fontSize: "0.9375rem", fontWeight: 600, margin: 0, marginBottom: "0.5rem" }}>
                Student View
              </h3>
              <p style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)", margin: 0, lineHeight: 1.5 }}>
                Your complaint status and department assignment are managed by college administrators. You will see timeline updates here as your issue progresses.
              </p>
            </div>
          )}

          {/* Related / Duplicate Complaints */}
          {complaint.possible_duplicates && complaint.possible_duplicates.length > 0 && (
            <div className="card">
              <h3 style={{ fontSize: "1rem", fontWeight: 600, margin: 0, marginBottom: "0.75rem" }}>
                Possible Related Complaints
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                {complaint.possible_duplicates.map((dup) => (
                  <div
                    key={dup.complaint_id}
                    onClick={() => onSelectComplaint(dup.complaint_id)}
                    style={{
                      padding: "0.6rem",
                      borderRadius: "6px",
                      background: "var(--color-surface-hover)",
                      border: "1px solid var(--color-border)",
                      cursor: "pointer",
                    }}
                  >
                    <div style={{ fontSize: "0.8125rem", fontWeight: 600 }}>
                      [{dup.ref_number}] {dup.title}
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>
                      {dup.reason}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
