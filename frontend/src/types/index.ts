/**
 * Shared TypeScript types for Smart Complaint Management System.
 */

export type Page =
  | "login"
  | "register"
  | "dashboard"
  | "complaints"
  | "complaint-detail"
  | "new-complaint"
  | "analytics"
  | "settings";

export type Theme = "light" | "dark" | "system";

export type UserRole = "STUDENT" | "ADMIN";

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface NavItem {
  id: Page;
  label: string;
  section?: string;
  badge?: string | number;
}

export type ComplaintStatus =
  | "OPEN"
  | "REVIEWING"
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "CLOSED";

export type ComplaintPriority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface TimelineEvent {
  id: number;
  complaint_id: number;
  event_type: string;
  message: string;
  created_at: string;
}

export interface DuplicateMatch {
  complaint_id: number;
  ref_number: string;
  title: string;
  location: string;
  status: ComplaintStatus;
  similarity_score: number;
  reason: string;
}

export interface AnalysisResult {
  category: string;
  priority: ComplaintPriority;
  department: string;
  keywords: string[];
  confidence: number;
  reason: string;
}

export interface Complaint {
  id: number;
  ref_number: string;
  title: string;
  description: string;
  location: string;
  category: string;
  priority: ComplaintPriority;
  department: string;
  status: ComplaintStatus;
  classification_confidence: number;
  classification_reason: string;
  keywords: string[];
  created_at: string;
  updated_at: string;
  resolved_at?: string | null;
  timeline_events?: TimelineEvent[];
  possible_duplicates?: DuplicateMatch[];
}

export interface ComplaintCreateInput {
  title: string;
  description: string;
  location: string;
}

export interface ComplaintCreateResponse {
  complaint: Complaint;
  analysis: AnalysisResult;
  possible_duplicates: DuplicateMatch[];
}

export interface ComplaintUpdateInput {
  status?: ComplaintStatus;
  priority?: ComplaintPriority;
  department?: string;
}

export interface ComplaintFilters {
  status?: string;
  priority?: string;
  category?: string;
  department?: string;
  search?: string;
}

export interface DashboardStats {
  total_complaints: number;
  open_complaints: number;
  in_progress_complaints: number;
  resolved_complaints: number;
  high_priority_count: number;
  resolution_rate_percent: number;
}

export interface MonthlyTrendPoint {
  month: string;
  count: number;
}

export interface AnalyticsData {
  total_complaints: number;
  resolution_rate_percent: number;
  avg_resolution_hours: number;
  by_department: Record<string, number>;
  by_category: Record<string, number>;
  by_priority: Record<string, number>;
  by_status: Record<string, number>;
  monthly_trend: MonthlyTrendPoint[];
}
