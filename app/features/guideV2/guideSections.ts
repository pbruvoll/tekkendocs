import { type GuideSectionKey } from '~/features/guideLanguage/texts/guideTexts';
import { type GuideData } from '~/features/guides/GuideData';

/** The key moves up to this number are the top moves, the rest are notable moves */
export const topMovesCount = 10;

/** Sections shown indented in the navigation, since they belong to the one above */
export const subSections: ReadonlySet<GuideSectionKey> = new Set([
  'beginnerCombos',
  'comboEnders',
  'wallCombos',
  'smallCombos',
]);

/** The sections a guide has content for, in the order they are on the page */
export const getGuideSections = (
  guide: Partial<GuideData>,
): GuideSectionKey[] => {
  const sections: [GuideSectionKey, boolean][] = [
    ['aboutTheAuthor', !!guide.aboutAuthor?.length],
    ['introduction', !!guide.introduction?.length],
    ['strengths', !!guide.strengths?.length],
    ['weaknesses', !!guide.weaknesses?.length],
    ['heatSystem', !!guide.heatSystem?.length],
    ['gamePlan', !!guide.gamePlan?.length],
    ['installments', !!guide.installments?.length],
    ['topMoves', !!guide.keyMoves?.length],
    [
      'punishers',
      !!(
        guide.standingPunishers?.length ||
        guide.crouchingPunishers?.length ||
        guide.whiffPunishers?.length
      ),
    ],
    ['combos', !!guide.combos?.length],
    ['beginnerCombos', !!guide.combosBeginner?.length],
    ['comboEnders', !!guide.comboEnders?.length],
    ['wallCombos', !!guide.wallCombos?.length],
    ['smallCombos', !!guide.smallCombos?.length],
    ['notableMoves', (guide.keyMoves?.length ?? 0) > topMovesCount],
    ['stances', !!guide.stances?.length],
    ['panicMoves', !!guide.panicMoves?.length],
    ['frameTraps', !!guide.frameTraps?.length],
    ['knowledgeChecks', !!guide.knowledgeChecks?.length],
    ['defensiveTips', !!guide.defensiveTips?.length],
    ['defensiveMoveHandling', !!guide.defensiveMoves?.length],
    ['matchups', !!(guide.goodMatchups?.length || guide.badMatchups?.length)],
    ['externalResources', !!guide.externalResources?.length],
  ];
  return sections.filter(([, hasContent]) => hasContent).map(([key]) => key);
};
