import { type Move } from '~/types/Move';
import { compressCommand, getCommands } from '~/utils/commandUtils';
import {
  getBlockFrameColorClasses,
  getHitFrameColorClasses,
  simplifyFrameValue,
} from '~/utils/frameDataViewUtils';

/** The frame data of the first move in a guide command */
export const MoveSummary = ({
  command,
  compressedCommandMap,
}: {
  command: string;
  compressedCommandMap: Record<string, Move>;
}) => {
  const move =
    compressedCommandMap[
      compressCommand(getCommands(command, compressedCommandMap)[0])
    ];
  if (!move) return null;
  const hitColor = (value: string) =>
    getHitFrameColorClasses(simplifyFrameValue(value));
  const items = [
    { value: move.hitLevel },
    { value: move.startup?.split(',')[0] },
    {
      value: move.block,
      label: 'oB',
      color: getBlockFrameColorClasses(simplifyFrameValue(move.block || '')),
    },
    { value: move.hit, label: 'oH', color: hitColor(move.hit || '') },
    {
      value: move.counterHit,
      label: 'oCH',
      color: hitColor(move.counterHit || ''),
    },
  ].filter((item) => item.value);

  return items.map(({ value, label, color }) => (
    <span
      key={label ?? value}
      dir="ltr"
      className="rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground tabular-nums"
    >
      <span className={color}>{value}</span>
      {label && ` ${label}`}
    </span>
  ));
};
