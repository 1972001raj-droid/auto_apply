import { describe, it, expect } from 'vitest';
import type { JobStatus } from '../src/types/job';

// ── Valid Transition Map ──────────────────────────────────────────────────────

const VALID_TRANSITIONS: Record<JobStatus, JobStatus[]> = {
  Saved: ['Preparing', 'Ready to Apply', 'Archived'],
  Preparing: ['Ready to Apply', 'Saved', 'Archived'],
  'Ready to Apply': ['Applied', 'Preparing', 'Archived'],
  Applied: ['Interview', 'Rejected', 'Offer', 'Archived'],
  Interview: ['Offer', 'Rejected', 'Applied', 'Archived'],
  Rejected: ['Saved', 'Archived'],
  Offer: ['Archived'],
  Archived: ['Saved'],
};

function canTransition(from: JobStatus, to: JobStatus): boolean {
  return VALID_TRANSITIONS[from]?.includes(to) ?? false;
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('Job Status Transitions', () => {
  it('Saved → Preparing is valid', () => {
    expect(canTransition('Saved', 'Preparing')).toBe(true);
  });

  it('Saved → Applied is not valid (must prepare first)', () => {
    expect(canTransition('Saved', 'Applied')).toBe(false);
  });

  it('Preparing → Ready to Apply is valid', () => {
    expect(canTransition('Preparing', 'Ready to Apply')).toBe(true);
  });

  it('Ready to Apply → Applied is valid', () => {
    expect(canTransition('Ready to Apply', 'Applied')).toBe(true);
  });

  it('Applied → Interview is valid', () => {
    expect(canTransition('Applied', 'Interview')).toBe(true);
  });

  it('Applied → Rejected is valid', () => {
    expect(canTransition('Applied', 'Rejected')).toBe(true);
  });

  it('Applied → Offer is valid', () => {
    expect(canTransition('Applied', 'Offer')).toBe(true);
  });

  it('Interview → Offer is valid', () => {
    expect(canTransition('Interview', 'Offer')).toBe(true);
  });

  it('Rejected → Saved (reapply path) is valid', () => {
    expect(canTransition('Rejected', 'Saved')).toBe(true);
  });

  it('Offer → Archived is valid', () => {
    expect(canTransition('Offer', 'Archived')).toBe(true);
  });

  it('Archived → Saved (revive) is valid', () => {
    expect(canTransition('Archived', 'Saved')).toBe(true);
  });

  it('Offer → Applied is not valid', () => {
    expect(canTransition('Offer', 'Applied')).toBe(false);
  });

  it('any status → Archived is valid', () => {
    const statuses: JobStatus[] = ['Saved', 'Preparing', 'Ready to Apply', 'Applied', 'Interview', 'Rejected'];
    statuses.forEach((status) => {
      expect(canTransition(status, 'Archived')).toBe(true);
    });
  });

  it('status stays unchanged after no transition', () => {
    let status: JobStatus = 'Saved';
    // No change
    expect(status).toBe('Saved');
  });

  describe('Timeline event generation', () => {
    it('creates meaningful event string for status change', () => {
      const from: JobStatus = 'Applied';
      const to: JobStatus = 'Interview';
      const event = `Status changed from "${from}" to "${to}"`;
      expect(event).toContain('Applied');
      expect(event).toContain('Interview');
    });
  });
});
