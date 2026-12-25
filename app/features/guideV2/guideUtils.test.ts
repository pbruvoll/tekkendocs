import { describe, expect, it } from 'vitest';
import { splitCombo } from './guideUtils';

describe('splitCombo', () => {
  it.each([
    ['b+2 T! > f,f+4 > 3,2', ['b+2 T!', 'f,f+4', '3,2']],
    ['SEN 1+2 >DEN 2 u 4', ['SEN 1+2', 'DEN 2 u 4']],
    ['3+4', ['3+4']],
    ['', []],
  ])('splits %j', (combo, steps) => {
    expect(splitCombo(combo)).toEqual(steps);
  });
});
