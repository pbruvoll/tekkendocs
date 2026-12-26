import { type Move } from '~/types/Move';
import { compressCommand, getCommands } from '~/utils/commandUtils';
import { hasVideo } from '~/utils/moveUtils';

/**
 * Looks up the moves of a guide command like "B1 | DF4,3" or "b+1 into uf+4".
 * All found moves are returned for the favorite heart; the video is the last
 * move that has one. The first move is undefined when it is not a known move.
 */
export const findGuideMoves = (
  command: string,
  compressedCommandMap: Record<string, Move>,
) => {
  const foundMoves = getCommands(command, compressedCommandMap).map(
    (part): Move | undefined => compressedCommandMap[compressCommand(part)],
  );
  const moves = foundMoves.filter((move) => !!move);
  const moveWithVideo = moves.filter(hasVideo).at(-1);
  return { moves, firstMove: foundMoves[0], moveWithVideo };
};
