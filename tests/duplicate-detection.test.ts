import { describe, it, expect } from 'vitest';
import type { NaukriJob } from '../src/types/job';

// Re-implement the duplicate check logic (extracted for unit testing)
function isDuplicate(newJob: Pick<NaukriJob, 'url' | 'title' | 'company'>, existing: NaukriJob[]): boolean {
  return existing.some(
    (j) =>
      j.url === newJob.url ||
      (j.company.toLowerCase() === newJob.company.toLowerCase() &&
        j.title.toLowerCase() === newJob.title.toLowerCase()),
  );
}

function makeJob(overrides: Partial<NaukriJob> = {}): NaukriJob {
  return {
    id: 'test-id',
    title: 'Software Engineer',
    company: 'TestCorp',
    url: 'https://www.naukri.com/job-listings-123',
    description: 'Test JD',
    location: 'Bangalore',
    workMode: 'Hybrid',
    requiredSkills: ['React'],
    employmentType: 'Full-time',
    notes: '',
    status: 'Saved',
    source: 'manual',
    importedAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    ...overrides,
  };
}

describe('Duplicate Detection', () => {
  it('returns false for empty list', () => {
    expect(isDuplicate({ url: 'https://www.naukri.com/new', title: 'Dev', company: 'Corp' }, [])).toBe(false);
  });

  it('detects duplicate by exact URL', () => {
    const existing = [makeJob({ url: 'https://www.naukri.com/job-listings-123' })];
    expect(isDuplicate({ url: 'https://www.naukri.com/job-listings-123', title: 'Different Title', company: 'Other' }, existing)).toBe(true);
  });

  it('detects duplicate by company+title (case-insensitive)', () => {
    const existing = [makeJob({ title: 'Software Engineer', company: 'TestCorp' })];
    expect(isDuplicate({ url: 'https://www.naukri.com/different-url', title: 'software engineer', company: 'testcorp' }, existing)).toBe(true);
  });

  it('does not flag different job at same company', () => {
    const existing = [makeJob({ title: 'Software Engineer', company: 'TestCorp' })];
    expect(isDuplicate({ url: 'https://www.naukri.com/other', title: 'Product Manager', company: 'TestCorp' }, existing)).toBe(false);
  });

  it('does not flag same title at different company', () => {
    const existing = [makeJob({ title: 'Software Engineer', company: 'TestCorp' })];
    expect(isDuplicate({ url: 'https://www.naukri.com/other', title: 'Software Engineer', company: 'DifferentCorp' }, existing)).toBe(false);
  });

  it('handles URL with query parameters correctly', () => {
    const url = 'https://www.naukri.com/job-listings-123?context=serp&src=tab';
    const existing = [makeJob({ url })];
    expect(isDuplicate({ url, title: 'Other', company: 'Other' }, existing)).toBe(true);
  });

  it('is not a false positive for completely different jobs', () => {
    const existing = [makeJob({ title: 'Backend Developer', company: 'Infosys', url: 'https://www.naukri.com/backend-123' })];
    expect(isDuplicate({ url: 'https://www.naukri.com/frontend-456', title: 'Frontend Developer', company: 'Wipro' }, existing)).toBe(false);
  });

  it('detects duplicates against multiple existing jobs', () => {
    const existing = [
      makeJob({ id: 'a', url: 'https://www.naukri.com/job-a', title: 'DevA', company: 'CorpA' }),
      makeJob({ id: 'b', url: 'https://www.naukri.com/job-b', title: 'DevB', company: 'CorpB' }),
    ];
    expect(isDuplicate({ url: 'https://www.naukri.com/job-b', title: 'Other', company: 'Other' }, existing)).toBe(true);
    expect(isDuplicate({ url: 'https://www.naukri.com/job-c', title: 'devb', company: 'corpb' }, existing)).toBe(true);
    expect(isDuplicate({ url: 'https://www.naukri.com/job-c', title: 'DevC', company: 'CorpC' }, existing)).toBe(false);
  });
});
