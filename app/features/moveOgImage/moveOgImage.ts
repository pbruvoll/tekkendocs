import { type Move } from '~/types/Move';
import { commandToUrlSegment } from '~/utils/moveUtils';
import { getMoveOgImageContent } from './moveOgImageContent';

export const ogImageSize = { width: 1200, height: 630 };

// enabled for some characters at a time, since each new card is rendered on the
// server and blocks it for a moment
const charactersWithGeneratedOgImage = [
  'bryan',
  'devil-jin',
  'dragunov',
  'hwoarang',
  'jin',
  'kazuya',
  'king',
  'law',
  'lili',
  'nina',
  'roger-jr',
];

export const hasGeneratedOgImage = (characterId: string) =>
  charactersWithGeneratedOgImage.includes(characterId);

// bump when the look of the card changes, so cached images are replaced
const cardDesignVersion = 4;

const fnv1aHash = (text: string): string => {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
};

export const getMoveOgImage = (characterId: string, move: Move) => {
  const fileName = `${commandToUrlSegment(move.command)}.png`;
  const version = fnv1aHash(
    JSON.stringify({ cardDesignVersion, content: getMoveOgImageContent(move) }),
  );
  return {
    url: `/t8/${characterId}/${fileName}?v=${version}`,
    ...ogImageSize,
  };
};
