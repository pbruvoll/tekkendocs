import { type Move } from '~/types/Move';
import { getRelatedMoves, splitMoveCommand } from '~/utils/frameDataUtils';

/** The related moves of a move, with the ones that continue its string on their own */
export const groupRelatedMoves = (move: Move, moves: Move[]) => {
  const hitCount = splitMoveCommand(move.command).length;
  const isFollowUp = ({ command }: Move) =>
    splitMoveCommand(command).length > hitCount;
  const related = getRelatedMoves(move, moves);
  return {
    followUps: related.filter(isFollowUp),
    others: related.filter((other) => !isFollowUp(other)),
  };
};
