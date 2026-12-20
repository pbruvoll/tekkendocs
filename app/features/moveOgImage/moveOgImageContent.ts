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

export const getMoveOgImageContent = (move: Move) => {
  const hit = simplifyFrameValue(move.hit || '');
  const counterHit = simplifyFrameValue(move.counterHit || '');
  const moveTags = move.tags ?? {};
  return {
    command: move.command,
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
