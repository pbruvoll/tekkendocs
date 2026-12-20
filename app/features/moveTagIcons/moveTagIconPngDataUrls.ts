import chip from '~/images/t8/icons/chip.png?inline';
import floorBreak from '~/images/t8/icons/floor_break.png?inline';
import heat from '~/images/t8/icons/heat.png?inline';
import homing from '~/images/t8/icons/homing.png?inline';
import powerCrush from '~/images/t8/icons/power_crush.png?inline';
import tornado from '~/images/t8/icons/tornado.png?inline';
import wallBreak from '~/images/t8/icons/wall_break.png?inline';
import { type MoveTagIconName } from './moveTagIcons';

export const moveTagIconPngDataUrls: Record<MoveTagIconName, string> = {
  chip,
  floor_break: floorBreak,
  heat,
  homing,
  power_crush: powerCrush,
  tornado,
  wall_break: wallBreak,
};
