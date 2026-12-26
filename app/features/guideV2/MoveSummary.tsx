import { type Move } from '~/types/Move';
import {
  getBlockFrameColorClasses,
  getHitFrameColorClasses,
  simplifyFrameValue,
} from '~/utils/frameDataViewUtils';

/** The most important frame data of a move, as a row of chips */
export const MoveSummary = ({ move }: { move: Move }) => {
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
