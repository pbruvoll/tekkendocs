import { describe, expect, it } from 'vitest';
import {
  formatLocalDateKey,
  formatLocalDisplayDate,
  getPreviousDateKey,
} from './dateKeys';

describe('formatLocalDateKey', () => {
  it('pads month and day', () => {
    expect(formatLocalDateKey(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});

describe('formatLocalDisplayDate', () => {
  it('shows day and month', () => {
    expect(formatLocalDisplayDate(new Date(2026, 10, 28))).toBe('28 November');
  });
});

describe('getPreviousDateKey', () => {
  it('crosses month and year boundaries', () => {
    expect(getPreviousDateKey('2026-03-01')).toBe('2026-02-28');
    expect(getPreviousDateKey('2027-01-01')).toBe('2026-12-31');
  });

  it('handles leap years', () => {
    expect(getPreviousDateKey('2028-03-01')).toBe('2028-02-29');
  });

  it('returns an empty string for an invalid key', () => {
    expect(getPreviousDateKey('')).toBe('');
    expect(getPreviousDateKey('not-a-date')).toBe('');
  });
});
