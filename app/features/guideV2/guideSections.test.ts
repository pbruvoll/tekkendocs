import { describe, expect, it } from 'vitest';
import { getGuideParts } from './guideSections';

const moves = (count: number) =>
  Array.from({ length: count }, (_, i) => ({ command: `${i}` }));
const combo = { starter: 'uf+4', combo: 'b+2' };

describe('getGuideParts', () => {
  it('leaves out sections and parts without content', () => {
    expect(getGuideParts({})).toEqual([]);
    expect(getGuideParts({ introduction: [], keyMoves: [] })).toEqual([]);
  });

  it('groups the sections in page order', () => {
    expect(
      getGuideParts({
        defensiveMoves: moves(1),
        smallCombos: [combo],
        wallCombos: [{ type: 'normal', combo: '1' }],
        combosBeginner: [combo],
        combos: [combo],
        introduction: ['Hi'],
      }),
    ).toEqual([
      { key: 'overview', sections: ['introduction'] },
      {
        key: 'combos',
        sections: [
          'stapleCombos',
          'beginnerCombos',
          'wallCombos',
          'smallCombos',
        ],
      },
      { key: 'playingAgainst', sections: ['defensiveMoveHandling'] },
    ]);
  });

  it('has notable moves only when there are more than ten key moves', () => {
    expect(getGuideParts({ keyMoves: moves(10) })).toEqual([
      { key: 'moves', sections: ['topMoves'] },
    ]);
    expect(getGuideParts({ keyMoves: moves(11) })).toEqual([
      { key: 'moves', sections: ['topMoves', 'notableMoves'] },
    ]);
  });

  it('shows punishers when a guide only has whiff punishers', () => {
    expect(getGuideParts({ whiffPunishers: [{ command: '1' }] })).toEqual([
      { key: 'moves', sections: ['punishers'] },
    ]);
  });

  it('shows combos when a guide only has beginner combos', () => {
    expect(getGuideParts({ combosBeginner: [combo] })).toEqual([
      { key: 'combos', sections: ['beginnerCombos'] },
    ]);
  });
});
