// ─── Job Status ──────────────────────────────────────────────────────────────

export type JobStatus =
  | 'Saved'
  | 'Preparing'
  | 'Ready to Apply'
  | 'Applied'
  | 'Interview'
  | 'Rejected'
  | 'Offer'
  | 'Archived';

// ─── Employment Type ─────────────────────────────────────────────────────────

export type EmploymentType =
  | 'Full-time'
  | 'Part-time'
  | 'Contract'
  | 'Internship'
  | 'Freelance'
  | 'Other';

export type WorkMode = 'On-site' | 'Remote' | 'Hybrid';

// ─── Scoring Weights ─────────────────────────────────────────────────────────

export interface ScoringWeights {
  jobTitle: number;        // 0–100 weight
  skills: number;
  experience: number;
  location: number;
  workMode: number;
  salary: number;
  industry: number;
  employmentType: number;
}

export const DEFAULT_SCORING_WEIGHTS: ScoringWeights = {
  jobTitle: 20,
  skills: 30,
  experience: 15,
  location: 10,
  workMode: 10,
  salary: 10,
  industry: 5,
  employmentType: 0,
};

// ─── Score Breakdown ─────────────────────────────────────────────────────────

export interface ScoreFieldResult {
  field: keyof ScoringWeights;
  label: string;
  rawScore: number;    // 0–100 field score before weight
  weightedScore: number;
  explanation: string;
}

export interface MatchScore {
  total: number;         // 0–100
  grade: 'Excellent' | 'Good' | 'Fair' | 'Poor';
  breakdown: ScoreFieldResult[];
  matchingSkills: string[];
  missingSkills: string[];
  qualificationGaps: string[];
  summary: string;
}

// ─── Naukri Job ───────────────────────────────────────────────────────────────

export interface NaukriJob {
  id: string;                        // UUID
  title: string;
  company: string;
  url: string;                       // Naukri job URL (canonical identifier)
  description: string;
  location: string;
  workMode: WorkMode;
  salaryMin?: number;                // INR LPA
  salaryMax?: number;
  experienceMin?: number;            // Years
  experienceMax?: number;
  requiredSkills: string[];
  industry?: string;
  employmentType: EmploymentType;
  deadline?: string;                 // ISO 8601 date string
  notes: string;

  // Computed fields
  status: JobStatus;
  matchScore?: MatchScore;
  applicationPackId?: string;

  // Metadata
  importedAt: string;               // ISO 8601
  updatedAt: string;
  source: 'manual' | 'csv' | 'tab'; // How it was added
}

// ─── CSV Row ─────────────────────────────────────────────────────────────────

export interface JobCsvRow {
  title: string;
  company: string;
  url: string;
  description?: string;
  location?: string;
  work_mode?: string;
  salary_min?: string;
  salary_max?: string;
  experience_min?: string;
  experience_max?: string;
  skills?: string;            // comma-separated
  industry?: string;
  employment_type?: string;
  deadline?: string;
  notes?: string;
}

// ─── Application Pack ─────────────────────────────────────────────────────────

export interface ApplicationPackItem {
  id: string;
  jobId: string;
  type:
    | 'resume_suggestion'
    | 'cover_letter'
    | 'question_answer'
    | 'match_explanation'
    | 'checklist';
  title: string;
  content: string;
  isDraft: boolean;           // Always true for AI-generated content
  userVerified: boolean;      // User must check this before applying
  createdAt: string;
  updatedAt: string;
}

export interface ApplicationPack {
  id: string;
  jobId: string;
  resumeVersionId?: string;
  items: ApplicationPackItem[];
  checklistCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}
