/**
 * AI Draft Generation — Local Template Engine
 *
 * All output is generated from user-provided data only.
 * Nothing is fabricated. Every item is labeled "Draft — review before use."
 *
 * Optional: External AI API (opt-in, user must enable explicitly in Settings).
 * When AI API is enabled, the user sees exactly what will be sent before confirmation.
 */

import type { NaukriJob, ApplicationPack, ApplicationPackItem } from '@/types/job';
import type { UserProfile } from '@/types/profile';
import { nanoid } from '@/utils/nanoid';

// ─── Template Helpers ─────────────────────────────────────────────────────────

function formatSkillList(skills: string[]): string {
  if (skills.length === 0) return 'your technical skills';
  if (skills.length <= 3) return skills.join(', ');
  return `${skills.slice(0, 3).join(', ')}, and ${skills.length - 3} more`;
}

function formatExperience(profile: UserProfile): string {
  return `${profile.totalExperienceYears}+ years of professional experience`;
}

function getMatchingSkills(job: NaukriJob, profile: UserProfile): string[] {
  const profileSkills = new Set([
    ...profile.primarySkills.map((s) => s.toLowerCase()),
    ...profile.secondarySkills.map((s) => s.toLowerCase()),
  ]);
  return job.requiredSkills.filter((s) => profileSkills.has(s.toLowerCase()));
}

function getMissingSkills(job: NaukriJob, profile: UserProfile): string[] {
  const profileSkills = new Set([
    ...profile.primarySkills.map((s) => s.toLowerCase()),
    ...profile.secondarySkills.map((s) => s.toLowerCase()),
  ]);
  return job.requiredSkills.filter((s) => !profileSkills.has(s.toLowerCase()));
}

// ─── Resume Keyword Suggestions ───────────────────────────────────────────────

function generateResumeSuggestions(job: NaukriJob, profile: UserProfile): string {
  const matching = getMatchingSkills(job, profile);
  const missing = getMissingSkills(job, profile);
  const jd = job.description.toLowerCase();

  // Extract key phrases from JD
  const emphasisKeywords = job.requiredSkills
    .filter((s) => jd.includes(s.toLowerCase()))
    .slice(0, 8);

  const lines: string[] = [
    `⚠️ DRAFT — Review carefully before using.`,
    ``,
    `## Resume Tailoring Suggestions for: ${job.title} at ${job.company}`,
    ``,
    `### ✅ Skills to Emphasise (you already have these)`,
    matching.length > 0
      ? matching.map((s) => `- ${s}`).join('\n')
      : '- No direct skill matches found. Review the job description carefully.',
    ``,
    `### ❌ Skill Gaps (not in your current profile)`,
    missing.length > 0
      ? missing.map((s) => `- ${s} *(consider adding if you have any exposure)*`).join('\n')
      : '- No critical skill gaps detected.',
    ``,
    `### 🔑 High-Frequency Keywords to Include`,
    emphasisKeywords.length > 0
      ? emphasisKeywords.map((s) => `- ${s}`).join('\n')
      : '- Review the job description and extract role-specific terms.',
    ``,
    `### 📋 Suggested Resume Bullet Point Structure`,
    `Use the STAR format: Situation → Task → Action → Result`,
    `Example: "Led a team of N engineers to deliver [feature] using ${matching[0] ?? 'relevant technology'}, reducing [metric] by X%."`,
    ``,
    `### ⚠️ Do NOT add`,
    `- Skills or experience you do not actually have`,
    `- Employers, degrees, or certifications you did not earn`,
    `- Salary or notice period you cannot honour`,
  ];

  return lines.join('\n');
}

// ─── Cover Letter Draft ───────────────────────────────────────────────────────

function generateCoverLetter(job: NaukriJob, profile: UserProfile): string {
  const matching = getMatchingSkills(job, profile);
  const today = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return `⚠️ DRAFT — Review and personalise every section before using.

---

${today}

Hiring Manager
${job.company}

**Subject: Application for ${job.title} — ${profile.fullName}**

Dear Hiring Manager,

I am writing to express my strong interest in the ${job.title} position at ${job.company}. With ${formatExperience(profile)} in ${profile.currentTitle} and hands-on expertise in ${formatSkillList(matching.length > 0 ? matching : profile.primarySkills)}, I am confident in my ability to contribute meaningfully to your team.

[ADD: 1–2 sentences about what specifically excites you about ${job.company} — their products, culture, or recent work. Do NOT leave this generic.]

In my current role at ${profile.currentCompany ?? '[Your Company]'}, I have [describe a specific, measurable achievement that is directly relevant to this role]. This experience has given me a strong foundation in [skill from JD that you genuinely have].

[ADD: One more specific example from your experience that demonstrates you can do what this role requires.]

I am excited about the opportunity to bring my background in ${formatSkillList(profile.primarySkills)} to ${job.company} and would welcome the chance to discuss how my experience aligns with your needs.

Thank you for your time and consideration.

Sincerely,
${profile.fullName}
${profile.email}${profile.phone ? `\n${profile.phone}` : ''}${profile.linkedinUrl ? `\n${profile.linkedinUrl}` : ''}

---
⚠️ This is a template draft. You MUST:
1. Personalise the highlighted [ADD:] sections with real details
2. Verify every claim is truthful and accurate
3. Remove placeholder text before submitting
`;
}

// ─── Common Question Answers ──────────────────────────────────────────────────

function generateQuestionAnswers(job: NaukriJob, profile: UserProfile): string {
  const matching = getMatchingSkills(job, profile);
  const missing = getMissingSkills(job, profile);

  const qa = [
    {
      q: 'Tell me about yourself.',
      a: `I am ${profile.fullName}, a ${profile.currentTitle} with ${formatExperience(profile)}. My core expertise includes ${formatSkillList(profile.primarySkills)}. [Personalise: add your career narrative and what makes you specifically right for this role.]`,
    },
    {
      q: 'Why do you want to work at this company?',
      a: `[Research ${job.company} thoroughly and write 2–3 genuine, specific reasons here. Generic answers are immediately noticed by interviewers.]`,
    },
    {
      q: `What is your experience with ${matching[0] ?? job.requiredSkills[0] ?? 'the required skills'}?`,
      a: `I have been working with ${matching[0] ?? 'this area'} for [X years]. A key project was [describe a real project]. [Personalise with your actual experience — do not embellish.]`,
    },
    {
      q: `How do you handle ${missing[0] ? `"${missing[0]}" which is listed as a requirement?` : 'skills you are still learning?'}`,
      a: `${missing[0] ? `I have not yet worked extensively with ${missing[0]}, but I am actively learning it through [specific course/project].` : 'I believe in continuous learning.'} I bring strong adjacent skills in ${formatSkillList(matching.slice(0, 2))} and have a track record of quickly becoming productive with new technologies. [Personalise: mention specific learning you are doing.]`,
    },
    {
      q: 'What are your salary expectations?',
      a: `[Insert your honest expected salary range. Do not inflate or deflate. Consider the job's posted range if available${job.salaryMin ? ` (₹${job.salaryMin}–${job.salaryMax ?? '?'}L)` : ''}.]`,
    },
    {
      q: 'What is your notice period?',
      a: `[State your actual notice period. Do not misrepresent this — it will be verified.]`,
    },
  ];

  const lines = [
    `⚠️ DRAFT — Review and personalise every answer before use.`,
    ``,
    `## Suggested Answers to Common Interview Questions`,
    ``,
    `> These are starting points only. Replace ALL placeholders with truthful, specific details.`,
    ``,
    ...qa.flatMap(({ q, a }) => [`### Q: ${q}`, `**Draft Answer:**`, a, ``]),
  ];

  return lines.join('\n');
}

// ─── Match Explanation ────────────────────────────────────────────────────────

function generateMatchExplanation(job: NaukriJob, profile: UserProfile): string {
  const matching = getMatchingSkills(job, profile);
  const missing = getMissingSkills(job, profile);
  const score = job.matchScore;

  return `## Match Analysis: ${job.title} at ${job.company}

**Overall Score:** ${score?.total ?? 'Not scored yet'}/100 (${score?.grade ?? 'N/A'})

### ✅ Strengths
${matching.length > 0 ? matching.map((s) => `- You have: **${s}**`).join('\n') : '- Run scoring from the Jobs page to see detailed matches.'}

### ❌ Gaps to Address
${missing.length > 0 ? missing.map((s) => `- Missing skill: **${s}**`).join('\n') : '- No critical gaps detected.'}

### 📊 Score Breakdown
${score?.breakdown.map((b) => `- **${b.label}**: ${b.rawScore}/100 — ${b.explanation}`).join('\n') ?? 'Score not computed. Go to Jobs → Score Jobs.'}

### 🎯 Qualification Notes
${score?.qualificationGaps && score.qualificationGaps.length > 0 ? score.qualificationGaps.map((g) => `- ${g}`).join('\n') : '- No qualification gaps flagged.'}
`;
}

// ─── Application Checklist ────────────────────────────────────────────────────

function generateChecklist(job: NaukriJob, _profile: UserProfile): string {
  return `## Application Checklist — ${job.title} at ${job.company}

> Complete every item before applying. Check the box only after you have genuinely done it.

### Before You Apply
- [ ] I have read the full job description carefully
- [ ] I have verified this job is still open on Naukri
- [ ] My resume version is up to date and saved
- [ ] I have reviewed and personalised the cover letter draft
- [ ] I have verified every claim in my application is true and accurate
- [ ] I have not added any skills, experience, or qualifications I do not have
- [ ] I have prepared answers for likely interview questions
- [ ] I know the company's salary range and my expectation is realistic
- [ ] I know my actual notice period and have listed it correctly

### About the Role
- [ ] I understand what the day-to-day responsibilities are
- [ ] I have researched ${job.company} (products, culture, recent news)
- [ ] I am genuinely interested in this role and company
- [ ] I meet at least 70% of the listed requirements

### After Applying (in the extension)
- [ ] Click "Confirm Application" in the extension to track this job
- [ ] Set a 5-day reminder to follow up if you don't hear back
- [ ] Note the application date and any reference numbers

---
⚠️ This extension does NOT apply on your behalf. You must manually submit your application on Naukri.
`;
}

// ─── Main Generator ───────────────────────────────────────────────────────────

export function generateApplicationPack(
  job: NaukriJob,
  profile: UserProfile,
): ApplicationPack {
  const packId = nanoid();
  const now = new Date().toISOString();

  const items: ApplicationPackItem[] = [
    {
      id: nanoid(),
      jobId: job.id,
      type: 'resume_suggestion',
      title: 'Resume Tailoring Suggestions',
      content: generateResumeSuggestions(job, profile),
      isDraft: true,
      userVerified: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: nanoid(),
      jobId: job.id,
      type: 'cover_letter',
      title: 'Cover Letter Draft',
      content: generateCoverLetter(job, profile),
      isDraft: true,
      userVerified: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: nanoid(),
      jobId: job.id,
      type: 'question_answer',
      title: 'Interview Question Drafts',
      content: generateQuestionAnswers(job, profile),
      isDraft: true,
      userVerified: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: nanoid(),
      jobId: job.id,
      type: 'match_explanation',
      title: 'Match Analysis',
      content: generateMatchExplanation(job, profile),
      isDraft: false,
      userVerified: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: nanoid(),
      jobId: job.id,
      type: 'checklist',
      title: 'Application Checklist',
      content: generateChecklist(job, profile),
      isDraft: false,
      userVerified: false,
      createdAt: now,
      updatedAt: now,
    },
  ];

  return {
    id: packId,
    jobId: job.id,
    items,
    checklistCompleted: false,
    createdAt: now,
    updatedAt: now,
  };
}

// ─── External AI API (opt-in) ─────────────────────────────────────────────────

export interface AiApiConfig {
  provider: 'gemini' | 'openai';
  apiKey: string;
  model?: string;
}

export interface AiApiPayload {
  prompt: string;
  jobTitle: string;
  company: string;
  skills: string[];
  // NOTE: No personal identifying info beyond what user explicitly approves
}

/**
 * Generate an AI-enhanced cover letter via external API.
 * The user MUST see and approve the payload before it is sent.
 *
 * @param payload   Data to send (user reviews this first)
 * @param config    API config (provider, key, model)
 */
export async function generateWithAI(
  payload: AiApiPayload,
  config: AiApiConfig,
): Promise<string> {
  if (config.provider === 'gemini') {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${config.model ?? 'gemini-1.5-flash'}:generateContent?key=${config.apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: payload.prompt }] }],
        }),
      },
    );
    if (!res.ok) throw new Error(`Gemini API error: ${res.status} ${res.statusText}`);
    const data = await res.json() as { candidates: Array<{ content: { parts: Array<{ text: string }> } }> };
    return data.candidates[0]?.content.parts[0]?.text ?? '';
  }

  if (config.provider === 'openai') {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model ?? 'gpt-4o-mini',
        messages: [{ role: 'user', content: payload.prompt }],
      }),
    });
    if (!res.ok) throw new Error(`OpenAI API error: ${res.status} ${res.statusText}`);
    const data = await res.json() as { choices: Array<{ message: { content: string } }> };
    return data.choices[0]?.message.content ?? '';
  }

  throw new Error('Unknown AI provider');
}
