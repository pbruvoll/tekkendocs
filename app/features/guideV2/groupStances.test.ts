import { describe, expect, it } from 'vitest';
import { type Stance } from '~/features/guides/GuideData';
import { groupStances } from './groupStances';

const entry = (type: Stance['type'], command: string): Stance => ({
  type,
  command,
  description: '',
});

describe('groupStances', () => {
  it('puts the moves with the stance above them', () => {
    const zen = entry('stance', 'ZEN');
    const zen1 = entry('command', 'ZEN.1');
    const zen2 = entry('command', 'ZEN.2');
    const den = entry('stance', 'DEN');
    expect(groupStances([zen, zen1, zen2, den])).toEqual([
      [zen, zen1, zen2],
      [den],
    ]);
  });

  it('keeps moves that come before any stance', () => {
    const move = entry('command', '1');
    const stance = entry('stance', 'ZEN');
    expect(groupStances([move, stance])).toEqual([[move], [stance]]);
  });
});
