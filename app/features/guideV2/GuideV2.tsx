import { About } from '~/components/About';
import { Authors } from '~/components/Authors';
import { ContentContainer } from '~/components/ContentContainer';
import { PersonLinkList } from '~/components/PersonLinkList';
import { GuideLanguageSwitcher } from '~/features/guideLanguage/GuideLanguageSwitcher';
import { GuideTranslationNotice } from '~/features/guideLanguage/GuideTranslationNotice';
import {
  type GuideLanguage,
  getGuideLanguageDir,
} from '~/features/guideLanguage/guideLanguage';
import { guideTexts } from '~/features/guideLanguage/texts/guideTexts';
import { GuideContext } from '~/features/guides/GuideContext';
import { type GuideData } from '~/features/guides/GuideData';
import { type Game } from '~/types/Game';
import { type Move } from '~/types/Move';
import { t8GuideImgMap } from '~/utils/t8GuideImgMap';
import { t8GuideImgSmallMap } from '~/utils/t8GuideImgSmallMap';
import { AboutAuthor } from './AboutAuthor';
import { ComboEnders } from './ComboEnders';
import { Combos } from './Combos';
import { ExternalResources } from './ExternalResources';
import { FrameTraps } from './FrameTraps';
import { GamePlan } from './GamePlan';
import { GuideNav } from './GuideNav';
import { getGuideSections, topMovesCount } from './guideSections';
import { HeatSystem } from './HeatSystem';
import { Introduction } from './Introduction';
import { KeyMoves } from './KeyMoves';
import { Matchups } from './Matchups';
import { NewDesignBar } from './NewDesignBar';
import { Punishers } from './Punishers';
import { Stances } from './Stances';
import { StrengthsWeaknesses } from './StrengthsWeaknesses';
import { TitledTexts } from './TitledTexts';
import { WallCombos } from './WallCombos';

type GuideV2Props = {
  characterName: string;
  compressedCommandMap: Record<string, Move>;
  game: Game;
  guideData: Partial<GuideData>;
  guideFileId: string;
  language: GuideLanguage;
  translatable: boolean;
  version?: string;
};

/** The redesigned guide page, shown with ?design=new while it is being tried out */
export const GuideV2 = ({
  characterName: characterId,
  compressedCommandMap,
  game,
  guideData,
  guideFileId,
  language,
  translatable,
  version,
}: GuideV2Props) => {
  const {
    authors,
    contributors,
    externalResources,
    keyMoves,
    panicMoves,
    heatSystem,
    gamePlan,
    introduction,
    strengths,
    weaknesses,
    standingPunishers,
    crouchingPunishers,
    whiffPunishers,
    combos,
    combosBeginner,
    comboEnders,
    wallCombos,
    smallCombos,
    frameTraps,
    knowledgeChecks,
    defensiveTips,
    defensiveMoves,
    goodMatchups,
    badMatchups,
    stances,
    installments,
    aboutAuthor,
    about,
  } = guideData;
  const { top10Moves, notableMoves } = {
    top10Moves: keyMoves?.slice(0, topMovesCount),
    notableMoves: keyMoves?.slice(topMovesCount),
  };

  const texts = guideTexts[language];

  return (
    <GuideContext
      value={{
        compressedCommandMap,
        charUrl: `/${game.toLowerCase()}/${characterId}`,
        texts,
      }}
    >
      <h1 className="sr-only">
        {texts.pageHeading({
          character: characterId,
          season: version === 'S2' ? 2 : 3,
        })}
      </h1>
      <ContentContainer
        enableBottomPadding
        lang={language}
        dir={getGuideLanguageDir(language)}
      >
        <NewDesignBar />
        <div className="md:mt-4 md:grid md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:items-center md:gap-6 lg:gap-8">
          {/* edge to edge on small screens */}
          <picture className="max-md:-mx-2 max-md:block max-md:sm:-mx-4">
            <source
              media="(max-width: 767px)"
              srcSet={t8GuideImgSmallMap[guideFileId]}
            />
            <img
              src={t8GuideImgMap[guideFileId]}
              className="aspect-video w-full object-cover md:rounded-lg"
              alt=""
            />
          </picture>
          <div className="mt-4 flex flex-col gap-3 md:mt-0">
            {!!authors?.length && (
              <div className="text-lg">
                <Authors authors={authors} label={texts.writtenBy} />
              </div>
            )}
            {!!contributors?.length && (
              <div>
                {texts.contributors}: <PersonLinkList persons={contributors} />
              </div>
            )}
            {about && (
              <About
                about={about}
                labels={{
                  lastUpdated: texts.lastUpdated,
                  gameVersion: texts.gameVersion,
                  locale: language,
                }}
              />
            )}
            {translatable && (
              <div className="flex flex-wrap items-center gap-3">
                <GuideLanguageSwitcher current={language} />
                <GuideTranslationNotice />
              </div>
            )}
          </div>
        </div>
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_12rem] lg:gap-x-10">
          <GuideNav sections={getGuideSections(guideData)} />
          <div className="min-w-0">
            {!!aboutAuthor?.length && <AboutAuthor sections={aboutAuthor} />}
            {!!introduction?.length && <Introduction sections={introduction} />}
            {!!(strengths?.length || weaknesses?.length) && (
              <StrengthsWeaknesses
                strengths={strengths}
                weaknesses={weaknesses}
              />
            )}
            {!!heatSystem?.length && <HeatSystem heatSystem={heatSystem} />}
            {!!gamePlan?.length && <GamePlan sections={gamePlan} />}
            {!!installments?.length && (
              <TitledTexts
                items={installments.map(({ name, description }) => ({
                  title: name,
                  description,
                }))}
                section="installments"
              />
            )}
            {!!top10Moves?.length && (
              <KeyMoves moves={top10Moves} section="topMoves" />
            )}
            {!!(
              standingPunishers?.length ||
              crouchingPunishers?.length ||
              whiffPunishers?.length
            ) && (
              <Punishers
                standing={standingPunishers}
                crouching={crouchingPunishers}
                whiff={whiffPunishers}
              />
            )}
            {!!combos?.length && <Combos combos={combos} section="combos" />}
            {!!combosBeginner?.length && (
              <Combos combos={combosBeginner} section="beginnerCombos" />
            )}
            {!!comboEnders?.length && <ComboEnders comboEnders={comboEnders} />}
            {!!wallCombos?.length && <WallCombos wallCombos={wallCombos} />}
            {!!smallCombos?.length && (
              <Combos combos={smallCombos} section="smallCombos" />
            )}
            {!!notableMoves?.length && (
              <KeyMoves moves={notableMoves} section="notableMoves" />
            )}
            {!!stances?.length && <Stances stances={stances} />}
            {!!panicMoves?.length && (
              <KeyMoves moves={panicMoves} section="panicMoves" />
            )}
            {!!frameTraps?.length && <FrameTraps frameTraps={frameTraps} />}
            {!!knowledgeChecks?.length && (
              <KeyMoves moves={knowledgeChecks} section="knowledgeChecks" />
            )}
            {!!defensiveTips?.length && (
              <TitledTexts items={defensiveTips} section="defensiveTips" />
            )}
            {!!defensiveMoves?.length && (
              <KeyMoves
                moves={defensiveMoves}
                section="defensiveMoveHandling"
              />
            )}
            {!!(goodMatchups?.length || badMatchups?.length) && (
              <Matchups good={goodMatchups} bad={badMatchups} />
            )}
            {!!externalResources?.length && (
              <ExternalResources
                externalResources={externalResources}
                characterId={characterId}
              />
            )}
          </div>
        </div>
      </ContentContainer>
    </GuideContext>
  );
};
