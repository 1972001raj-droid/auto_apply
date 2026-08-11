/**
 * Match Scoring Engine
 *
 * Scores a job 0–100 against the user profile using adjustable weights.
 * Every score is explained transparently.
 */

import Papa from 'papaparse';
import type { NaukriJob, MatchScore, ScoringWeights, ScoreFieldResult, JobCsvRow } from '@/types/job';
import type { UserProfile } from '@/types/profile';
import type { ImportResult } from '@/types/application';

// ─── Helper: Text Similarity (Jaccard) ───────────────────────────────────────

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s+#.]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length > 1),
  );
}

function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 1;
  const intersection = new Set([...a].filter((x) => b.has(x)));
  const union = new Set([...a, ...b]);
  return intersection.size / union.size;
}

// ─── Individual Field Scorers ─────────────────────────────────────────────────

function scoreTitleMatch(
  job: NaukriJob,
  profile: UserProfile,
  weight: number,
): ScoreFieldResult {
  const jobTokens = tokenize(job.title);
  const profileTokens = tokenize(profile.currentTitle);
  const raw = Math.round(jaccardSimilarity(jobTokens, profileTokens) * 100);

  // Also check if job title contains any words from profile target roles
  const targetSkillBoost = profile.primarySkills
    .map((s) => s.toLowerCase())
    .some((s) => job.title.toLowerCase().includes(s))
    ? 10
    : 0;

  const score = Math.min(100, raw + targetSkillBoost);
  return {
    field: 'jobTitle',
    label: 'Job Title Match',
    rawScore: score,
    weightedScore: Math.round((score * weight) / 100),
    explanation:
      score >= 70
        ? `Your current title "${profile.currentTitle}" closely matches "${job.title}".`
        : score >= 40
        ? `Partial match between your title and "${job.title}".`
        : `Low title match — "${job.title}" differs from your current role.`,
  };
}

function scoreSkillsMatch(
  job: NaukriJob,
  profile: UserProfile,
  weight: number,
): ScoreFieldResult & { matching: string[]; missing: string[] } {
  const profileSkills = new Set([
    ...profile.primarySkills.map((s) => s.toLowerCase()),
    ...profile.secondarySkills.map((s) => s.toLowerCase()),
  ]);
  const jobSkills = job.requiredSkills.map((s) => s.toLowerCase());

  const matching = jobSkills.filter((s) => profileSkills.has(s));
  const missing = jobSkills.filter((s) => !profileSkills.has(s));

  const raw = jobSkills.length > 0 ? Math.round((matching.length / jobSkills.length) * 100) : 50;

  return {
    field: 'skills',
    label: 'Skills Match',
    rawScore: raw,
    weightedScore: Math.round((raw * weight) / 100),
    explanation:
      matching.length > 0
        ? `You have ${matching.length}/${jobSkills.length} required skills: ${matching.slice(0, 5).join(', ')}.${missing.length > 0 ? ` Missing: ${missing.slice(0, 3).join(', ')}.` : ''}`
        : 'No skill overlap detected — check job description.',
    matching: matching,
    missing: missing,
  };
}

function scoreExperience(
  job: NaukriJob,
  profile: UserProfile,
  weight: number,
): ScoreFieldResult & { gaps: string[] } {
  const userExp = profile.totalExperienceYears;
  const gaps: string[] = [];
  let raw = 100;

  if (job.experienceMin !== undefined && userExp < job.experienceMin) {
    const deficit = job.experienceMin - userExp;
    raw = Math.max(0, 100 - deficit * 20);
    gaps.push(`Need ${job.experienceMin}+ years; you have ${userExp}.`);
  } else if (job.experienceMax !== undefined && userExp > job.experienceMax + 3) {
    raw = 70; // Overqualified
    gaps.push(`You may be overqualified (${userExp} yrs vs max ${job.experienceMax}).`);
  }

  return {
    field: 'experience',
    label: 'Experience',
    rawScore: raw,
    weightedScore: Math.round((raw * weight) / 100),
    explanation:
      gaps.length > 0
        ? gaps.join(' ')
        : `Your ${userExp} years of experience meets the requirement.`,
    gaps,
  };
}

function scoreLocation(
  job: NaukriJob,
  profile: UserProfile,
  weight: number,
): ScoreFieldResult {
  const preferred = profile.preferences.preferredLocations.map((l) =>
    l.toLowerCase(),
  );
  const jobLoc = job.location.toLowerCase();
  const exact = preferred.some((l) => jobLoc.includes(l) || l.includes(jobLoc));
  const raw = exact ? 100 : preferred.length === 0 ? 50 : 20;

  return {
    field: 'location',
    label: 'Location',
    rawScore: raw,
    weightedScore: Math.round((raw * weight) / 100),
    explanation: exact
      ? `Job location "${job.location}" matches your preferences.`
      : `Job location "${job.location}" differs from your preferred locations.`,
  };
}

function scoreWorkMode(
  job: NaukriJob,
  profile: UserProfile,
  weight: number,
): ScoreFieldResult {
  const preferred = profile.preferences.preferredWorkModes;
  const match = preferred.length === 0 || preferred.includes(job.workMode);
  const raw = match ? 100 : 30;
  return {
    field: 'workMode',
    label: 'Work Mode',
    rawScore: raw,
    weightedScore: Math.round((raw * weight) / 100),
    explanation: match
      ? `Work mode "${job.workMode}" matches your preference.`
      : `Work mode "${job.workMode}" does not match your preference (${preferred.join(', ')}).`,
  };
}

function scoreSalary(
  job: NaukriJob,
  profile: UserProfile,
  weight: number,
): ScoreFieldResult {
  const targetMin = profile.preferences.targetSalaryMin;
  const targetMax = profile.preferences.targetSalaryMax;

  if (!job.salaryMin && !job.salaryMax) {
    return {
      field: 'salary',
      label: 'Salary',
      rawScore: 50,
      weightedScore: Math.round((50 * weight) / 100),
      explanation: 'Salary not specified for this job.',
    };
  }

  let raw = 100;
  const jobMax = job.salaryMax ?? job.salaryMin ?? 0;
  const jobMin = job.salaryMin ?? 0;

  if (targetMin && jobMax < targetMin) {
    raw = Math.max(0, 100 - ((targetMin - jobMax) / targetMin) * 100);
  } else if (targetMax && jobMin > targetMax * 1.5) {
    raw = 60; // Probably too senior / different band
  }

  return {
    field: 'salary',
    label: 'Salary Range',
    rawScore: Math.round(raw),
    weightedScore: Math.round((raw * weight) / 100),
    explanation:
      raw >= 80
        ? `Salary range ₹${jobMin}–${jobMax}L aligns with your target.`
        : `Salary range ₹${jobMin}–${jobMax}L may not meet your target.`,
  };
}

function scoreIndustry(
  job: NaukriJob,
  profile: UserProfile,
  weight: number,
): ScoreFieldResult {
  const preferred = profile.preferences.preferredIndustries.map((i) =>
    i.toLowerCase(),
  );
  const jobIndustry = (job.industry ?? '').toLowerCase();
  const match =
    preferred.length === 0 ||
    preferred.some((i) => jobIndustry.includes(i) || i.includes(jobIndustry));
  const raw = match ? 100 : 40;

  return {
    field: 'industry',
    label: 'Industry',
    rawScore: raw,
    weightedScore: Math.round((raw * weight) / 100),
    explanation: match
      ? `Industry matches your preference.`
      : `Industry "${job.industry}" is outside your preferred sectors.`,
  };
}

function scoreEmploymentType(
  job: NaukriJob,
  profile: UserProfile,
  weight: number,
): ScoreFieldResult {
  const preferred = profile.preferences.preferredEmploymentTypes;
  const match = preferred.length === 0 || preferred.includes(job.employmentType);
  const raw = match ? 100 : 20;
  return {
    field: 'employmentType',
    label: 'Employment Type',
    rawScore: raw,
    weightedScore: Math.round((raw * weight) / 100),
    explanation: match
      ? `Employment type "${job.employmentType}" matches your preference.`
      : `Employment type "${job.employmentType}" does not match your preference.`,
  };
}

// ─── Exclusion Check ──────────────────────────────────────────────────────────

function isExcluded(job: NaukriJob, profile: UserProfile): boolean {
  const excluded = profile.preferences.excludedKeywords.map((k) =>
    k.toLowerCase(),
  );
  const haystack =
    `${job.title} ${job.company} ${job.description}`.toLowerCase();
  return excluded.some((kw) => haystack.includes(kw));
}

// ─── Main Score Computer ──────────────────────────────────────────────────────

export function computeMatchScore(
  job: NaukriJob,
  profile: UserProfile,
  weights: ScoringWeights,
): MatchScore {
  if (isExcluded(job, profile)) {
    return {
      total: 0,
      grade: 'Poor',
      breakdown: [],
      matchingSkills: [],
      missingSkills: [],
      qualificationGaps: ['Job matches an exclusion keyword in your preferences.'],
      summary: 'This job has been excluded based on your exclusion keywords.',
    };
  }

  const titleResult = scoreTitleMatch(job, profile, weights.jobTitle);
  const skillsResult = scoreSkillsMatch(job, profile, weights.skills);
  const expResult = scoreExperience(job, profile, weights.experience);
  const locationResult = scoreLocation(job, profile, weights.location);
  const workModeResult = scoreWorkMode(job, profile, weights.workMode);
  const salaryResult = scoreSalary(job, profile, weights.salary);
  const industryResult = scoreIndustry(job, profile, weights.industry);
  const empTypeResult = scoreEmploymentType(job, profile, weights.employmentType);

  const breakdown: ScoreFieldResult[] = [
    titleResult,
    skillsResult,
    expResult,
    locationResult,
    workModeResult,
    salaryResult,
    industryResult,
    empTypeResult,
  ];

  const totalWeights = Object.values(weights).reduce((a, b) => a + b, 0);
  const weightedSum = breakdown.reduce((sum, r) => sum + r.weightedScore, 0);
  const total = totalWeights > 0 ? Math.round((weightedSum / totalWeights) * 100) : 0;

  const grade: MatchScore['grade'] =
    total >= 75 ? 'Excellent' : total >= 55 ? 'Good' : total >= 35 ? 'Fair' : 'Poor';

  return {
    total,
    grade,
    breakdown,
    matchingSkills: skillsResult.matching,
    missingSkills: skillsResult.missing,
    qualificationGaps: expResult.gaps,
    summary: `${grade} match (${total}/100). ${skillsResult.matching.length} skills matched. ${expResult.gaps.length > 0 ? expResult.gaps[0] : ''}`.trim(),
  };
}

// ─── CSV Import ───────────────────────────────────────────────────────────────

export const CSV_TEMPLATE_HEADERS = [
  'title',
  'company',
  'url',
  'description',
  'location',
  'work_mode',
  'salary_min',
  'salary_max',
  'experience_min',
  'experience_max',
  'skills',
  'industry',
  'employment_type',
  'deadline',
  'notes',
].join(',');

export async function parseJobCsv(
  csvText: string,
  existingJobs: NaukriJob[],
  addJob: (job: Omit<NaukriJob, 'id' | 'importedAt' | 'updatedAt'>) => Promise<NaukriJob>,
): Promise<ImportResult> {
  const result: ImportResult = {
    imported: 0,
    skipped: 0,
    errors: [],
    duplicates: [],
  };

  const parsed = Papa.parse<JobCsvRow>(csvText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim().toLowerCase().replace(/\s+/g, '_'),
  });

  if (parsed.errors.length > 0) {
    result.errors.push({ row: 0, reason: `CSV parse error: ${parsed.errors[0].message}` });
    return result;
  }

  for (let i = 0; i < parsed.data.length; i++) {
    const row = parsed.data[i];
    const rowNum = i + 2;

    if (!row.title?.trim() || !row.url?.trim()) {
      result.errors.push({ row: rowNum, reason: 'Missing required fields: title, url' });
      result.skipped++;
      continue;
    }

    // URL validation
    try {
      new URL(row.url.trim());
    } catch {
      result.errors.push({ row: rowNum, reason: `Invalid URL: ${row.url}` });
      result.skipped++;
      continue;
    }

    // Duplicate check
    const isDup = existingJobs.some(
      (j) =>
        j.url === row.url.trim() ||
        (j.company?.toLowerCase() === row.company?.toLowerCase() &&
          j.title.toLowerCase() === row.title.toLowerCase()),
    );
    if (isDup) {
      result.duplicates.push({ url: row.url, title: row.title });
      result.skipped++;
      continue;
    }

    try {
      await addJob({
        title: row.title.trim(),
        company: row.company?.trim() ?? '',
        url: row.url.trim(),
        description: row.description?.trim() ?? '',
        location: row.location?.trim() ?? '',
        workMode: (['On-site', 'Remote', 'Hybrid'].includes(row.work_mode ?? '') ? row.work_mode : 'On-site') as NaukriJob['workMode'],
        salaryMin: row.salary_min ? Number(row.salary_min) : undefined,
        salaryMax: row.salary_max ? Number(row.salary_max) : undefined,
        experienceMin: row.experience_min ? Number(row.experience_min) : undefined,
        experienceMax: row.experience_max ? Number(row.experience_max) : undefined,
        requiredSkills: row.skills ? row.skills.split(',').map((s) => s.trim()).filter(Boolean) : [],
        industry: row.industry?.trim(),
        employmentType: (['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance'].includes(row.employment_type ?? '') ? row.employment_type : 'Full-time') as NaukriJob['employmentType'],
        deadline: row.deadline?.trim() || undefined,
        notes: row.notes?.trim() ?? '',
        status: 'Saved',
        source: 'csv',
      });
      result.imported++;
    } catch (e) {
      result.errors.push({ row: rowNum, reason: String(e) });
      result.skipped++;
    }
  }

  return result;
}
