import { create } from 'zustand';
import { db } from '@/db/schema';
import type {
  NaukriJob,
  JobStatus,
  ScoringWeights,
  MatchScore,
} from '@/types/job';
import type { ImportResult } from '@/types/application';
import { computeMatchScore, parseJobCsv } from '@/scoring/matchScore';
import type { UserProfile } from '@/types/profile';
import { nanoid } from '@/utils/nanoid';

interface JobStore {
  jobs: NaukriJob[];
  loading: boolean;
  error: string | null;

  // CRUD
  loadJobs: () => Promise<void>;
  addJob: (job: Omit<NaukriJob, 'id' | 'importedAt' | 'updatedAt'>) => Promise<NaukriJob>;
  updateJob: (id: string, updates: Partial<NaukriJob>) => Promise<void>;
  deleteJob: (id: string) => Promise<void>;
  updateStatus: (id: string, status: JobStatus) => Promise<void>;

  // Import
  importFromCsv: (csvText: string) => Promise<ImportResult>;
  addFromCurrentTab: (url: string, title: string) => Promise<NaukriJob>;

  // Scoring
  rescoreAll: (profile: UserProfile, weights: ScoringWeights) => Promise<void>;
  rescoreJob: (jobId: string, profile: UserProfile, weights: ScoringWeights) => Promise<MatchScore>;

  clearError: () => void;
}

export const useJobStore = create<JobStore>((set, get) => ({
  jobs: [],
  loading: false,
  error: null,

  loadJobs: async () => {
    set({ loading: true, error: null });
    try {
      const jobs = await db.jobs.orderBy('importedAt').reverse().toArray();
      set({ jobs, loading: false });
    } catch (e) {
      set({ error: String(e), loading: false });
    }
  },

  addJob: async (jobData) => {
    const now = new Date().toISOString();
    const job: NaukriJob = {
      ...jobData,
      id: nanoid(),
      importedAt: now,
      updatedAt: now,
    };

    // Duplicate detection: same URL OR same company+title
    const existing = get().jobs.find(
      (j) =>
        j.url === job.url ||
        (j.company.toLowerCase() === job.company.toLowerCase() &&
          j.title.toLowerCase() === job.title.toLowerCase()),
    );
    if (existing) {
      throw new Error(
        `Duplicate job: "${job.title}" at ${job.company} already exists.`,
      );
    }

    await db.jobs.put(job);
    set((state) => ({ jobs: [job, ...state.jobs] }));
    return job;
  },

  updateJob: async (id, updates) => {
    const now = new Date().toISOString();
    await db.jobs.update(id, { ...updates, updatedAt: now });
    set((state) => ({
      jobs: state.jobs.map((j) =>
        j.id === id ? { ...j, ...updates, updatedAt: now } : j,
      ),
    }));
  },

  deleteJob: async (id) => {
    await db.jobs.delete(id);
    set((state) => ({ jobs: state.jobs.filter((j) => j.id !== id) }));
  },

  updateStatus: async (id, status) => {
    const now = new Date().toISOString();
    await db.jobs.update(id, { status, updatedAt: now });
    set((state) => ({
      jobs: state.jobs.map((j) =>
        j.id === id ? { ...j, status, updatedAt: now } : j,
      ),
    }));
  },

  importFromCsv: async (csvText) => {
    return parseJobCsv(csvText, get().jobs, get().addJob);
  },

  addFromCurrentTab: async (url, title) => {
    return get().addJob({
      title,
      company: '',
      url,
      description: '',
      location: '',
      workMode: 'On-site',
      requiredSkills: [],
      employmentType: 'Full-time',
      notes: '',
      status: 'Saved',
      source: 'tab',
    });
  },

  rescoreAll: async (profile, weights) => {
    const jobs = get().jobs;
    const updates = jobs.map((job) => {
      const matchScore = computeMatchScore(job, profile, weights);
      return { ...job, matchScore, updatedAt: new Date().toISOString() };
    });

    await db.transaction('rw', db.jobs, async () => {
      for (const job of updates) {
        await db.jobs.put(job);
      }
    });

    set({ jobs: updates });
  },

  rescoreJob: async (jobId, profile, weights) => {
    const job = get().jobs.find((j) => j.id === jobId);
    if (!job) throw new Error('Job not found');

    const matchScore = computeMatchScore(job, profile, weights);
    await get().updateJob(jobId, { matchScore });
    return matchScore;
  },

  clearError: () => set({ error: null }),
}));
