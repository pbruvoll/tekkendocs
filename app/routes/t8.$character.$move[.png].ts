import { redirect } from 'react-router';
import { characterInfoT8List } from '~/constants/characterInfoListT8';
import { loadT8FrameData } from '~/features/frameData/loadT8FrameData.server';
import { getMoveOgImage } from '~/features/moveOgImage/moveOgImage';
import { getMoveOgImageContent } from '~/features/moveOgImage/moveOgImageContent';
import { renderMoveOgImage } from '~/features/moveOgImage/renderMoveOgImage.server';
import { getCacheControlHeaders } from '~/utils/headerUtils';
import { commandToUrlSegment } from '~/utils/moveUtils';
import { type Route } from './+types/t8.$character.$move[.png]';

const oneDayInSeconds = 60 * 60 * 24;
const thirtyDaysInSeconds = 30 * oneDayInSeconds;
const fiveMinutesInSeconds = 60 * 5;

export const loader = async ({ params, request }: Route.LoaderArgs) => {
  const characterId = params.character.toLowerCase();
  const moveUrlSegment = params.move;
  // every character has a card, but only some link it as their og:image yet
  const character = characterInfoT8List.find((c) => c.id === characterId);
  if (!character) {
    throw new Response(null, { status: 404 });
  }

  const { moves } = await loadT8FrameData(characterId);
  const move = moves.find(
    (m) => commandToUrlSegment(m.command) === moveUrlSegment,
  );
  if (!move) {
    throw new Response(null, { status: 404, statusText: 'Move not found' });
  }

  // any other spelling of the url, even one that decodes to the same params, is a
  // new cdn cache key that would make the server render again
  const image = getMoveOgImage(characterId, move);
  const requestedUrl = new URL(request.url);
  const canonicalUrl = new URL(image.url, requestedUrl.origin);
  const isCanonicalImageUrl =
    requestedUrl.pathname === canonicalUrl.pathname &&
    requestedUrl.search === canonicalUrl.search;
  if (!isCanonicalImageUrl) {
    return redirect(image.url, {
      headers: getCacheControlHeaders({ seconds: fiveMinutesInSeconds }),
    });
  }

  const png = await renderMoveOgImage({
    characterId,
    characterName: character.displayName,
    content: getMoveOgImageContent(move),
  });

  return new Response(new Uint8Array(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': `public, max-age=${oneDayInSeconds}, s-maxage=${thirtyDaysInSeconds}`,
    },
  });
};
