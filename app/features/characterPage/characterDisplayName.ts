/** Mokujin holds the frame data for every character, so it is presented as
    "All Characters" rather than as a character of its own. Generic holds the
    moves every character shares, like throws and 2+3. */
export const getCharacterDisplayName = (characterName: string): string => {
  if (characterName === 'mokujin') {
    return 'All Characters';
  }
  if (characterName === 'generic') {
    return 'Generic Moves';
  }
  return characterName;
};
