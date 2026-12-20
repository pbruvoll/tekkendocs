import { type MoveTag, MoveTags } from '~/constants/moveTags';

export type MoveTagIconName =
  | 'chip'
  | 'floor_break'
  | 'heat'
  | 'homing'
  | 'power_crush'
  | 'tornado'
  | 'wall_break';

export const moveTagIconNames: Partial<Record<MoveTag, MoveTagIconName>> = {
  [MoveTags.Chip]: 'chip',
  [MoveTags.FloorBreak]: 'floor_break',
  [MoveTags.HeatEngager]: 'heat',
  [MoveTags.Homing]: 'homing',
  [MoveTags.Spike]: 'floor_break',
  [MoveTags.PowerCrush]: 'power_crush',
  [MoveTags.Tornado]: 'tornado',
  [MoveTags.WallBreak]: 'wall_break',
};
