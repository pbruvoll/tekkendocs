import { type MoveTag, MoveTags } from '~/constants/moveTags';
import {
  type MoveTagIconName,
  moveTagIconNames,
} from '~/features/moveTagIcons/moveTagIcons';
import { type Move } from '~/types/Move';
import {
  getInterruptibleFrames,
  isDuckableString,
  isSteppableString,
} from '~/utils/frameDataUtils';
import { simplifyFrameValue } from '~/utils/frameDataViewUtils';

export type CardTagIconName = MoveTagIconName | 'duckable' | 'steppable';
export type CardTag = { label: string; iconName?: CardTagIconName };

const cardTag =
  (tag: MoveTag, label: string) =>
  (move: Move): CardTag | undefined =>
    tag in (move.tags ?? {})
      ? { label, iconName: moveTagIconNames[tag] }
      : undefined;

const duckableTag = (move: Move): CardTag | undefined =>
  isDuckableString(move)
    ? { label: 'Duckable', iconName: 'duckable' }
    : undefined;

const steppableTag = (move: Move): CardTag | undefined => {
  if (!isSteppableString(move)) return undefined;
  const direction = move.tags?.[MoveTags.Steppable];
  const hasOneDirection = direction && direction !== 'SS';
  return {
    label: hasOneDirection ? `Steppable ${direction}` : 'Steppable',
    iconName: 'steppable',
  };
};

const interruptibleTag = (move: Move): CardTag | undefined => {
  const frames = getInterruptibleFrames(move);
  return frames === undefined
    ? undefined
    : { label: `Interruptible i${frames}` };
};

// the card leaves out the last ones when there is no room for all
const tagsByPriority = [
  cardTag(MoveTags.HeatEngager, 'Heat Engager'),
  cardTag(MoveTags.HeatBurst, 'Heat Burst'),
  cardTag(MoveTags.HeatSmash, 'Heat Smash'),
  cardTag(MoveTags.RageArt, 'Rage Art'),
  cardTag(MoveTags.PowerCrush, 'Power Crush'),
  cardTag(MoveTags.Homing, 'Homing'),
  cardTag(MoveTags.Tornado, 'Tornado'),
  duckableTag,
  steppableTag,
  interruptibleTag,
  cardTag(MoveTags.HighCrush, 'High Crush'),
  cardTag(MoveTags.LowCrush, 'Low Crush'),
  cardTag(MoveTags.Parry, 'Parry'),
  cardTag(MoveTags.WallBreak, 'Wall Break'),
  cardTag(MoveTags.FloorBreak, 'Floor Break'),
  cardTag(MoveTags.Spike, 'Spike'),
  cardTag(MoveTags.Chip, 'Chip'),
];

// a card has room for big text, so "(back to wall).b,b,UB" reads as
// "back to wall b,b,UB" and "AOP.1+2" as "AOP 1+2". Ellipses like
// "db+3, ... 1+2" keep their dots
const toCardCommand = (command: string) =>
  command
    .replace(/^\(([^()]+)\)[.\s]+(?=\S)/, '$1 ')
    .replace(/(?<=[^\s.])\.(?=[^\s.,])/g, ' ');

// keeps the case, since a capital letter means that the hit also hits grounded
const toCardHitLevel = (hitLevel: string) =>
  hitLevel
    .split(',')
    .map((hit) => hit.trim())
    .join(' ');

// "+29d", "+14g" and "+34a (+24)" keep the letters, since they tell if the
// opponent is knocked down (d), launched (a), crouching (c) or can guard (g)
const toCardFrameValue = (frames: string) => {
  const value = simplifyFrameValue(frames);
  const afterValue = frames.slice(frames.indexOf(value) + value.length);
  return value + (afterValue.match(/^[a-z]+/i)?.[0] ?? '');
};

const maxDamageTextLength = 8;

// strings get the total. Damage in round brackets is for another situation, so
// it is left out. Notations that can not be added up, like "7/15" and "55+",
// are kept when they are short
const toCardDamage = (damage: string) => {
  const text = damage.replace(/\([^)]*\)/g, '').trim();
  const isList = /^\d+(\s*,\s*\d+)+$/.test(text);
  if (isList) {
    const total = text.split(',').reduce((sum, hit) => sum + Number(hit), 0);
    return { label: 'Total damage', value: total.toString() };
  }
  return {
    label: 'Damage',
    value: text.length <= maxDamageTextLength ? text : '',
  };
};

export const getMoveOgImageContent = (move: Move) => {
  const hit = toCardFrameValue(move.hit || '');
  const counterHit = toCardFrameValue(move.counterHit || '');
  return {
    command: toCardCommand(move.command),
    // the card font has no full-width characters, like the ＞ in one Raven move
    name: (move.name || '').normalize('NFKC'),
    startup: simplifyFrameValue(move.startup || ''),
    hitLevel: toCardHitLevel(move.hitLevel || ''),
    damage: toCardDamage(move.damage || ''),
    block: toCardFrameValue(move.block || ''),
    hit,
    counterHit: counterHit !== hit ? counterHit : '',
    tags: tagsByPriority.flatMap((getTag) => getTag(move) ?? []),
  };
};

export type MoveOgImageContent = ReturnType<typeof getMoveOgImageContent>;
