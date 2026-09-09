import { useState } from "react";
import { createComplaint, previewAnalysis } from "../services/api";
import type { AnalysisResult, DuplicateMatch, Page } from "../types";
import {
  IconBrain,
  IconAlertCircle,
  IconCheckCircle,
  IconArrowLeft,
} from "../components/Icons";

interface NewComplaintPageProps {
  onNavigate: (page: Page) => void;
  onSelectComplaint: (id: number) => void;
}

export function NewComplaintPage({ onNavigate, onSelectComplaint }: NewComplaintPageProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [duplicates, setDuplicates] = useState<DuplicateMatch[]>([]);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handlePreview = async () => {
    if (title.trim().length < 3 || description.trim().length < 5 || location.trim().length < 2) {
      return;
    }
    try {
      const res = await previewAnalysis({ title, description, location });
      setAnalysisResult(res);
    } catch {
      // ignore preview errors
    }
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    handlePreview();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ title: true, description: true, location: true });

    if (!title.trim() || !description.trim() || !location.trim()) {
      setError("Please complete all required fields correctly.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const resp = await createComplaint({
        title: title.trim(),
        description: description.trim(),
        location: location.trim(),
      });

      setAnalysisResult(resp.analysis);
      setDuplicates(resp.possible_duplicates);
      setSubmittedRef(resp.complaint.ref_number);
    } catch (err: any) {
      setError(err.message ?? "Failed to submit complaint.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto" }}>
      {/* Back button */}
      <button
        className="btn btn-secondary btn-sm"
        onClick={() => onNavigate("complaints")}
        style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", marginBottom: "1rem" }}
      >
        <IconArrowLeft size={16} /> Back to Complaints
      </button>

      <header className="page-header" style={{ marginBottom: "1.5rem" }}>
        <h1 className="page-title">Submit New Complaint</h1>
        <p className="page-subtitle">
          Describe the issue clearly. The local classification engine will analyze your inputs and route the ticket to the right department.
        </p>
      </header>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: "1.5rem" }}>
          <IconAlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {submittedRef ? (
        /* Submission Success Summary Card */
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <div className="card" style={{ borderColor: "var(--color-success-600)", background: "rgba(16, 185, 129, 0.05)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.75rem" }}>
              <IconCheckCircle size={28} style={{ color: "var(--color-success-600)" }} />
              <div>
                <h2 style={{ fontSize: "1.25rem", fontWeight: 700, margin: 0 }}>Complaint Submitted</h2>
                <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
                  Reference Number: <strong style={{ fontFamily: "monospace", color: "var(--color-text)" }}>{submittedRef}</strong>
                </div>
              </div>
            </div>
            <p style={{ fontSize: "0.875rem", lineHeight: 1.5, margin: 0 }}>
              Your complaint has been successfully registered and routed to the assigned college department.
            </p>
          </div>

          {/* AI Analysis Summary Card */}
          {analysisResult && (
            <div className="card">
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
                <IconBrain size={20} style={{ color: "var(--color-primary-600)" }} />
                <h3 style={{ fontSize: "1.125rem", fontWeight: 600, margin: 0 }}>Local Intelligent Analysis</h3>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: "1rem", marginBottom: "1rem" }}>
                <div style={{ padding: "0.75rem", background: "var(--color-surface-hover)", borderRadius: "6px", border: "1px solid var(--color-border)" }}>
                  <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>Category</div>
                  <div style={{ fontWeight: 600, fontSize: "1rem", color: "var(--color-primary-600)" }}>
                    {analysisResult.category}
                  </div>
                </div>

                <div style={{ padding: "0.75rem", background: "var(--color-surface-hover)", borderRadius: "6px", border: "1px solid var(--color-border)" }}>
                  <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>Department</div>
                  <div style={{ fontWeight: 600, fontSize: "1rem" }}>{analysisResult.department}</div>
                </div>

                <div style={{ padding: "0.75rem", background: "var(--color-surface-hover)", borderRadius: "6px", border: "1px solid var(--color-border)" }}>
                  <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>Priority</div>
                  <div style={{ fontWeight: 600, fontSize: "1rem" }}>{analysisResult.priority}</div>
                </div>

                <div style={{ padding: "0.75rem", background: "var(--color-surface-hover)", borderRadius: "6px", border: "1px solid var(--color-border)" }}>
                  <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>Confidence Score</div>
                  <div style={{ fontWeight: 600, fontSize: "1rem", color: "var(--color-success-600)" }}>
                    {Math.round(analysisResult.confidence * 100)}%
                  </div>
                </div>
              </div>

              <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", fontStyle: "italic", background: "var(--color-surface-hover)", padding: "0.75rem", borderRadius: "6px", border: "1px solid var(--color-border)" }}>
                <strong style={{ fontStyle: "normal" }}>Why this classification? </strong>
                {analysisResult.reason}
              </div>
            </div>
          )}

          {/* Possible Duplicates Warning */}
          {duplicates.length > 0 && (
            <div className="card" style={{ borderColor: "var(--color-warning-600)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem", color: "var(--color-warning-600)" }}>
                <IconAlertCircle size={20} />
                <h3 style={{ fontSize: "1rem", fontWeight: 600, margin: 0 }}>Possible Related Complaints</h3>
              </div>
              <p style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)", marginBottom: "1rem" }}>
                Similar complaints were recently logged. You can inspect existing records below:
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                {duplicates.map((dup) => (
                  <div
                    key={dup.complaint_id}
                    onClick={() => onSelectComplaint(dup.complaint_id)}
                    style={{
                      padding: "0.75rem",
                      borderRadius: "6px",
                      background: "var(--color-surface-hover)",
                      border: "1px solid var(--color-border)",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      cursor: "pointer",
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: "0.875rem" }}>
                        [{dup.ref_number}] {dup.title}
                      </div>
                      <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>
                        {dup.reason}
                      </div>
                    </div>
                    <button className="btn btn-secondary btn-sm">Inspect</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ display: "flex", gap: "1rem" }}>
            <button className="btn btn-primary" onClick={() => onNavigate("complaints")}>
              View My Complaints
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => {
                setSubmittedRef(null);
                setTitle("");
                setDescription("");
                setLocation("");
                setTouched({});
                setAnalysisResult(null);
                setDuplicates([]);
              }}
            >
              Submit Another Complaint
            </button>
          </div>
        </div>
      ) : (
        /* Form Card */
        <div className="card">
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column" }}>
            {/* Title */}
            <div className="form-field">
              <label className="form-label">
                Complaint Title <span className="form-required">*</span>
              </label>
              <input
                type="text"
                className={`form-input${touched.title && !title.trim() ? " error" : ""}`}
                placeholder="e.g. Wi-Fi connection unavailable in Computer Lab 2"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={() => handleBlur("title")}
                required
              />
              <span className="form-helper">Concise summary of the problem</span>
              {touched.title && !title.trim() && (
                <span className="form-error-msg">Title is required.</span>
              )}
            </div>

            {/* Description */}
            <div className="form-field">
              <label className="form-label">
                Detailed Description <span className="form-required">*</span>
              </label>
              <textarea
                className={`form-textarea${touched.description && !description.trim() ? " error" : ""}`}
                placeholder="Describe what happened, error symptoms, affected equipment, or when the issue started..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                onBlur={() => handleBlur("description")}
                required
              />
              <span className="form-helper">Provide full details to help the rule classifier and technicians</span>
              {touched.description && !description.trim() && (
                <span className="form-error-msg">Description is required.</span>
              )}
            </div>

            {/* Location */}
            <div className="form-field">
              <label className="form-label">
                Location / Room / Building <span className="form-required">*</span>
              </label>
              <input
                type="text"
                className={`form-input${touched.location && !location.trim() ? " error" : ""}`}
                placeholder="e.g. Computer Lab 2, Academic Block Room 302, or Hostel Block B"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                onBlur={() => handleBlur("location")}
                required
              />
              <span className="form-helper">Specific campus location for physical inspection</span>
              {touched.location && !location.trim() && (
                <span className="form-error-msg">Location is required.</span>
              )}
            </div>

            {/* Analysis Live Preview */}
            {analysisResult && (
              <div style={{ padding: "0.875rem", borderRadius: "6px", background: "var(--color-surface-hover)", border: "1px solid var(--color-border)", marginBottom: "1rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.35rem" }}>
                  <IconBrain size={16} style={{ color: "var(--color-primary-600)" }} />
                  <span style={{ fontSize: "0.8125rem", fontWeight: 600 }}>Live Classifier Preview:</span>
                </div>
                <div style={{ fontSize: "0.8125rem", display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                  <span>Category: <strong>{analysisResult.category}</strong></span>
                  <span>Dept: <strong>{analysisResult.department}</strong></span>
                  <span>Priority: <strong>{analysisResult.priority}</strong></span>
                </div>
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "0.5rem" }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onNavigate("complaints")}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
                style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}
              >
                {submitting ? "Analyzing & Submitting..." : "Submit Complaint"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
