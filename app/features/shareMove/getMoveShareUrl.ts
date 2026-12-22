import { commandToUrlSegment } from '~/utils/moveUtils';

const percentEncode = (text: string): string =>
  Array.from(
    text,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
  ).join('');

/**
 * Chat apps often leave punctuation at the end out of the link, and read `*` as
 * markdown. A shortened link can open another move, so those are encoded.
 */
export const getMoveShareUrl = (
  origin: string,
  characterId: string,
  command: string,
): string => {
  const segment = commandToUrlSegment(command).replace(
    /[*()]|\.+$/g,
    percentEncode,
  );
  return `${origin}/t8/${characterId}/${segment}`;
};
