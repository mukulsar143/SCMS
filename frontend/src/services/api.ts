/**
 * API service layer
 * All backend communication goes through this module.
 * Automatically attaches Authorization header if token is stored in localStorage.
 */

import type {
  AnalysisResult,
  AnalyticsData,
  Complaint,
  ComplaintCreateInput,
  ComplaintCreateResponse,
  ComplaintFilters,
  ComplaintUpdateInput,
  DashboardStats,
  TimelineEvent,
  TokenResponse,
  User,
} from "../types";

const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000").replace(/\/+$/, "");
const TOKEN_KEY = "scms_token";

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

function getAuthHeaders(customHeaders: Record<string, string> = {}): Record<string, string> {
  const token = getStoredToken();
  const headers: Record<string, string> = { ...customHeaders };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

export interface HealthData {
  status: string;
  database: string;
  version: string;
  timestamp: string;
}

export async function fetchHealth(): Promise<HealthData> {
  const res = await fetch(`${BASE_URL}/api/health`);
  if (!res.ok) {
    throw new Error(`Health check failed: ${res.status}`);
  }
  return res.json() as Promise<HealthData>;
}

// ---------------------------------------------------------------------------
// Authentication API
// ---------------------------------------------------------------------------
export async function loginApi(email: string, password: string): Promise<TokenResponse> {
  const res = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail ?? "Invalid login credentials");
  }
  const data = (await res.json()) as TokenResponse;
  setStoredToken(data.access_token);
  return data;
}

export async function registerApi(name: string, email: string, password: string): Promise<User> {
  const res = await fetch(`${BASE_URL}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail ?? "Registration failed");
  }
  return res.json() as Promise<User>;
}

export async function fetchCurrentUserApi(): Promise<User> {
  const res = await fetch(`${BASE_URL}/api/auth/me`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    if (res.status === 401) {
      setStoredToken(null);
    }
    throw new Error(`Authentication session expired`);
  }
  return res.json() as Promise<User>;
}

export async function logoutApi(): Promise<void> {
  await fetch(`${BASE_URL}/api/auth/logout`, {
    method: "POST",
    headers: getAuthHeaders(),
  }).catch(() => {});
  setStoredToken(null);
}

// ---------------------------------------------------------------------------
// Complaints API
// ---------------------------------------------------------------------------
export async function fetchComplaints(filters?: ComplaintFilters): Promise<Complaint[]> {
  const params = new URLSearchParams();
  if (filters) {
    if (filters.status) params.append("status", filters.status);
    if (filters.priority) params.append("priority", filters.priority);
    if (filters.category) params.append("category", filters.category);
    if (filters.department) params.append("department", filters.department);
    if (filters.search) params.append("search", filters.search);
  }

  const url = `${BASE_URL}/api/complaints${params.toString() ? `?${params.toString()}` : ""}`;
  const res = await fetch(url, { headers: getAuthHeaders() });
  if (!res.ok) {
    throw new Error(`Failed to fetch complaints: ${res.statusText}`);
  }
  return res.json() as Promise<Complaint[]>;
}

export async function fetchComplaintDetail(id: number): Promise<Complaint> {
  const res = await fetch(`${BASE_URL}/api/complaints/${id}`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    if (res.status === 403) {
      throw new Error("You do not have permission to view this complaint.");
    }
    throw new Error(`Complaint not found (ID: ${id})`);
  }
  return res.json() as Promise<Complaint>;
}

export async function createComplaint(payload: ComplaintCreateInput): Promise<ComplaintCreateResponse> {
  const res = await fetch(`${BASE_URL}/api/complaints`, {
    method: "POST",
    headers: getAuthHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail ?? `Failed to create complaint: ${res.statusText}`);
  }
  return res.json() as Promise<ComplaintCreateResponse>;
}

export async function previewAnalysis(payload: ComplaintCreateInput): Promise<AnalysisResult> {
  const res = await fetch(`${BASE_URL}/api/complaints/analyze-preview`, {
    method: "POST",
    headers: getAuthHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`Failed to analyze complaint text`);
  }
  return res.json() as Promise<AnalysisResult>;
}

export async function updateComplaint(id: number, payload: ComplaintUpdateInput): Promise<Complaint> {
  const res = await fetch(`${BASE_URL}/api/complaints/${id}`, {
    method: "PATCH",
    headers: getAuthHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail ?? `Failed to update complaint: ${res.statusText}`);
  }
  return res.json() as Promise<Complaint>;
}

export async function fetchTimeline(id: number): Promise<TimelineEvent[]> {
  const res = await fetch(`${BASE_URL}/api/complaints/${id}/timeline`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch timeline for complaint ${id}`);
  }
  return res.json() as Promise<TimelineEvent[]>;
}

// ---------------------------------------------------------------------------
// Dashboard & Analytics API
// ---------------------------------------------------------------------------
export async function fetchDashboardStats(): Promise<DashboardStats> {
  const res = await fetch(`${BASE_URL}/api/dashboard/stats`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch dashboard stats`);
  }
  return res.json() as Promise<DashboardStats>;
}

export async function fetchRecentComplaints(): Promise<Complaint[]> {
  const res = await fetch(`${BASE_URL}/api/dashboard/recent`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch recent complaints`);
  }
  return res.json() as Promise<Complaint[]>;
}

export async function fetchHighPriorityComplaints(): Promise<Complaint[]> {
  const res = await fetch(`${BASE_URL}/api/dashboard/high-priority`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch high-priority complaints`);
  }
  return res.json() as Promise<Complaint[]>;
}

export async function fetchAnalytics(): Promise<AnalyticsData> {
  const res = await fetch(`${BASE_URL}/api/analytics`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    if (res.status === 403) {
      throw new Error("Administrator access required for analytics.");
    }
    throw new Error(`Failed to fetch analytics data`);
  }
  return res.json() as Promise<AnalyticsData>;
}

export async function triggerSeed(): Promise<{ status: string; seeded_count: number; message: string }> {
  const res = await fetch(`${BASE_URL}/api/seed`, {
    method: "POST",
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    throw new Error(`Failed to trigger database seed`);
  }
  return res.json();
}
