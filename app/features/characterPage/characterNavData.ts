import { characterGuideAuthors } from '~/services/staticDataService';
import { type NavLinkInfo } from './Nav';

/** Links are relative to the character layout route, so they resolve the same
    way no matter which sub page is active. */
const frameDataLink: NavLinkInfo = { link: '', displayName: 'Frame data' };
const guideLink: NavLinkInfo = { link: 'guide', displayName: 'Guide' };
const flashCardLink: NavLinkInfo = {
  link: 'flashcard',
  displayName: 'Flash card',
};
const remainingLinks: NavLinkInfo[] = [
  { link: 'meta', displayName: 'Cheat sheet' },
  { link: 'antistrat', displayName: 'Anti strats' },
  flashCardLink,
];

export const getCharacterNavData = (characterName: string): NavLinkInfo[] => {
  // all characters (mokujin) and the generic moves have no cheat sheet or anti strats
  if (characterName === 'mokujin' || characterName === 'generic') {
    return [frameDataLink, flashCardLink];
  }
  return characterGuideAuthors.T8[characterName]
    ? [frameDataLink, guideLink, ...remainingLinks]
    : [frameDataLink, ...remainingLinks];
};
