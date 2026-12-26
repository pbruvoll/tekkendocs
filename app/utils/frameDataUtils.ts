import invariant from 'tiny-invariant';
import { StanceNormal } from '~/constants/filterConstants';
import { type MoveTag, MoveTags } from '~/constants/moveTags';
import {
  canDuckHighAfterLowHit,
  isLowHit,
} from '~/features/duckableString/lowHighString';
import { searchMoves } from '~/features/moveSearch/moveSearch';
import { getShortcutFilter } from '~/features/moveSearch/searchShortcuts';
import { newMovesT8s3 } from '~/services/staticDataService';
import { type FavoriteMoves } from '~/types/FavoriteMoves';
import { type HitLevel } from '~/types/FilterTypes';
import { type Move } from '~/types/Move';
import { type MoveFilter } from '~/types/MoveFilter';
import { type SortOrder } from '~/types/SortOrder';
import { type SortSettings } from '~/types/SortSettings';
import { type TableData } from '~/types/TableData';
import { createMoveId } from './moveUtils';
import {
  sortMovesByNumber,
  sortMovesByString,
  sortRowsByNumber,
  sortRowsByString,
} from './sortingUtils';
import { tagStringToRecord } from './tagUtils';

export const frameDataTableToJson = (
  normalFrameData: TableData,
  characterId: string,
): Move[] => {
  invariant(normalFrameData.headers);
  const lowerCaseHeaders = normalFrameData.headers.map((h) => h.toLowerCase());
  const commandIndex = lowerCaseHeaders.indexOf('command');
  const hitLevelIndex = lowerCaseHeaders.indexOf('hit level');
  const damageIndex = lowerCaseHeaders.indexOf('damage');
  const startupIndex = lowerCaseHeaders.indexOf('start up frame');
  const blockIndex = lowerCaseHeaders.indexOf('block frame');
  const hitIndex = lowerCaseHeaders.indexOf('hit frame');
  const counterHitIndex = lowerCaseHeaders.indexOf('counter hit frame');
  const notesIndex = lowerCaseHeaders.indexOf('notes');

  invariant(commandIndex >= 0);
  invariant(hitLevelIndex >= 0);
  invariant(damageIndex >= 0);
  invariant(startupIndex >= 0);
  invariant(blockIndex >= 0);
  invariant(hitIndex >= 0);
  invariant(counterHitIndex >= 0);
  invariant(notesIndex >= 0);

  const tagsIndex = lowerCaseHeaders.indexOf('tags');
  const transitionIndex = lowerCaseHeaders.indexOf('transitions');
  const imageIndex = lowerCaseHeaders.indexOf('image');
  const videoIndex = lowerCaseHeaders.indexOf('video');
  const wavuIdIndex = lowerCaseHeaders.indexOf('wavu id');
  const nameIndex = lowerCaseHeaders.indexOf('name');
  const recoveryIndex = lowerCaseHeaders.indexOf('recovery');
  const recoveryStateIndex = lowerCaseHeaders.indexOf('recovery state');
  const totalFramesIndex = lowerCaseHeaders.indexOf('total frames');
  const characterIdIndex = lowerCaseHeaders.indexOf('character id');
  const ytVideoIndex = lowerCaseHeaders.indexOf('yt video');
  const ytStartIndex = lowerCaseHeaders.indexOf('yt start');
  const ytEndIndex = lowerCaseHeaders.indexOf('yt end');
  const altCommandsIndex = lowerCaseHeaders.indexOf('alt commands');

  // check optional columns
  if (tagsIndex >= 0) {
    invariant(imageIndex >= 0);
    invariant(videoIndex >= 0);
  }

  return normalFrameData.rows.map((row, index) => {
    const moveCharacterId =
      (characterIdIndex >= 0 && row[characterIdIndex]) || characterId;
    return {
      id: row[wavuIdIndex] || createMoveId(moveCharacterId, row[commandIndex]),
      characterId: moveCharacterId,
      moveNumber: index + 1,
      command: row[commandIndex],
      altCommands: row[altCommandsIndex]
        ? row[altCommandsIndex].split(/\r?\n/)
        : undefined,
      name: row[nameIndex],
      hitLevel: row[hitLevelIndex],
      damage: row[damageIndex],
      startup: row[startupIndex],
      block: row[blockIndex],
      hit: row[hitIndex],
      counterHit: row[counterHitIndex],
      notes: row[notesIndex],
      tags: row[tagsIndex] ? tagStringToRecord(row[tagsIndex]) : undefined,
      transitions: row[transitionIndex]
        ? row[transitionIndex].split(',')
        : undefined,
      image: row[imageIndex],
      video: row[videoIndex],
      recovery: row[recoveryIndex],
      recoveryState:
        recoveryStateIndex >= 0 ? row[recoveryStateIndex] : undefined,
      totalFrames: totalFramesIndex >= 0 ? row[totalFramesIndex] : undefined,
      ytVideo:
        ytVideoIndex >= 0 && row[ytVideoIndex]
          ? {
              id: row[ytVideoIndex],
              start: ytStartIndex >= 0 ? row[ytStartIndex] : undefined,
              end: ytEndIndex >= 0 ? row[ytEndIndex] : undefined,
            }
          : undefined,
    };
  });
};

export const applyOverride = (
  moves: Move[],
  overrideNormalFrameData: TableData,
) => {
  invariant(overrideNormalFrameData.headers);
  const lowerCaseHeaders = overrideNormalFrameData.headers.map((h) =>
    h.toLowerCase(),
  );
  const commandIndex = lowerCaseHeaders.indexOf('command');
  const wavuIdIndex = lowerCaseHeaders.indexOf('wavu id');
  const ytVideoIndex = lowerCaseHeaders.indexOf('yt video');
  const ytStartIndex = lowerCaseHeaders.indexOf('yt start');
  const ytEndIndex = lowerCaseHeaders.indexOf('yt end');
  const tagsIndex = lowerCaseHeaders.indexOf('tags');
  const [overrideRecordByCommand, overrideRecordByWavuId] =
    overrideNormalFrameData.rows.reduce<
      [Record<string, Partial<Move>>, Record<string, Partial<Move>>]
    >(
      (current, row) => {
        const [movesByCommand, movesByWavuId] = current;
        const ytVideo = row[ytVideoIndex];
        const tags = row[tagsIndex] ? tagStringToRecord(row[tagsIndex]) : null;
        if (!ytVideo && !tags) {
          return current;
        }

        const overrideMove: Partial<Move> = {};

        if (ytVideo) {
          overrideMove.ytVideo = {
            id: ytVideo,
            start: row[ytStartIndex],
            end: row[ytEndIndex],
          };
        }
        if (tags) {
          overrideMove.tags = tags;
        }
        movesByCommand[row[commandIndex]] = overrideMove;
        movesByWavuId[row[wavuIdIndex]] = overrideMove;
        return current;
      },
      [{}, {}],
    );

  moves.forEach((move, index) => {
    const override =
      overrideRecordByCommand[move.command] ||
      overrideRecordByWavuId[move.id || ''];
    if (override) {
      if (override.ytVideo) {
        move.ytVideo = override.ytVideo;
        // see if this can be video can be used for moves that starts with same command (use video for 1,1,2 also for 1, 1)
        let prevIndex = index - 1;
        while (
          prevIndex >= 0 &&
          !moves[prevIndex].ytVideo &&
          move.command.startsWith(moves[prevIndex].command)
        ) {
          moves[prevIndex].ytVideo = move.ytVideo;
          prevIndex--;
        }
      }
      if (override.tags) {
        move.tags = {
          ...move.tags,
          ...override.tags,
        };
      }
    }
  });
};

export const isHomingMove = (move: Move) => {
  return /homing/i.test(move.notes || '');
};

export const isTornadoMove = (move: Move) => {
  return /tornado/i.test(move.notes || '');
};

export const isBalconyBreak = (move: Move) => {
  return /balcony break/i.test(move.notes || '');
};

export const isReversalBreak = (move: Move) => {
  return /reversal break/i.test(move.notes || '');
};

export const isHeatEngager = (move: Move) => {
  return /heat engager/i.test(move.notes || '');
};

export const isHeatMove = (move: Move) => {
  return move.command?.startsWith('H.');
};

export const isPowerCrush = (move: Move) => {
  return /power crush/i.test(move.notes || '');
};

export const jails = (move: Move) => {
  return /jail/i.test(move.notes || '') && !/not jail/i.test(move.notes || '');
};

export const noJails = (move: Move) => {
  return (
    ((move.hitLevel || '').split(', ').length > 1 &&
      !/jail/i.test(move.notes || '')) ||
    /not jail/i.test(move.notes || '')
  );
};

export const isDuckableString = (move: Move) => {
  if (move.tags?.[MoveTags.Duckable] !== undefined) {
    return true;
  }
  const hits = move.hitLevel?.split(', ') ?? [];
  return (
    hits.at(-1)?.[0]?.toLowerCase() === 'h' &&
    noJails(move) &&
    (!isLowHit(hits.at(-2)) || canDuckHighAfterLowHit(move))
  );
};

export const isSteppableString = (move: Move) => {
  return move.tags?.[MoveTags.Steppable] !== undefined;
};

export const getInterruptibleFrames = (move: Move): number | undefined => {
  const frames = move.tags?.[MoveTags.Interruptible];
  if (!frames) {
    return undefined;
  }
  const framesNumber = parseInt(frames, 10);
  return Number.isNaN(framesNumber) ? undefined : framesNumber;
};

export const getChipDamage = (move: Move): number | undefined => {
  const chipDamage = move.tags?.[MoveTags.Chip];
  if (!chipDamage) {
    return undefined;
  }
  const chipDamageNumber = parseInt(chipDamage, 10);
  return Number.isNaN(chipDamageNumber) ? undefined : chipDamageNumber;
};

export const hitsGrounded = (move: Move) => {
  const lastHitLevel = move.hitLevel?.split(',').pop();
  return !!lastHitLevel && lastHitLevel === lastHitLevel.toUpperCase();
};

export const isChip = (move: Move) => {
  return hasTag(MoveTags.Chip, move);
};

export const isUnblockable = (move: Move) => {
  const hitLevel = move.hitLevel?.split(', ').pop()?.toLowerCase();
  return !!hitLevel && (hitLevel.includes('!') || hitLevel.includes('ub'));
};

export const removesRecoverableHealth = (move: Move) => {
  return /Erases opponent/i.test(move.notes || '');
};

export const recoverFullCrouch = (move: Move) => {
  return (
    move.recoveryState?.split(' ').includes('FC') ||
    move.notes
      .toLowerCase()
      .split('\n')
      .some((s) => s.includes('transition') && s.includes('fc'))
  );
};

// matches a transition verb that actually names a destination. The `enters?` branch
// requires a following word so "Minimum 3f needed to enter (one for each directional)"
// is not treated as a transition, and the last branch picks up the lines about
// backing out of one ("Cancel HAM transition -13 +1 with B")
const transitionVerbRegex =
  /(?:transitions?|cancels?)\s+(?:to|into)\b|\benters?\s+(?![([])\S|\bcancels?\s+(?:\w+\s+){0,3}?transitions?\b/i;

// "Does not transition to DES when using Heat Dash" describes a transition the move
// does not have. Checked after cleaning, so the caveat in "Transition to SIT (Cannot
// cancel)" is already gone by the time it is applied
const negatedTransitionRegex =
  /\b(?:does not|doesn't|do not|don't|won't|will not|cannot|can't|no longer)\s+(?:\w+\s+){0,2}?(?:transitions?|cancels?|enters?)\b/i;

// groups can be nested ("(-12/+41d (-17)/+42a)"), so the innermost one is handled
// first and the ones that are kept are parked behind a placeholder to keep the loop
// from looking at them again. Notes never contain braces of their own
const parenthesesRegex = /(\s*)\(([^()]*)\)/g;
const placeholderRegex = /\{\{(\d+)\}\}/g;

// "(-13/-2)" and "(js17~36, fs37~39)" are frame data and are kept, while
// "(steps left)" and "(does not shift when using Heat Dash)" are prose and are not.
// Frame data always has a number in it and never a word longer than a state prefix
const isFrameData = (text: string) =>
  /\d/.test(text) && !/[A-Za-z]{3,}/.test(text);

// neither "with no input" nor "with 14F delay" says anything about the transition
const noInputRegex = /\s*\bwith no input\b/gi;
const inputDelayRegex = /\s*\bwith \d+\??[fF] delay\??/gi;

// "with input F" -> "with F", "with alternate input d,DF" -> "with d,DF"
const inputWordRegex = /\bwith (?:held |alternate )?input\b/gi;

// the frame window a transition is available in: "on frame 17", "on any frame",
// "from frames 1 to 9", "after 20F". The clause runs until the next "with", an
// "on hit"/"on block" condition, a kept group, a comma or the end of the line
const frameTimingRegex =
  /\s*\b(?:on|at|from|after|in|within|earliest\s+on|delayable\s+up\s+to)\s+(?:any\s+|the\s+)?(?:frames?\b|\d+\??[~-]?\d*\??\s*(?:frames?\b|[fF]\b)).*?(?=\s+with\b|\s+on\s+(?:hit|block)\b|\s*,|\s*\{\{|\s*$)/gi;

// "r24", "r22?", "t41~49", "t1~t3", "r?" — recovery and total frame markers, guarded
// so they cannot bite into a command or a frame value like "i23"
const frameMarkerRegex =
  /(?<![A-Za-z0-9])[rt](?:\d+\??(?:~[rt]?\d+\??)?|\?)(?![A-Za-z0-9])/g;

// in "Cancel to r25 with b,b" the recovery frames are the destination — the move
// just recovers. The "to" goes with them, rather than being left dangling. There can
// be a run of markers ("to t63 r41 with F"), and the lookahead keeps the "to" of
// "Cancel to r34 FC with DB", where a real destination follows the markers
const bareRecoveryDestinationRegex =
  /\s*\b(?:to|into)(?:\s+[rt](?:\d+\??(?:~[rt]?\d+\??)?|\?))+(?=\s*(?:$|,|\{\{|\b(?:with|on|at|from|earliest|automatically)\b))/gi;

// every transition either happens by itself or on an input, so saying so adds nothing
const automaticallyRegex = /\s*\bautomatically\b/gi;

const tidy = (text: string) =>
  text
    .replace(/\s{2,}/g, ' ')
    .replace(/ ,/g, ',')
    .trim()
    .replace(/^[,;/]+|[,.;/]+$/g, '')
    .trim();

const cleanTransitionNote = (note: string): string => {
  // park the parenthesised frame data, drop the parenthesised prose
  const frameDataGroups: string[] = [];
  let parked = note;
  let previous = '';
  while (parked !== previous) {
    previous = parked;
    parked = parked.replace(parenthesesRegex, (_, spacing, text) => {
      const group = tidy(text.replace(frameMarkerRegex, ''));
      if (!group || !isFrameData(group)) {
        return '';
      }
      frameDataGroups.push(`(${group})`);
      return `${spacing}{{${frameDataGroups.length - 1}}}`;
    });
  }

  let cleaned = parked
    .replace(noInputRegex, '')
    .replace(inputDelayRegex, '')
    .replace(inputWordRegex, 'with')
    .replace(automaticallyRegex, '')
    .replace(frameTimingRegex, '')
    .replace(bareRecoveryDestinationRegex, '')
    .replace(frameMarkerRegex, '');

  // a kept group can hold a placeholder of its own, so unpark until none are left
  while (cleaned.includes('{{')) {
    cleaned = cleaned.replace(
      placeholderRegex,
      (_, index) => frameDataGroups[Number(index)],
    );
  }
  // dropping a leading "Automatically" leaves the sentence starting lower case
  return tidy(cleaned).replace(/^[a-z]/, (letter) => letter.toUpperCase());
};

/** the notes lines describing what the move transitions into, lightly cleaned */
export const getTransitionNotes = (move: Move): string[] => {
  return (move.notes || '')
    .split('\n')
    .map((line) =>
      line
        .replace(/\r/g, '')
        .trim()
        .replace(/^\**\s*/, '')
        .trim(),
    )
    .filter(
      (line) => line && !line.includes('[[') && transitionVerbRegex.test(line),
    )
    .map(cleanTransitionNote)
    .filter((note) => note && !negatedTransitionRegex.test(note));
};

export const forcesCrouchOnBlock = (move: Move) => {
  return /\dc/i.test(move.block || '');
};

export const forcesCrouchOnHit = (move: Move) => {
  return /\dc/.test(move.hit || '') || /\dc/.test(move.counterHit || '');
};

export const isCounterHitMove = (move: Move) => {
  if (move.counterHit && move.counterHit !== move.hit) return true;
  if (move.command.startsWith('CH ') || move.command.startsWith('CH.'))
    return true;
  return false;
};

export const hasTag = (tag: MoveTag, move: Move) => {
  return move.tags?.[tag] !== undefined;
};

/**
 * Heat bursts, heat smashes and rage arts also power crush, but are left out,
 * as they are not what you look for
 */
const matchesPowerCrushFilter = (move: Move) =>
  hasTag(MoveTags.PowerCrush, move) &&
  ![MoveTags.HeatBurst, MoveTags.HeatSmash, MoveTags.RageArt].some((tag) =>
    hasTag(tag, move),
  );

/**
 * One hit level per input, such as "m, h" => ["m", "h"]. An input that hits
 * more than once has no space after the comma, such as "L,m,th", and counts
 * as its first hit. Throws such as "th(h)" count as "t"
 */
const getHitLevels = (hitLevel: string | undefined): string[] =>
  (hitLevel ?? '').split(', ').map((part) => part.charAt(0).toLowerCase());

export const filterRows = (
  rows: string[][],
  filter: MoveFilter | undefined,
) => {
  if (!filter) {
    return rows;
  }

  const filterFuncs: ((row: string[]) => boolean)[] = [];
  if (filter.hitLevels?.length) {
    filterFuncs.push((row: string[]) => {
      const lastHitLevel = getHitLevels(row[1]).at(-1);
      return !!filter.hitLevels?.includes(lastHitLevel as HitLevel);
    });
  }

  if (filter.prevHitLevels?.length) {
    filterFuncs.push((row: string[]) => {
      const prevHitLevel = getHitLevels(row[1]).at(-2);
      return !!filter.prevHitLevels?.includes(prevHitLevel as HitLevel);
    });
  }

  if (filter.startupFrameMax !== undefined) {
    const startupFrameMax = filter.startupFrameMax;
    filterFuncs.push((row: string[]) => {
      const startupFrameStr = row[3];
      if (!startupFrameStr) {
        return false;
      }
      return parseInt(startupFrameStr, 10) <= startupFrameMax;
    });
  }

  if (filter.startupFrameMin !== undefined) {
    const startupFrameMin = filter.startupFrameMin;
    filterFuncs.push((row: string[]) => {
      const startupFrameStr = row[3];
      if (!startupFrameStr) {
        return false;
      }
      return parseInt(startupFrameStr, 10) >= startupFrameMin;
    });
  }

  if (filter.blockFrameMax !== undefined) {
    const blockFrameMax = filter.blockFrameMax;
    filterFuncs.push((row: string[]) => {
      const blockFrameStr = row[4];
      if (!blockFrameStr) {
        return false;
      }
      return parseInt(blockFrameStr, 10) <= blockFrameMax;
    });
  }

  if (filter.blockFrameMin !== undefined) {
    const blockFrameMin = filter.blockFrameMin;
    filterFuncs.push((row: string[]) => {
      const blockFrameStr = row[4];
      if (!blockFrameStr) {
        return false;
      }
      return parseInt(blockFrameStr, 10) >= blockFrameMin;
    });
  }

  if (filter.hitFrameMax !== undefined) {
    const hitFrameMax = filter.hitFrameMax;
    filterFuncs.push((row: string[]) => {
      const hitFrameStr = row[5];
      if (!hitFrameStr) {
        return false;
      }
      return parseInt(hitFrameStr, 10) <= hitFrameMax;
    });
  }

  if (filter.hitFrameMin !== undefined) {
    const hitFrameMin = filter.hitFrameMin;
    filterFuncs.push((row: string[]) => {
      const hitFrameStr = row[5];
      if (!hitFrameStr) {
        return false;
      }
      return parseInt(hitFrameStr, 10) >= hitFrameMin;
    });
  }

  if (filter.numHitsMin !== undefined) {
    const numHits = filter.numHitsMin;
    filterFuncs.push((row: string[]) => {
      const moveHits = (row[1] || '').split(',').length;
      return moveHits >= numHits;
    });
  }

  if (filter.numHitsMax !== undefined) {
    const numHits = filter.numHitsMax;
    filterFuncs.push((row: string[]) => {
      const moveHits = (row[1] || '').split(',').length;
      return moveHits <= numHits;
    });
  }

  const propFilters = [
    [filter.balconyBreak, isBalconyBreak],
    [filter.reversalBreak, isReversalBreak],
    [filter.heatEngager, isHeatEngager],
    [filter.homing, isHomingMove],
    [filter.tornado, isTornadoMove],
    [filter.jails, jails],
    [filter.chip, isChip],
    [filter.unblockable, isUnblockable],
    [filter.removeRecoveryHealth, removesRecoverableHealth],
    [filter.recoverFullCrouch, recoverFullCrouch],
    [filter.forcesCrouchOnBlock, forcesCrouchOnBlock],
    [filter.forcesCrouchOnHit, forcesCrouchOnHit],
  ] as const;
  propFilters.forEach(([filterValue, filterFunc]) => {
    if (filterValue) {
      filterFuncs.push((row: string[]) => {
        return filterFunc({
          hitLevel: row[1],
          notes: row[7],
          block: row[4],
          hit: row[5],
          counterHit: row[6],
          recovery: row[8],
        } as Move);
      });
    }
  });

  if (filter.stance && filter.stance.length > 0) {
    const stance = filter.stance;
    filterFuncs.push((row: string[]) => {
      const commandStance = getStance(row[0]);
      return !!(commandStance && stance.includes(commandStance));
    });
  }

  return rows.filter((row) => {
    return filterFuncs.every((ff) => ff(row));
  });
};

const isPerformedFromNeutral = (command: string): boolean =>
  !command.includes('.') && !command.startsWith('ws');

const isStanceCommand = (command: string, stances: string[]): boolean =>
  command.startsWith('ws')
    ? stances.includes('ws')
    : command.includes('.') && stances.includes(command.split('.')[0]);

const startsWithStanceOrMovement = (
  command: string,
  stancesOrMovements: string[],
): boolean => {
  const stanceSplitted = command.split('.', 2);
  return stanceSplitted.length > 1
    ? stancesOrMovements.includes(stanceSplitted[0])
    : stancesOrMovements.some((s) => command.startsWith(s));
};

export const filterMoves = (
  moves: Move[],
  filter: MoveFilter | undefined,
  favorites?: FavoriteMoves,
): Move[] => {
  if (!filter) {
    return moves;
  }

  // A search shortcut, such as "pc" for power crush, is applied as a filter
  // on top of the other filters instead of searching for the text
  const shortcutFilter = getShortcutFilter(filter.searchQuery);
  if (shortcutFilter) {
    const filteredMoves = filterMoves(
      moves,
      { ...filter, searchQuery: undefined },
      favorites,
    );
    return filterMoves(filteredMoves, shortcutFilter);
  }

  const filterFuncs: ((move: Move) => boolean)[] = [];

  if (filter.favorite) {
    filterFuncs.push((move: Move) => {
      if (!move.id) return false;
      return favorites?.has(move.id) === true;
    });
  }

  if (filter.hitLevels?.length) {
    filterFuncs.push((move: Move) => {
      const lastHitLevel = getHitLevels(move.hitLevel).at(-1);
      return !!filter.hitLevels?.includes(lastHitLevel as HitLevel);
    });
  }

  if (filter.prevHitLevels?.length) {
    filterFuncs.push((move: Move) => {
      const prevHitLevel = getHitLevels(move.hitLevel).at(-2);
      return !!filter.prevHitLevels?.includes(prevHitLevel as HitLevel);
    });
  }

  if (filter.character?.length) {
    filterFuncs.push((move: Move) => {
      return !!(
        move.characterId && filter.character?.includes(move.characterId)
      );
    });
  }

  if (filter.startupFrameMax !== undefined) {
    const startupFrameMax = filter.startupFrameMax;
    filterFuncs.push((move: Move) => {
      const startupFrameStr = move.startup;
      if (!startupFrameStr) {
        return false;
      }
      return parseInt(startupFrameStr.replace('i', ''), 10) <= startupFrameMax;
    });
  }

  if (filter.startupFrameMin !== undefined) {
    const startupFrameMin = filter.startupFrameMin;
    filterFuncs.push((move: Move) => {
      const startupFrameStr = move.startup;
      if (!startupFrameStr) {
        return false;
      }
      return parseInt(startupFrameStr.replace('i', ''), 10) >= startupFrameMin;
    });
  }

  if (filter.blockFrameMax !== undefined) {
    const blockFrameMax = filter.blockFrameMax;
    filterFuncs.push((move: Move) => {
      const blockFrameStr = move.block;
      if (!blockFrameStr) {
        return false;
      }
      return parseInt(blockFrameStr, 10) <= blockFrameMax;
    });
  }

  if (filter.blockFrameMin !== undefined) {
    const blockFrameMin = filter.blockFrameMin;
    filterFuncs.push((move: Move) => {
      const blockFrameStr = move.block;
      if (!blockFrameStr) {
        return false;
      }
      return parseInt(blockFrameStr, 10) >= blockFrameMin;
    });
  }

  if (filter.interruptibleMin !== undefined) {
    const interruptibleMin = filter.interruptibleMin;
    filterFuncs.push((move: Move) => {
      const interruptibleFrames = getInterruptibleFrames(move);
      return (
        interruptibleFrames !== undefined &&
        interruptibleFrames >= interruptibleMin
      );
    });
  }

  if (filter.interruptibleMax !== undefined) {
    const interruptibleMax = filter.interruptibleMax;
    filterFuncs.push((move: Move) => {
      const interruptibleFrames = getInterruptibleFrames(move);
      return (
        interruptibleFrames !== undefined &&
        interruptibleFrames <= interruptibleMax
      );
    });
  }

  if (filter.hitFrameMax !== undefined) {
    const hitFrameMax = filter.hitFrameMax;
    filterFuncs.push((move: Move) => {
      const hitFrameStr = move.hit;
      if (!hitFrameStr) {
        return false;
      }
      return parseInt(hitFrameStr, 10) <= hitFrameMax;
    });
  }

  if (filter.hitFrameMin !== undefined) {
    const hitFrameMin = filter.hitFrameMin;
    filterFuncs.push((move: Move) => {
      const hitFrameStr = move.hit;
      if (!hitFrameStr) {
        return false;
      }
      return parseInt(hitFrameStr, 10) >= hitFrameMin;
    });
  }

  if (filter.numHitsMin !== undefined) {
    const numHits = filter.numHitsMin;
    filterFuncs.push((move: Move) => {
      const moveHits = (move.hitLevel || '').split(',').length;
      return moveHits >= numHits;
    });
  }

  if (filter.numHitsMax !== undefined) {
    const numHits = filter.numHitsMax;
    filterFuncs.push((move: Move) => {
      const moveHits = (move.hitLevel || '').split(',').length;
      return moveHits <= numHits;
    });
  }

  if (filter.moveList) {
    const moveList = filter.moveList.toLowerCase();
    if (moveList === 's3new') {
      filterFuncs.push((move: Move) => {
        return !!move.id && newMovesT8s3.has(move.id);
      });
    }
  }

  const propFilters = [
    [filter.balconyBreak, isBalconyBreak],
    [filter.reversalBreak, isReversalBreak],
    [filter.heatSmash, (move: Move) => hasTag('hs', move)],
    [filter.heatEngager, isHeatEngager],
    [filter.homing, (move: Move) => hasTag(MoveTags.Homing, move)],
    [filter.tornado, isTornadoMove],
    [filter.jails, jails],
    [filter.noJails, noJails],
    [filter.duckableString, isDuckableString],
    [filter.hitsGrounded, hitsGrounded],
    [filter.video, (move: Move) => !!(move.ytVideo || move.video)],
    [filter.noVideo, (move: Move) => !(move.ytVideo || move.video)],
    [filter.embeddedVideo, (move: Move) => !!move.video],
    [filter.noEmbeddedVideo, (move: Move) => !move.video],
    [filter.chip, isChip],
    [filter.unblockable, isUnblockable],
    [filter.removeRecoveryHealth, removesRecoverableHealth],
    [filter.recoverFullCrouch, recoverFullCrouch],
    [filter.forcesCrouchOnBlock, forcesCrouchOnBlock],
    [filter.forcesCrouchOnHit, forcesCrouchOnHit],
    [filter.counterHit, isCounterHitMove],
    [filter.powerCrush, matchesPowerCrushFilter],
    [filter.highCrush, (move: Move) => hasTag('cs', move)],
    [filter.lowCrush, (move: Move) => hasTag('js', move)],
    [filter.parry, (move: Move) => hasTag('ps', move)],
    [filter.spike, (move: Move) => hasTag('spk', move)],
    [filter.steppable, isSteppableString],
    [filter.wallCrush, (move: Move) => hasTag('wc', move)],
    [filter.elbow, (move: Move) => hasTag('elb', move)],
    [filter.knee, (move: Move) => hasTag('kne', move)],
    [filter.head, (move: Move) => hasTag('hed', move)],
    [filter.shoulder, (move: Move) => hasTag('shd', move)],
    [filter.hip, (move: Move) => hasTag('hip', move)],
    [filter.weapon, (move: Move) => hasTag('wpn', move)],
    [filter.floorBreak, (move: Move) => hasTag('fbr', move)],
  ] as const;
  propFilters.forEach(([filterValue, filterFunc]) => {
    if (filterValue) {
      filterFuncs.push((move: Move) => {
        return filterFunc(move);
      });
    }
  });

  if (filter.stance && filter.stance.length > 0) {
    const stance = filter.stance;
    filterFuncs.push((move: Move) => {
      if (!move.command) return false;
      if (stance.includes(StanceNormal)) {
        return (
          isPerformedFromNeutral(move.command) &&
          getHitLevels(move.hitLevel).at(-1) !== 't'
        );
      }
      return (
        startsWithStanceOrMovement(move.command, stance) ||
        !!move.altCommands?.some((alt) => isStanceCommand(alt, stance))
      );
    });
  }

  if (filter.transition && filter.transition.length > 0) {
    const transition = filter.transition;
    filterFuncs.push((move: Move) => {
      return !!move.transitions?.some((t) => transition.includes(t));
    });
  }

  const filteredMoves = moves.filter((move) => {
    return filterFuncs.every((ff) => ff(move));
  });

  // Search last, as it is the most expensive filter. It also ranks the moves,
  // an explicit sort is applied afterwards
  return filter.searchQuery
    ? searchMoves(filteredMoves, filter.searchQuery)
    : filteredMoves;
};

const isColumnNumericMap: Set<string> = new Set<string>([
  'damage',
  'start up frame',
  'block frame',
  'hit frame',
  'counter hit frame',
]);

export const sortRows = (
  rows: string[][],
  headers: string[],
  orderByColumnName: string,
  sortDirection: SortOrder,
) => {
  const orderByColumnIndex = orderByColumnName
    ? headers.findIndex((h) => h.toLowerCase() === orderByColumnName)
    : -1;
  if (orderByColumnIndex >= 0) {
    if (isColumnNumericMap.has(orderByColumnName)) {
      return sortRowsByNumber(
        rows,
        orderByColumnIndex,
        sortDirection === 'asc',
      );
    }
    return sortRowsByString(rows, orderByColumnIndex, sortDirection === 'asc');
  }
  return rows;
};

export const sortMovesV2 = (
  moves: Move[],
  sortSettings: SortSettings | undefined,
) => {
  if (!sortSettings) {
    return moves;
  }
  const asc = sortSettings.sortDirection === 'asc';
  switch (sortSettings.sortByKey) {
    case 'command': {
      return sortMovesByString(moves, (move: Move) => move.command, asc);
    }
    case 'hitLevel': {
      return sortMovesByString(
        moves,
        (move: Move) => move.hitLevel.split(', ').pop() || '',
        asc,
      );
    }
    case 'damage': {
      return sortMovesByNumber(
        moves,
        (move: Move) => move.damage.split(',').pop() || '',
        asc,
      );
    }
    case 'startup': {
      return sortMovesByNumber(moves, (move: Move) => move.startup, asc);
    }
    case 'block': {
      return sortMovesByNumber(moves, (move: Move) => move.block, asc);
    }
    case 'hit': {
      return sortMovesByNumber(moves, (move: Move) => move.hit, asc);
    }
    case 'counterHit': {
      return sortMovesByNumber(moves, (move: Move) => move.counterHit, asc);
    }
    case 'recovery': {
      return sortMovesByNumber(moves, (move: Move) => move.recovery || '', asc);
    }
    case 'totalFrames': {
      return sortMovesByNumber(
        moves,
        (move: Move) => move.totalFrames || '',
        asc,
      );
    }
    case 'interruptible': {
      return sortMovesByNumber(
        moves,
        (move: Move) => move.tags?.[MoveTags.Interruptible] || '',
        asc,
      );
    }
    case 'chip': {
      // moves with the chip tag but no amount sort after the moves with a known
      // amount, and moves without chip damage sort last. Which sentinel is the
      // "last" one depends on the direction the numbers are compared in
      const unknownAmount = asc ? '-1' : '1000';
      const noChipDamage = asc ? '-2' : '1001';
      return sortMovesByNumber(
        moves,
        (move: Move) => {
          const chipDamage = move.tags?.[MoveTags.Chip];
          if (chipDamage === undefined) {
            return noChipDamage;
          }
          return chipDamage || unknownAmount;
        },
        asc,
      );
    }
    case `notes`: {
      return sortMovesByNumber(
        moves,
        (move: Move) => move.tags?.js || move.tags?.cs || move.tags?.pc || '',
        asc,
      );
    }
    case 'highCrush': {
      return sortMovesByNumber(
        moves,
        (move: Move) => (move.tags?.cs ?? '100') || '90', // if no cs, use 100 to make it sort last, if no value for cs, make it 90 to sort after moves with a cs value
        asc,
      );
    }
    case 'lowCrush': {
      return sortMovesByNumber(
        moves,
        (move: Move) => (move.tags?.js ?? '100') || '90',
        asc,
      );
    }
  }
  return moves;
};

export const getStances = (moves: Move[]): Set<string> => {
  const allStances = moves.reduce((stanceSet, move) => {
    if (move.hitLevel.startsWith('t')) {
      return stanceSet;
    }
    const stance = getStance(move.command);
    if (stance) {
      stanceSet.add(stance);
    }
    return stanceSet;
  }, new Set<string>());
  const stances = new Set(
    Array.from(allStances).filter(
      (stance) =>
        ![
          'r',
          'back',
          'left',
          'right',
          'otg',
          'ch',
          'p',
          '(during',
          '(back',
          '(face',
        ].includes(stance.toLowerCase()) && !stance.includes(','),
    ),
  );
  return stances;
};

export const getStance = (command: string): string | undefined => {
  if (command.startsWith('ws')) {
    return 'ws';
  }
  const splitted = command.split(/[ .]/);
  return splitted.length > 1 && splitted[0] ? splitted[0] : undefined;
};

const baseMovements = new Set([
  '',
  'f',
  'df',
  'd',
  'db',
  'b',
  'ub',
  'u',
  'uf',
  'qcf',
  'qcb',
  'hcf',
]);
// allKnwonStates = ['r', 'h', 'ws', "bt", "wr", "ch", 'ss', 'fc', 'hfc', '(back to wall)', "tackle", "(during enemy wall stun)", "(face down)"]
const knownStates = new Set([
  'r',
  'ws',
  'bt',
  'ss',
  'fc',
  'hfc',
  'p',
  'h',
  'otg',
  'wr',
  'ch',
  '(back to wall)',
  'tackle',
  '(during enemy wall stun)',
  '(airborne)',
  '(face down)',
]);

export type MoveFilterTypes = {
  movements: string[];
  states: string[];
  stances: string[];
  transitions: string[];
};

export const getMoveFilterTypes = (moves: Move[]): MoveFilterTypes => {
  const allStances = new Set<string>();
  const allTransitions = new Set<string>();
  const movements = new Set<string>();

  moves.forEach((move) => {
    if (move.hitLevel.startsWith('t')) {
      return;
    }

    if (move.transitions && move.transitions.length > 0) {
      move.transitions.forEach((transition) => {
        allTransitions.add(transition);
      });
    }

    if (move.command.startsWith('ws')) {
      allStances.add('ws');
      return;
    }
    const splittedMovement = move.command.split(/[\d+]/, 2);
    if (splittedMovement.length > 1) {
      const lowerCase = splittedMovement[0].toLowerCase();
      if (baseMovements.has(lowerCase.split(',', 1)[0])) {
        movements.add(lowerCase);
        return;
      }
    }
    const splittedStance = move.command.split('.', 2);
    if (
      splittedStance.length > 1 &&
      splittedStance[0] &&
      !splittedStance[0].includes(',')
    ) {
      allStances.add(splittedStance[0]);
      return;
    }
  });

  const stances: string[] = [];
  const states: string[] = [StanceNormal];
  Array.from(allStances).forEach((stance) => {
    if (knownStates.has(stance.toLowerCase())) {
      states.push(stance);
    } else {
      stances.push(stance);
    }
  });

  return {
    movements: Array.from(movements),
    stances,
    states,
    transitions: Array.from(allTransitions),
  };
};

export const splitMoveCommand = (command: string): string[] => {
  return command.split(/(?<=\d),/);
};

/** If a command starts with another one. "3+4,4" does not start with "3", since
 * 3+4 is another input. "f,n,d,DF+4" does start with "f,n,d,DF" */
const startsWithCommand = (command: string, start: string): boolean =>
  command.startsWith(start) &&
  !(/\d$/.test(start) && command[start.length] === '+');

export const getRelatedMoves = (move: Move, moves: Move[]): Move[] => {
  const parts = splitMoveCommand(move.command);
  return moves
    .filter((m) => {
      if (!m.command || !move.command || m.command === move.command) {
        return false;
      }

      const mParts = splitMoveCommand(m.command);

      // is ancestor
      if (mParts.length < parts.length) {
        return startsWithCommand(move.command, m.command);
      }

      // is sibling
      if (parts.length === mParts.length) {
        return (
          m.command.replace(/\*/g, '').replace(/H\./g, '') ===
            move.command.replace(/\*/g, '').replace(/H\./g, '') ||
          (parts.length > 1 &&
            parts.slice(0, -1).join('') === mParts.slice(0, -1).join(''))
        );
      }

      // is descendant
      return startsWithCommand(m.command, move.command);
    })
    .sort(
      (a, b) =>
        (splitMoveCommand(a.command).length === parts.length ? 1 : 0) -
        (splitMoveCommand(b.command).length === parts.length ? 1 : 0),
    );
};
