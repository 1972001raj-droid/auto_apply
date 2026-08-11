import { describe, it, expect } from 'vitest';
import { computeMatchScore } from '../src/scoring/matchScore';
import type { NaukriJob } from '../src/types/job';
import type { UserProfile } from '../src/types/profile';
import { DEFAULT_SCORING_WEIGHTS } from '../src/types/job';

// ── Fixtures ──────────────────────────────────────────────────────────────────

const mockProfile: UserProfile = {
  id: 'primary',
  fullName: 'Priya Sharma',
  currentTitle: 'Senior Software Engineer',
  currentCompany: 'Infosys',
  email: 'priya@example.com',
  phone: '+91 9876543210',
  location: 'Bangalore',
  totalExperienceYears: 5,
  primarySkills: ['React', 'TypeScript', 'Node.js'],
  secondarySkills: ['Docker', 'AWS'],
  certifications: [],
  workExperience: [],
  education: [],
  resumes: [],
  savedAnswers: [],
  preferences: {
    preferredLocations: ['Bangalore', 'Remote'],
    preferredWorkModes: ['Remote', 'Hybrid'],
    preferredIndustries: ['IT Services', 'Product'],
    preferredEmploymentTypes: ['Full-time'],
    excludedKeywords: ['unpaid', 'commission'],
    targetSalaryMin: 15,
    targetSalaryMax: 30,
  },
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
};

const mockJob: NaukriJob = {
  id: 'job-1',
  title: 'Senior Software Engineer',
  company: 'TechCorp',
  url: 'https://www.naukri.com/job-listings-senior-software-engineer',
  description: 'We need a senior engineer with React and TypeScript skills.',
  location: 'Bangalore',
  workMode: 'Hybrid',
  salaryMin: 18,
  salaryMax: 25,
  experienceMin: 4,
  experienceMax: 8,
  requiredSkills: ['React', 'TypeScript', 'Node.js'],
  industry: 'IT Services',
  employmentType: 'Full-time',
  notes: '',
  status: 'Saved',
  source: 'manual',
  importedAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
};

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('computeMatchScore', () => {
  it('returns a score between 0 and 100', () => {
    const score = computeMatchScore(mockJob, mockProfile, DEFAULT_SCORING_WEIGHTS);
    expect(score.total).toBeGreaterThanOrEqual(0);
    expect(score.total).toBeLessThanOrEqual(100);
  });

  it('gives high score for perfect match', () => {
    const score = computeMatchScore(mockJob, mockProfile, DEFAULT_SCORING_WEIGHTS);
    expect(score.total).toBeGreaterThan(60);
  });

  it('assigns grade based on score', () => {
    const score = computeMatchScore(mockJob, mockProfile, DEFAULT_SCORING_WEIGHTS);
    expect(['Excellent', 'Good', 'Fair', 'Poor']).toContain(score.grade);
  });

  it('identifies matching skills correctly', () => {
    const score = computeMatchScore(mockJob, mockProfile, DEFAULT_SCORING_WEIGHTS);
    expect(score.matchingSkills).toContain('react');
    expect(score.matchingSkills).toContain('typescript');
    expect(score.matchingSkills).toContain('node.js');
  });

  it('returns 0 for excluded keyword jobs', () => {
    const excludedJob: NaukriJob = {
      ...mockJob,
      title: 'Sales Commission Role (unpaid probation)',
    };
    const score = computeMatchScore(excludedJob, mockProfile, DEFAULT_SCORING_WEIGHTS);
    expect(score.total).toBe(0);
    expect(score.grade).toBe('Poor');
  });

  it('penalizes insufficient experience', () => {
    const seniorJob: NaukriJob = { ...mockJob, experienceMin: 10 };
    const score = computeMatchScore(seniorJob, mockProfile, DEFAULT_SCORING_WEIGHTS);
    const expField = score.breakdown.find((b) => b.field === 'experience');
    expect(expField?.rawScore).toBeLessThan(100);
  });

  it('handles missing required skills', () => {
    const jobWithNewSkills: NaukriJob = {
      ...mockJob,
      requiredSkills: ['Rust', 'WebAssembly', 'Go'],
    };
    const score = computeMatchScore(jobWithNewSkills, mockProfile, DEFAULT_SCORING_WEIGHTS);
    expect(score.missingSkills.length).toBeGreaterThan(0);
    expect(score.matchingSkills.length).toBe(0);
  });

  it('handles job with no salary info gracefully', () => {
    const noSalaryJob: NaukriJob = { ...mockJob, salaryMin: undefined, salaryMax: undefined };
    const score = computeMatchScore(noSalaryJob, mockProfile, DEFAULT_SCORING_WEIGHTS);
    expect(score.total).toBeGreaterThan(0);
  });

  it('includes breakdown for all weight fields', () => {
    const score = computeMatchScore(mockJob, mockProfile, DEFAULT_SCORING_WEIGHTS);
    expect(score.breakdown.length).toBeGreaterThan(0);
    score.breakdown.forEach((field) => {
      expect(field.rawScore).toBeGreaterThanOrEqual(0);
      expect(field.rawScore).toBeLessThanOrEqual(100);
      expect(field.explanation).toBeTruthy();
    });
  });

  it('gives low score for wrong location', () => {
    const remoteJob: NaukriJob = { ...mockJob, location: 'Mumbai', workMode: 'On-site' };
    const score = computeMatchScore(remoteJob, mockProfile, DEFAULT_SCORING_WEIGHTS);
    const locField = score.breakdown.find((b) => b.field === 'location');
    expect(locField?.rawScore).toBeLessThan(80);
  });

  it('handles zero-weight fields', () => {
    const zeroWeights = { ...DEFAULT_SCORING_WEIGHTS, industry: 0, employmentType: 0 };
    const score = computeMatchScore(mockJob, mockProfile, zeroWeights);
    expect(score.total).toBeGreaterThanOrEqual(0);
    expect(score.total).toBeLessThanOrEqual(100);
  });
});
