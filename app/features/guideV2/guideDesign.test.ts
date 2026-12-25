import { describe, expect, it } from 'vitest';
import { isNewGuideDesign } from './guideDesign';

describe('isNewGuideDesign', () => {
  it.each([
    ['?design=new', true],
    ['?design=old', false],
    ['', false],
  ])('%j is %s', (search, expected) => {
    expect(isNewGuideDesign(new URLSearchParams(search))).toBe(expected);
  });
});
