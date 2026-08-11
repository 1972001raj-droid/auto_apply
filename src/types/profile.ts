// ─── Work Experience ─────────────────────────────────────────────────────────

export interface WorkExperience {
  id: string;
  company: string;
  title: string;
  startDate: string;    // YYYY-MM
  endDate?: string;     // YYYY-MM or undefined if current
  isCurrent: boolean;
  description: string;
  skills: string[];
  industry?: string;
  location?: string;
}

// ─── Education ───────────────────────────────────────────────────────────────

export interface Education {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startYear: number;
  endYear?: number;
  grade?: string;
  activities?: string;
}

// ─── Certification ────────────────────────────────────────────────────────────

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  issueDate?: string;   // YYYY-MM
  expiryDate?: string;
  credentialId?: string;
  url?: string;
}

// ─── Resume ──────────────────────────────────────────────────────────────────

export interface Resume {
  id: string;
  name: string;           // e.g. "General", "Backend-focused"
  content: string;        // Full resume text (markdown)
  targetRoles: string[];
  targetSkills: string[];
  createdAt: string;
  updatedAt: string;
}

// ─── Saved Answer ─────────────────────────────────────────────────────────────

export interface SavedAnswer {
  id: string;
  question: string;
  answer: string;
  category: 'general' | 'behavioral' | 'technical' | 'salary' | 'notice';
  updatedAt: string;
}

// ─── User Preferences ────────────────────────────────────────────────────────

export interface UserPreferences {
  preferredLocations: string[];
  preferredWorkModes: string[];
  targetSalaryMin?: number;     // INR LPA
  targetSalaryMax?: number;
  targetExperienceYears?: number;
  preferredIndustries: string[];
  preferredEmploymentTypes: string[];
  excludedKeywords: string[];   // Job titles/companies to exclude
  noticePeriodDays?: number;
}

// ─── User Profile ─────────────────────────────────────────────────────────────

export interface UserProfile {
  id: string;             // Always 'primary'
  fullName: string;
  currentTitle: string;
  currentCompany?: string;
  email: string;
  phone?: string;
  location: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  totalExperienceYears: number;
  primarySkills: string[];
  secondarySkills: string[];
  certifications: Certification[];
  workExperience: WorkExperience[];
  education: Education[];
  resumes: Resume[];
  savedAnswers: SavedAnswer[];
  preferences: UserPreferences;
  createdAt: string;
  updatedAt: string;
}

// ─── Vault Meta (stored unencrypted) ─────────────────────────────────────────

export interface VaultMeta {
  salt: string;           // Base64-encoded salt for PBKDF2
  iv: string;             // Base64-encoded IV for AES-GCM
  version: number;        // Schema version
  createdAt: string;
  updatedAt: string;
}
