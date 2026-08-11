import { describe, it, expect, vi } from 'vitest';
import { parseJobCsv, CSV_TEMPLATE_HEADERS } from '../src/scoring/matchScore';
import type { NaukriJob } from '../src/types/job';

// ── Helpers ────────────────────────────────────────────────────────────────────

function makeAddJob() {
  const added: Array<Omit<NaukriJob, 'id' | 'importedAt' | 'updatedAt'>> = [];
  const addJob = vi.fn(async (job: Omit<NaukriJob, 'id' | 'importedAt' | 'updatedAt'>) => {
    added.push(job);
    return { ...job, id: `mock-${added.length}`, importedAt: '', updatedAt: '' } as NaukriJob;
  });
  return { addJob, added };
}

const VALID_CSV = `title,company,url,description,location,work_mode,salary_min,salary_max,experience_min,experience_max,skills,industry,employment_type,deadline,notes
"Senior Engineer","Wipro","https://www.naukri.com/job1","Full JD here","Bangalore","Hybrid","15","25","3","7","React,TypeScript","IT","Full-time","2025-12-31","Great role"
"Product Manager","Flipkart","https://www.naukri.com/job2","PM role","Mumbai","Remote","20","35","5","10","SQL,Analytics","E-commerce","Full-time","","Note"`;

const INVALID_URL_CSV = `title,company,url
"Bad URL Job","Corp","not-a-valid-url"`;

const MISSING_FIELDS_CSV = `title,company,url
"","Corp","https://www.naukri.com/job3"`;

const DUPLICATE_CSV = `title,company,url
"Senior Engineer","Wipro","https://www.naukri.com/job1"`;

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('parseJobCsv', () => {
  it('imports valid rows correctly', async () => {
    const { addJob, added } = makeAddJob();
    const result = await parseJobCsv(VALID_CSV, [], addJob);

    expect(result.imported).toBe(2);
    expect(result.skipped).toBe(0);
    expect(result.errors).toHaveLength(0);
    expect(added[0].title).toBe('Senior Engineer');
    expect(added[0].company).toBe('Wipro');
    expect(added[0].requiredSkills).toContain('React');
    expect(added[0].requiredSkills).toContain('TypeScript');
    expect(added[0].salaryMin).toBe(15);
    expect(added[0].workMode).toBe('Hybrid');
  });

  it('rejects rows with invalid URLs', async () => {
    const { addJob } = makeAddJob();
    const result = await parseJobCsv(INVALID_URL_CSV, [], addJob);

    expect(result.imported).toBe(0);
    expect(result.skipped).toBe(1);
    expect(result.errors[0].reason).toMatch(/Invalid URL/);
  });

  it('rejects rows with missing title', async () => {
    const { addJob } = makeAddJob();
    const result = await parseJobCsv(MISSING_FIELDS_CSV, [], addJob);

    expect(result.imported).toBe(0);
    expect(result.skipped).toBe(1);
    expect(result.errors[0].reason).toMatch(/Missing required fields/);
  });

  it('detects duplicates by URL', async () => {
    const { addJob } = makeAddJob();
    const existingJobs: NaukriJob[] = [{
      id: 'existing-1',
      title: 'Senior Engineer',
      company: 'Wipro',
      url: 'https://www.naukri.com/job1',
      description: '', location: '', workMode: 'On-site',
      requiredSkills: [], employmentType: 'Full-time',
      notes: '', status: 'Saved', source: 'manual',
      importedAt: '', updatedAt: '',
    }];

    const result = await parseJobCsv(DUPLICATE_CSV, existingJobs, addJob);

    expect(result.imported).toBe(0);
    expect(result.skipped).toBe(1);
    expect(result.duplicates).toHaveLength(1);
    expect(result.duplicates[0].url).toBe('https://www.naukri.com/job1');
    expect(addJob).not.toHaveBeenCalled();
  });

  it('handles empty CSV gracefully', async () => {
    const { addJob } = makeAddJob();
    const result = await parseJobCsv('', [], addJob);
    expect(result.imported).toBe(0);
  });

  it('handles CSV with only headers', async () => {
    const { addJob } = makeAddJob();
    const result = await parseJobCsv(CSV_TEMPLATE_HEADERS, [], addJob);
    expect(result.imported).toBe(0);
    expect(result.errors).toHaveLength(0);
  });

  it('normalizes work_mode values', async () => {
    const { addJob, added } = makeAddJob();
    const csv = `title,company,url,work_mode\n"Test","Corp","https://www.naukri.com/x","Remote"`;
    await parseJobCsv(csv, [], addJob);
    expect(added[0].workMode).toBe('Remote');
  });

  it('falls back to On-site for invalid work_mode', async () => {
    const { addJob, added } = makeAddJob();
    const csv = `title,company,url,work_mode\n"Test","Corp","https://www.naukri.com/x","WFH"`;
    await parseJobCsv(csv, [], addJob);
    expect(added[0].workMode).toBe('On-site');
  });

  it('CSV_TEMPLATE_HEADERS contains all required columns', () => {
    expect(CSV_TEMPLATE_HEADERS).toContain('title');
    expect(CSV_TEMPLATE_HEADERS).toContain('company');
    expect(CSV_TEMPLATE_HEADERS).toContain('url');
    expect(CSV_TEMPLATE_HEADERS).toContain('description');
    expect(CSV_TEMPLATE_HEADERS).toContain('skills');
    expect(CSV_TEMPLATE_HEADERS).toContain('salary_min');
    expect(CSV_TEMPLATE_HEADERS).toContain('salary_max');
  });
});
