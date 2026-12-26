import { describe, expect, it } from 'vitest';
import { type Move } from '~/types/Move';
import { groupRelatedMoves } from './groupRelatedMoves';

const toMove = (command: string) => ({ command }) as Move;

const group = (command: string, commands: string[]) => {
  const { followUps, others } = groupRelatedMoves(
    toMove(command),
    commands.map(toMove),
  );
  return {
    followUps: followUps.map((move) => move.command),
    others: others.map((move) => move.command),
  };
};

describe('groupRelatedMoves', () => {
  it('separates the follow-ups from the rest of the string', () => {
    expect(group('1,2', ['1', '1,2', '1,2,3', '1,2,3,4', '1,4', '2'])).toEqual({
      followUps: ['1,2,3', '1,2,3,4'],
      others: ['1', '1,4'],
    });
  });

  it('has the held and heat versions with the others', () => {
    expect(group('f+2', ['f+2*', 'H.f+2', 'f+2,1'])).toEqual({
      followUps: ['f+2,1'],
      others: ['f+2*', 'H.f+2'],
    });
  });
});
