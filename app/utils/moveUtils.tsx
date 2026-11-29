import { type Move } from '~/types/Move';

const urlEncodedColon = encodeURIComponent(':');

export const commandToUrlSegment = (command: string): string => {
  return command.replace(/[/+ ]/g, '');
};

export const commandToUrlSegmentEncoded = (command: string): string => {
  return commandToUrlSegment(command).replace(/:/g, urlEncodedColon);
};

/** Builds an id in the same format as wavu ids, e.g. devil-jin + 1 => "Devil Jin-1" */
export const createMoveId = (characterId: string, command: string): string => {
  const characterName = characterId
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
  return `${characterName}-${command}`;
};

/** Splits a move id like "Devil Jin-1,2" in the character name and the command.
 * The command may hold '-' (Steve-after-2steps+1), of the names only Jack-8 does */
const moveIdPattern = /^(Jack-8|[^-]*)-(.*)$/s;
const splitMoveId = (id: string) => {
  const match = moveIdPattern.exec(id);
  return {
    characterName: match ? match[1] : id,
    command: match ? match[2] : '',
  };
};

/** For when only a move id is known, like in a url. A Move has its characterId */
export const charIdFromMove = (move: Pick<Move, 'id'>): string =>
  splitMoveId(move.id).characterName.replace(/ /g, '-').toLowerCase();

/** The url of the move page. Without a charId, the character of the move is used */
export const moveUrlFor = (
  gameRouteId: string,
  charId: string | undefined,
  move: Move,
) =>
  `/${gameRouteId}/${charId || move.characterId}/${commandToUrlSegmentEncoded(move.command)}`;

export const hasVideo = (move: Pick<Move, 'ytVideo' | 'video'>) =>
  Boolean(move.ytVideo || move.video);

export const videoFileNameFromMove = (move: Move): string => {
  const { command } = splitMoveId(move.id);
  // generic has both uf+1 and the held UF+1 (and the same for 2), so the held ones get "ufx"
  const name = ['Generic-UF+1', 'Generic-UF+2'].includes(move.id)
    ? command.replace('UF+', 'ufx+')
    : command;
  return `${name
    .toLowerCase()
    .replace(/ /g, '-')
    .replace(/\(/g, '')
    .replace(/\)/g, '')
    .replace(/\*/g, 'x')
    .replace(/:/g, 'j')
    .replace(/#/g, 'j')}.mp4`;
};
