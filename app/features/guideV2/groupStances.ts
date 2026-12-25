import { type Stance } from '~/features/guides/GuideData';

/** The sheet lists each stance followed by its moves. Gives one group per stance, with the stance first */
export const groupStances = (stances: Stance[]): Stance[][] => {
  const groups: Stance[][] = [];
  for (const entry of stances) {
    const current = groups.at(-1);
    if (entry.type === 'stance' || !current) {
      groups.push([entry]);
    } else {
      current.push(entry);
    }
  }
  return groups;
};
