import { expect, test } from 'vitest';
import { isRecallFilesCheckDue, isRecallID, parseTsbDate } from '../tsb.js';

test('parseTsbDate recognizes common formats', () => {
  expect(parseTsbDate('20250115')?.getFullYear()).toBe(2025);
  expect(parseTsbDate('01/15/2025')?.getMonth()).toBe(0);
  expect(parseTsbDate('2025-01-15')?.getDate()).toBe(15);
  expect(parseTsbDate('2025/01/15')?.getDate()).toBe(15);
  expect(parseTsbDate('invalid')).toBeUndefined();
});

test('isRecallID matches recall campaign numbers only', () => {
  expect(isRecallID('24V104000')).toBe(true);
  expect(isRecallID('11012103')).toBe(false);
});

test('isRecallFilesCheckDue backs off as recalls age', () => {
  const now = new Date('2026-12-02T12:00:00Z');
  const daysAgo = (d: number) =>
    new Date(now.getTime() - d * 24 * 60 * 60 * 1000).toISOString();

  // Never checked: always due.
  expect(isRecallFilesCheckDue('20261101', undefined, now)).toBe(true);
  // Under a year old: weekly.
  expect(isRecallFilesCheckDue('20260601', daysAgo(6), now)).toBe(false);
  expect(isRecallFilesCheckDue('20260601', daysAgo(7), now)).toBe(true);
  // One to two years old: monthly.
  expect(isRecallFilesCheckDue('20250212', daysAgo(29), now)).toBe(false);
  expect(isRecallFilesCheckDue('20250212', daysAgo(30), now)).toBe(true);
  // Over two years old: checked once, then never again.
  expect(isRecallFilesCheckDue('20240212', undefined, now)).toBe(true);
  expect(isRecallFilesCheckDue('20240212', daysAgo(365), now)).toBe(false);
});
