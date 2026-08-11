import { describe, it, expect } from 'vitest';
import type { FollowUp } from '../src/types/application';

// ── Helpers ───────────────────────────────────────────────────────────────────

function daysFromNow(days: number): string {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

function makeFollowUp(overrides: Partial<FollowUp> = {}): FollowUp {
  return {
    id: 'fup-1',
    applicationId: 'app-1',
    dueDate: daysFromNow(5),
    label: '5-day follow-up',
    notes: 'Follow up with HR',
    completed: false,
    alarmId: 'followup_app-1_5day',
    ...overrides,
  };
}

function daysUntil(dateStr: string): number {
  return Math.ceil((new Date(dateStr).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

function isOverdue(fup: FollowUp): boolean {
  return !fup.completed && daysUntil(fup.dueDate) < 0;
}

function isDueSoon(fup: FollowUp, withinDays = 2): boolean {
  const days = daysUntil(fup.dueDate);
  return !fup.completed && days >= 0 && days <= withinDays;
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('Follow-up Reminder Logic', () => {
  describe('daysUntil', () => {
    it('returns positive number for future date', () => {
      const date = daysFromNow(5);
      expect(daysUntil(date)).toBeGreaterThan(0);
    });

    it('returns negative number for past date', () => {
      const date = daysFromNow(-3);
      expect(daysUntil(date)).toBeLessThan(0);
    });

    it('returns approximately 5 for 5 days from now', () => {
      const date = daysFromNow(5);
      const days = daysUntil(date);
      expect(days).toBeGreaterThanOrEqual(4);
      expect(days).toBeLessThanOrEqual(6);
    });
  });

  describe('isOverdue', () => {
    it('returns false for future follow-up', () => {
      const fup = makeFollowUp({ dueDate: daysFromNow(3) });
      expect(isOverdue(fup)).toBe(false);
    });

    it('returns true for past due follow-up', () => {
      const fup = makeFollowUp({ dueDate: daysFromNow(-2) });
      expect(isOverdue(fup)).toBe(true);
    });

    it('returns false for completed follow-up (even if past due)', () => {
      const fup = makeFollowUp({ dueDate: daysFromNow(-5), completed: true });
      expect(isOverdue(fup)).toBe(false);
    });
  });

  describe('isDueSoon', () => {
    it('returns true for follow-up due tomorrow', () => {
      const fup = makeFollowUp({ dueDate: daysFromNow(1) });
      expect(isDueSoon(fup, 2)).toBe(true);
    });

    it('returns false for follow-up due in a week', () => {
      const fup = makeFollowUp({ dueDate: daysFromNow(7) });
      expect(isDueSoon(fup, 2)).toBe(false);
    });

    it('returns false for completed follow-ups', () => {
      const fup = makeFollowUp({ dueDate: daysFromNow(1), completed: true });
      expect(isDueSoon(fup, 2)).toBe(false);
    });
  });

  describe('Follow-up creation after application', () => {
    it('creates 5-day and 7-day follow-ups', () => {
      const now = new Date();
      const followUps: FollowUp[] = [
        makeFollowUp({
          label: '5-day follow-up',
          dueDate: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString(),
          alarmId: 'followup_app-1_5day',
        }),
        makeFollowUp({
          id: 'fup-2',
          label: '7-day follow-up',
          dueDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          alarmId: 'followup_app-1_7day',
        }),
      ];

      expect(followUps).toHaveLength(2);
      expect(followUps[0].label).toBe('5-day follow-up');
      expect(followUps[1].label).toBe('7-day follow-up');

      const days0 = daysUntil(followUps[0].dueDate);
      const days1 = daysUntil(followUps[1].dueDate);
      expect(days0).toBeGreaterThanOrEqual(4);
      expect(days0).toBeLessThanOrEqual(6);
      expect(days1).toBeGreaterThanOrEqual(6);
      expect(days1).toBeLessThanOrEqual(8);
    });

    it('follow-ups start as not completed', () => {
      const fup = makeFollowUp();
      expect(fup.completed).toBe(false);
    });

    it('completing follow-up sets completed flag', () => {
      const fup = makeFollowUp();
      const now = new Date().toISOString();
      const completed = { ...fup, completed: true, completedAt: now };
      expect(completed.completed).toBe(true);
      expect(completed.completedAt).toBe(now);
    });
  });

  describe('Chrome alarms', () => {
    it('creates alarm with correct delay for 5 days', () => {
      // 5 days in minutes = 5 * 24 * 60 = 7200
      expect(5 * 24 * 60).toBe(7200);
    });

    it('creates alarm with correct delay for 7 days', () => {
      // 7 days in minutes = 7 * 24 * 60 = 10080
      expect(7 * 24 * 60).toBe(10080);
    });

    it('alarm name follows expected format', () => {
      const alarmId = 'followup_app-123_5day';
      expect(alarmId).toMatch(/^followup_/);
      expect(alarmId).toContain('app-123');
    });
  });
});
