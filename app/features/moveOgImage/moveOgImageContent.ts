import { type MoveTag, MoveTags } from '~/constants/moveTags';
import { moveTagIconNames } from '~/features/moveTagIcons/moveTagIcons';
import { type Move } from '~/types/Move';
import { simplifyFrameValue } from '~/utils/frameDataViewUtils';

const maxTags = 4;

const tagLabelsByPriority: Partial<Record<MoveTag, string>> = {
  [MoveTags.HeatEngager]: 'Heat Engager',
  [MoveTags.HeatBurst]: 'Heat Burst',
  [MoveTags.HeatSmash]: 'Heat Smash',
  [MoveTags.RageArt]: 'Rage Art',
  [MoveTags.PowerCrush]: 'Power Crush',
  [MoveTags.Homing]: 'Homing',
  [MoveTags.Tornado]: 'Tornado',
  [MoveTags.WallBreak]: 'Wall Break',
  [MoveTags.FloorBreak]: 'Floor Break',
  [MoveTags.HighCrush]: 'High Crush',
  [MoveTags.LowCrush]: 'Low Crush',
  [MoveTags.Parry]: 'Parry',
  [MoveTags.Spike]: 'Spike',
  [MoveTags.Chip]: 'Chip',
};

// a card has room for big text, so "(back to wall).b,b,UB" reads as
// "back to wall b,b,UB" and "AOP.1+2" as "AOP 1+2". Ellipses like
// "db+3, ... 1+2" keep their dots
const toCardCommand = (command: string) =>
  command
    .replace(/^\(([^()]+)\)[.\s]+(?=\S)/, '$1 ')
    .replace(/(?<=[^\s.])\.(?=[^\s.,])/g, ' ');

export const getMoveOgImageContent = (move: Move) => {
  const hit = simplifyFrameValue(move.hit || '');
  const counterHit = simplifyFrameValue(move.counterHit || '');
  const moveTags = move.tags ?? {};
  return {
    command: toCardCommand(move.command),
    name: move.name || '',
    startup: simplifyFrameValue(move.startup || ''),
    block: simplifyFrameValue(move.block || ''),
    hit,
    counterHit: counterHit !== hit ? counterHit : '',
    tags: (Object.entries(tagLabelsByPriority) as [MoveTag, string][])
      .filter(([tag]) => tag in moveTags)
      .map(([tag, label]) => ({ label, iconName: moveTagIconNames[tag] }))
      .slice(0, maxTags),
  };
};

export type MoveOgImageContent = ReturnType<typeof getMoveOgImageContent>;
