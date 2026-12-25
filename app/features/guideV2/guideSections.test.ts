import { describe, expect, it } from 'vitest';
import { getGuideSections } from './guideSections';

const moves = (count: number) =>
  Array.from({ length: count }, (_, i) => ({ command: `${i}` }));

describe('getGuideSections', () => {
  it('leaves out sections without content', () => {
    expect(getGuideSections({})).toEqual([]);
    expect(getGuideSections({ introduction: [], keyMoves: [] })).toEqual([]);
  });

  it('includes the combo sub sections, in page order', () => {
    const combo = { starter: 'uf+4', combo: 'b+2' };
    expect(
      getGuideSections({
        smallCombos: [combo],
        wallCombos: [{ type: 'normal', combo: '1' }],
        combosBeginner: [combo],
        combos: [combo],
      }),
    ).toEqual(['combos', 'beginnerCombos', 'wallCombos', 'smallCombos']);
  });

  it('has notable moves only when there are more than ten key moves', () => {
    expect(getGuideSections({ keyMoves: moves(10) })).toEqual(['topMoves']);
    expect(getGuideSections({ keyMoves: moves(11) })).toEqual([
      'topMoves',
      'notableMoves',
    ]);
  });

  it('shows punishers when a guide only has whiff punishers', () => {
    expect(getGuideSections({ whiffPunishers: [{ command: '1' }] })).toEqual([
      'punishers',
    ]);
  });
});
