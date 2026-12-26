import {
  type GuidePartTextKey,
  type GuideSectionKey,
  type GuideTexts,
  getGuideSectionId,
} from '~/features/guideLanguage/texts/guideTexts';
import { type GuideData } from '~/features/guides/GuideData';

/** The key moves up to this number are the top moves, the rest are notable moves */
export const topMovesCount = 10;

export type GuidePartKey = GuidePartTextKey | 'combos' | 'externalResources';

/** "combos" is only the title of a part here, its own list is "stapleCombos" */
export type GuidePageSectionKey = Exclude<GuideSectionKey, 'combos'>;

export type GuidePart = {
  key: GuidePartKey;
  /** In page order */
  sections: GuidePageSectionKey[];
};

const guideParts: GuidePart[] = [
  {
    key: 'overview',
    sections: [
      'aboutTheAuthor',
      'introduction',
      'strengths',
      'weaknesses',
      'heatSystem',
      'gamePlan',
      'installments',
      'matchups',
    ],
  },
  {
    key: 'moves',
    sections: [
      'topMoves',
      'punishers',
      'notableMoves',
      'stances',
      'panicMoves',
      'frameTraps',
    ],
  },
  {
    key: 'combos',
    sections: [
      'stapleCombos',
      'beginnerCombos',
      'comboEnders',
      'wallCombos',
      'smallCombos',
    ],
  },
  {
    key: 'playingAgainst',
    sections: ['defensiveTips', 'defensiveMoveHandling', 'knowledgeChecks'],
  },
  { key: 'externalResources', sections: ['externalResources'] },
];

/** A part can be named after its only section, which then has no heading of its own */
export const isPartTitle = (section: GuideSectionKey) =>
  guideParts.some(({ key }) => key === section);

const partIds: Record<GuidePartTextKey, string> = {
  overview: 'overview',
  moves: 'moves',
  playingAgainst: 'playing-against',
};

/** The other parts use the title and anchor id of the section with the same key */
const hasOwnTitle = (key: GuidePartKey): key is GuidePartTextKey =>
  key in partIds;

/** Anchor id of a part. Like the section ids it is the same in every language */
export const getGuidePartId = (key: GuidePartKey) =>
  hasOwnTitle(key) ? partIds[key] : getGuideSectionId(key);

export const getGuidePartTitle = (key: GuidePartKey, texts: GuideTexts) =>
  hasOwnTitle(key) ? texts.parts[key] : texts.sections[key];

const hasContent = (
  section: GuidePageSectionKey,
  guide: Partial<GuideData>,
): boolean => {
  switch (section) {
    case 'aboutTheAuthor':
      return !!guide.aboutAuthor?.length;
    case 'topMoves':
      return !!guide.keyMoves?.length;
    case 'notableMoves':
      return (guide.keyMoves?.length ?? 0) > topMovesCount;
    case 'punishers':
      return !!(
        guide.standingPunishers?.length ||
        guide.crouchingPunishers?.length ||
        guide.whiffPunishers?.length
      );
    case 'stapleCombos':
      return !!guide.combos?.length;
    case 'beginnerCombos':
      return !!guide.combosBeginner?.length;
    case 'defensiveMoveHandling':
      return !!guide.defensiveMoves?.length;
    case 'matchups':
      return !!(guide.goodMatchups?.length || guide.badMatchups?.length);
    default:
      return !!guide[section]?.length;
  }
};

/** The parts of the page with the sections a guide has content for, in page order */
export const getGuideParts = (guide: Partial<GuideData>): GuidePart[] =>
  guideParts
    .map((part) => ({
      ...part,
      sections: part.sections.filter((section) => hasContent(section, guide)),
    }))
    .filter(({ sections }) => sections.length > 0);
