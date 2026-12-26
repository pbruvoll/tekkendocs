import { createContext } from 'react';
import { type Move } from '~/types/Move';

/** Lets a page handle clicks on the move links in it, for example to show a
 * preview. Without a provider they are plain links */
export const MoveLinkClickContext = createContext<
  ((event: React.MouseEvent<HTMLAnchorElement>, move: Move) => void) | undefined
>(undefined);
