import { expect, test } from 'vitest';
import { type Move } from '~/types/Move';
import { getMoveOgImageContent } from './moveOgImageContent';

const reinaF4: Move = {
  id: 'Reina-f+4',
  characterId: 'reina',
  moveNumber: 1,
  command: 'f+4',
  hitLevel: 'm',
  damage: '20',
  startup: 'i19~20',
  block: '+2c',
  hit: '+5c',
  counterHit: '+29d',
  notes: '',
};

const frameValues = (block: string, hit: string, counterHit: string) => {
  const content = getMoveOgImageContent({ ...reinaF4, block, hit, counterHit });
  return [content.block, content.hit, content.counterHit];
};

const damageOf = (damage: string) =>
  getMoveOgImageContent({ ...reinaF4, damage }).damage;

test('keeps the letters after the frames', () => {
  expect(frameValues('+2c', '+5c', '+29d')).toEqual(['+2c', '+5c', '+29d']); // Reina-f+4
  expect(frameValues('-9', '+14g', '+16cg')).toEqual(['-9', '+14g', '+16cg']);
});

test('leaves out the number in brackets and the end of a range', () => {
  expect(frameValues('+5c~+10c', '+21a (+6)', '+27a (-20)')).toEqual([
    '+5c',
    '+21a',
    '+27a',
  ]);
  expect(frameValues('-5 BT', '', '')).toEqual(['-5', '', '']);
});

test('shows counter hit when only the letter differs', () => {
  expect(frameValues('-9', '+8', '+8d')).toEqual(['-9', '+8', '+8d']);
  expect(frameValues('-9', '+21a (+6)', '+21a')).toEqual(['-9', '+21a', '']);
});

test('shows the total damage of a string', () => {
  expect(damageOf('20')).toEqual({ label: 'Damage', value: '20' });
  expect(damageOf('5, 8, 12')).toEqual({ label: 'Total damage', value: '25' });
  expect(damageOf('14, 14, 24 (19)')).toEqual({
    label: 'Total damage',
    value: '52',
  });
});

test('keeps damage that can not be added up only when it is short', () => {
  expect(damageOf('7/15').value).toBe('7/15');
  expect(damageOf('55+').value).toBe('55+');
  expect(damageOf('5, 10, 17, 6,6,6,[5],[5]').value).toBe('');
  expect(damageOf('').value).toBe('');
});
