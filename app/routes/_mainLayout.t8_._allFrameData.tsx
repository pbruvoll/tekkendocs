import { data, Outlet, type ShouldRevalidateFunction } from 'react-router';
import { loadFrameDataWithCache } from '~/features/clientCache/frameDataCache';
import { loadT8FrameData } from '~/features/frameData/loadT8FrameData.server';
import { type CharacterFrameDataPage } from '~/types/CharacterFrameDataPage';
import { getCacheControlHeaders } from '~/utils/headerUtils';
import { type Route } from './+types/_mainLayout.t8_._allFrameData';

export type LoaderData = CharacterFrameDataPage;

export const loader = async () => {
  const frameData = await loadT8FrameData('mokujin');

  return data<LoaderData>(frameData, {
    headers: getCacheControlHeaders({ seconds: 60 * 10 }),
  });
};

/** Uses the moves of every character when a page has loaded them already */
export const clientLoader = ({ serverLoader }: Route.ClientLoaderArgs) =>
  loadFrameDataWithCache(serverLoader);
// also on the first page load, so the moves of a server rendered page are cached
clientLoader.hydrate = true as const;

export const shouldRevalidate: ShouldRevalidateFunction = () => false;

export default function AllFrameData() {
  return <Outlet />;
}
