import { describe, expect, it } from 'vitest';
import { isLongText } from './isLongText';

describe('isLongText', () => {
  it('is long above the limit', () => {
    expect(isLongText('a'.repeat(260))).toBe(false);
    expect(isLongText('a'.repeat(261))).toBe(true);
  });

  it('counts japanese and korean characters as two', () => {
    expect(isLongText('技'.repeat(130))).toBe(false);
    expect(isLongText('技'.repeat(131))).toBe(true);
    expect(isLongText('기'.repeat(131))).toBe(true);
  });
});
