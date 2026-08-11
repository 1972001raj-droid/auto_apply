// Re-export DEFAULT_SCORING_WEIGHTS from this module so it can be imported from '@/types/job'
export type {
  NaukriJob,
  JobStatus,
  EmploymentType,
  WorkMode,
  ScoringWeights,
  ScoreFieldResult,
  MatchScore,
  JobCsvRow,
  ApplicationPackItem,
  ApplicationPack,
} from './job';

export { DEFAULT_SCORING_WEIGHTS } from './job';

export type {
  WorkExperience,
  Education,
  Certification,
  Resume,
  SavedAnswer,
  UserPreferences,
  UserProfile,
  VaultMeta,
} from './profile';

export type {
  FollowUp,
  TimelineEvent,
  ApplicationRecord,
  DashboardStats,
  ImportResult,
  AppSettings,
} from './application';
