import { redirect } from 'react-router';
import { getCacheControlHeaders } from '~/utils/headerUtils';
import { type Route } from './+types/og.t8.$character.$move';

const oneDayInSeconds = 60 * 60 * 24;

// The move card image moved from /og/t8/<character>/<move>.png to
// /t8/<character>/<move>.png. This redirect keeps links that Discord, X and
// others already cached working. We plan to remove it once those caches have
// expired.
export const loader = ({ request }: Route.LoaderArgs) => {
  const { pathname, search } = new URL(request.url);
  return redirect(`${pathname.replace(/^\/og/, '')}${search}`, {
    status: 301,
    headers: getCacheControlHeaders({ seconds: oneDayInSeconds }),
  });
};
