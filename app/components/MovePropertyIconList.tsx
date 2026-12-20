import { type MoveTag, moveTagToDescription } from '~/constants/moveTags';
import {
  type MoveTagIconName,
  moveTagIconNames,
} from '~/features/moveTagIcons/moveTagIcons';
import ChipImg from '~/images/t8/icons/chip.webp';
import FloorBreakImg from '~/images/t8/icons/floor_break.webp';
import HeatImg from '~/images/t8/icons/heat.webp';
import HomingImg from '~/images/t8/icons/homing.webp';
import PowerCrushImg from '~/images/t8/icons/power_crush.webp';
import TornadoImg from '~/images/t8/icons/tornado.webp';
import WallBreakImg from '~/images/t8/icons/wall_break.webp';

import { type Move } from '~/types/Move';

const iconImageByName: Record<MoveTagIconName, string> = {
  chip: ChipImg,
  floor_break: FloorBreakImg,
  heat: HeatImg,
  homing: HomingImg,
  power_crush: PowerCrushImg,
  tornado: TornadoImg,
  wall_break: WallBreakImg,
};

type MovePropertyIconListProps = {
  move: Move;
  size?: 'small' | 'medium';
};

const iconSizeByVariant: Record<
  NonNullable<MovePropertyIconListProps['size']>,
  number
> = {
  small: 24,
  medium: 40,
};

export const MovePropertyIconList = ({
  move,
  size = 'medium',
}: MovePropertyIconListProps) => {
  const moveTags = move.tags || {};
  const tagKeys = Object.keys(moveTags) as MoveTag[];
  const iconSize = iconSizeByVariant[size];

  const propertyIcons = tagKeys
    .map((tagKey) => {
      const iconName = moveTagIconNames[tagKey];
      if (!iconName) {
        return null;
      }
      const title = moveTagToDescription[tagKey] || tagKey;
      return (
        <img
          key={tagKey}
          src={iconImageByName[iconName]}
          alt={title}
          title={title}
          width={iconSize}
          height={iconSize}
          className="shrink-0"
        />
      );
    })
    .filter(Boolean);

  if (propertyIcons.length === 0) {
    return null;
  }

  return <div className="flex gap-1">{propertyIcons}</div>;
};
