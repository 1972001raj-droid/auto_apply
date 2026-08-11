// ─── Application Record ───────────────────────────────────────────────────────

export interface FollowUp {
  id: string;
  applicationId: string;
  dueDate: string;          // ISO 8601
  label: string;            // e.g. "5-day follow-up"
  notes: string;
  completed: boolean;
  completedAt?: string;
  alarmId?: string;         // chrome.alarms name
}

export interface TimelineEvent {
  id: string;
  applicationId: string;
  timestamp: string;        // ISO 8601
  event: string;            // Human-readable description
  fromStatus?: string;
  toStatus?: string;
}

export interface ApplicationRecord {
  id: string;
  jobId: string;
  status: import('./job').JobStatus;
  applicationPackId?: string;
  resumeVersionId?: string;

  // Key dates
  savedAt: string;
  appliedAt?: string;
  interviewAt?: string;
  decisionAt?: string;

  // Follow-ups
  followUps: FollowUp[];

  // Notes & history
  notes: string;
  timeline: TimelineEvent[];

  createdAt: string;
  updatedAt: string;
}

// ─── Dashboard Stats ──────────────────────────────────────────────────────────

export interface DashboardStats {
  totalImported: number;
  bestMatches: number;        // Score >= 70
  preparing: number;
  readyToApply: number;
  applied: number;
  interviews: number;
  offers: number;
  rejected: number;
  followUpsDue: number;       // Follow-ups due within 2 days
  followUpsOverdue: number;
}

// ─── Import Result ────────────────────────────────────────────────────────────

export interface ImportResult {
  imported: number;
  skipped: number;
  errors: Array<{ row: number; reason: string }>;
  duplicates: Array<{ url: string; title: string }>;
}

// ─── Settings ────────────────────────────────────────────────────────────────

export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  aiApiEnabled: boolean;
  aiApiKey?: string;          // Stored encrypted; only used if aiApiEnabled
  aiApiProvider?: 'gemini' | 'openai';
  aiApiModel?: string;
  defaultScoringWeights: import('./job').ScoringWeights;
  notifications: boolean;
  version: string;
}
