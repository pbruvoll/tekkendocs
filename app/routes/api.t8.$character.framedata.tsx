import { data, type LoaderFunctionArgs } from 'react-router';
import { loadT8FrameData } from '~/features/frameData/loadT8FrameData.server';
import { type Game } from '~/types/Game';
import { getCharacterFromParams } from '~/utils/characterRoute.utils.server';
import { getStances } from '~/utils/frameDataUtils';
import { getCacheControlHeaders } from '~/utils/headerUtils';

export const loader = async ({ params }: LoaderFunctionArgs) => {
  const characterId = getCharacterFromParams(params);

  const game: Game = 'T8';

  const { characterName, editUrl, moves } = await loadT8FrameData(characterId);
  const stances = Array.from(getStances(moves));
  const loaderData = {
    characterName,
    editUrl,
    game,
    framesNormal: moves,
    stances,
  };

  return data(loaderData, {
    headers: getCacheControlHeaders({ seconds: 60 * 5 }),
  });
};
