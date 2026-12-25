import { Link } from 'react-router';
import { Heading } from '~/components/ui/heading';
import { characterInfoT8List } from '~/constants/characterInfoListT8';
import { useGuideContext } from '~/features/guides/GuideContext';
import { type Matchup } from '~/features/guides/GuideData';
import { cn } from '~/lib/utils';
import { t8AvatarMap } from '~/utils/t8AvatarMap';
import { GuideSection } from './GuideSection';
import { GuideText } from './GuideText';
import { toneClasses } from './toneClasses';

/** The sheet names characters by their display name, so map back from that. */
const characterIdByName = characterInfoT8List.reduce<Record<string, string>>(
  (current, { id, displayName }) => {
    current[displayName.toLowerCase()] = id;
    return current;
  },
  {},
);

const getCharacterId = (characterName: string): string | undefined =>
  characterIdByName[characterName.toLowerCase()];

type CharacterHeadingProps = {
  characters: string[];
  gameUrl: string;
};
const CharacterHeading = ({ characters, gameUrl }: CharacterHeadingProps) => (
  <Heading as="h4" size="3" className="flex flex-wrap items-center gap-2">
    {characters.map((name, index) => {
      const characterId = getCharacterId(name);
      const avatarSrc = characterId ? t8AvatarMap[characterId] : undefined;
      return (
        <span key={name} className="flex items-center gap-2">
          {index > 0 && (
            <span aria-hidden className="text-muted-foreground">
              /
            </span>
          )}
          {avatarSrc && (
            <img className="aspect-square w-8" src={avatarSrc} alt="" />
          )}
          {characterId ? (
            <Link className="text-primary" to={`${gameUrl}/${characterId}`}>
              {name}
            </Link>
          ) : (
            name
          )}
        </span>
      );
    })}
  </Heading>
);

type MatchupListProps = {
  matchups: Matchup[];
  type: 'good' | 'bad';
};
const MatchupList = ({ matchups, type }: MatchupListProps) => {
  const { charUrl, texts } = useGuideContext();
  // charUrl is "/<game>/<character>", the character links need just the game
  const gameUrl = charUrl.slice(0, charUrl.lastIndexOf('/'));
  const tone = toneClasses[type];
  return (
    <section className={cn('rounded-lg border p-3 sm:p-4', tone.card)}>
      <Heading as="h3" size="4" className={tone.text}>
        {type === 'good' ? texts.goodMatchups : texts.badMatchups}
      </Heading>
      {matchups.map(({ characters, description }) => (
        <section key={characters.join('|')} className="mt-4">
          <CharacterHeading characters={characters} gameUrl={gameUrl} />
          <GuideText className="mt-1.5" text={description} />
        </section>
      ))}
    </section>
  );
};

type MatchupsProps = {
  good?: Matchup[];
  bad?: Matchup[];
};
export const Matchups = ({ good, bad }: MatchupsProps) => {
  return (
    <GuideSection section="matchups">
      <div
        className={cn(
          'grid items-start gap-3',
          !!good?.length && !!bad?.length && 'md:grid-cols-2',
        )}
      >
        {!!good?.length && <MatchupList matchups={good} type="good" />}
        {!!bad?.length && <MatchupList matchups={bad} type="bad" />}
      </div>
    </GuideSection>
  );
};
