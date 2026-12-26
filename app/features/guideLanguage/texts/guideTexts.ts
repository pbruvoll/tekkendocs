import { type GuideLanguage } from '../guideLanguage';
import { ar } from './ar';
import { de } from './de';
import { en } from './en';
import { es } from './es';
import { fr } from './fr';
import { ja } from './ja';
import { ko } from './ko';
import { ptBr } from './ptBr';
import { ru } from './ru';
import { tr } from './tr';
import { ur } from './ur';

export type GuideSectionKey =
  | 'aboutTheAuthor'
  | 'introduction'
  | 'strengths'
  | 'weaknesses'
  | 'heatSystem'
  | 'gamePlan'
  | 'installments'
  | 'topMoves'
  | 'punishers'
  | 'combos'
  /** The combos in the redesigned guide, where "combos" is the title of the part */
  | 'stapleCombos'
  | 'beginnerCombos'
  | 'comboEnders'
  | 'wallCombos'
  | 'smallCombos'
  | 'notableMoves'
  | 'stances'
  | 'panicMoves'
  | 'frameTraps'
  | 'knowledgeChecks'
  | 'defensiveTips'
  | 'defensiveMoveHandling'
  | 'matchups'
  | 'externalResources';

/** The parts of the redesigned guide that need a title of their own */
export type GuidePartTextKey = 'overview' | 'moves' | 'playingAgainst';

type GuideTitleParams = {
  /** Display name, e.g. "Dragunov" */
  character: string;
  season: number;
  author?: string;
};

/** The static (non csv) texts of a guide page. Commands are never translated */
export type GuideTexts = {
  metaTitle: (params: GuideTitleParams) => string;
  metaDescription: (params: { character: string }) => string;
  /** Visually hidden h1 of the page */
  pageHeading: (params: Omit<GuideTitleParams, 'author'>) => string;
  /** Shown above translated guides, undefined for the original language */
  translationNotice: string | undefined;
  sections: Record<GuideSectionKey, string>;
  parts: Record<GuidePartTextKey, string>;
  inThisGuide: string;
  writtenBy: string;
  contributors: string;
  lastUpdated: string;
  gameVersion: string;
  showVideo: string;
  hideVideo: string;
  showMore: string;
  showLess: string;
  close: string;
  /** Link to the page of a single move */
  fullMovePage: string;
  back: string;
  /** Moves that continue the string of a move */
  followUps: string;
  /** The other moves in the same string, and the held and heat versions */
  relatedMoves: string;
  /** Accessible labels of the read-aloud button */
  audio: { play: string; stop: string; notSupported: string };
  standingPunishers: string;
  crouchingPunishers: string;
  whiffPunishers: string;
  carryEnders: string;
  floorBreakEnders: string;
  wallBreakEnders: string;
  normalWallCombos: string;
  tornadoWallCombos: string;
  goodMatchups: string;
  badMatchups: string;
  /** Link text for the character's replays on replaydatabase.com */
  replayDatabaseLink: (params: { character: string }) => string;
};

export const guideTexts: Record<GuideLanguage, GuideTexts> = {
  en,
  ko,
  ja,
  es,
  ur,
  ru,
  de,
  tr,
  'pt-br': ptBr,
  fr,
  ar,
};

/** Anchor id of a section. Built from the english title in every language, so links keep working */
export const getGuideSectionId = (section: GuideSectionKey) =>
  en.sections[section].toLowerCase().replace(/ /g, '-');
