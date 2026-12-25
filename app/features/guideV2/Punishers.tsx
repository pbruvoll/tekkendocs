import { useState } from 'react';
import { Commands } from '~/components/Commands';
import { HeartButton } from '~/features/favorites/HeartButton';
import { useAreFavorites } from '~/features/favorites/useFavorites';
import { findGuideMoves } from '~/features/guideMoves/findGuideMoves';
import { formatStartup } from '~/features/guideMoves/formatStartup';
import { MoveVideoPanel } from '~/features/guideMoves/MoveVideoPanel';
import { ToggleVideoButton } from '~/features/guideMoves/ToggleVideoButton';
import { useGuideContext } from '~/features/guides/GuideContext';
import { type Punisher, type WhiffPunisher } from '~/features/guides/GuideData';
import { staticListKey } from '~/utils/staticListKey';
import { GuideListCard } from './GuideCard';
import { GuideSection } from './GuideSection';
import { GuideText } from './GuideText';

type PunishersProps = {
  standing?: Punisher[];
  crouching?: Punisher[];
  whiff?: WhiffPunisher[];
};
export const Punishers = ({ standing, crouching, whiff }: PunishersProps) => {
  const { texts } = useGuideContext();
  return (
    <GuideSection section="punishers">
      <div className="grid gap-3">
        {!!standing?.length && (
          <PunisherList title={texts.standingPunishers} punishers={standing} />
        )}
        {!!crouching?.length && (
          <PunisherList
            title={texts.crouchingPunishers}
            punishers={crouching}
          />
        )}
        {!!whiff?.length && (
          <PunisherList title={texts.whiffPunishers} punishers={whiff} />
        )}
      </div>
    </GuideSection>
  );
};

// standing and crouching punishers have a startup, whiff punishers don't
type PunisherItem = WhiffPunisher & { startup?: string };

const PunisherList = ({
  title,
  punishers,
}: {
  title: string;
  punishers: PunisherItem[];
}) => (
  <GuideListCard title={title}>
    <div className="divide-y divide-border">
      {punishers.map((punisher, index) => (
        <PunisherRow key={staticListKey(index)} {...punisher} />
      ))}
    </div>
  </GuideListCard>
);

const PunisherRow = ({ startup, command, description }: PunisherItem) => {
  const { charUrl, compressedCommandMap } = useGuideContext();
  const [showVideo, setShowVideo] = useState(false);
  const { moves, moveWithVideo } = findGuideMoves(
    command,
    compressedCommandMap,
  );
  const { isFavorite, toggleFavorite } = useAreFavorites(moves);
  // whiff punishers have no startup in the guide, so take it from frame data
  const startupText = formatStartup(startup ?? moves[0]?.startup);

  return (
    <div className="flex items-start gap-3 px-3 py-2.5 sm:px-4">
      {/* the startup is what users scan for; kept when empty, so the commands
          stay lined up */}
      <span className="min-w-10 shrink-0 text-lg/6 font-bold tabular-nums">
        {startupText}
      </span>
      <div className="min-w-0 grow">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-bold">
            <Commands
              command={command}
              charUrl={charUrl}
              compressedCommandMap={compressedCommandMap}
            />
          </span>
          {moveWithVideo && (
            <ToggleVideoButton
              showVideo={showVideo}
              setShowVideo={setShowVideo}
            />
          )}
        </div>
        {description && (
          <GuideText
            className="mt-0.5 text-muted-foreground"
            text={description}
          />
        )}
        <MoveVideoPanel
          move={moveWithVideo}
          showVideo={showVideo}
          setShowVideo={setShowVideo}
        />
      </div>
      {moves.length > 0 && (
        <HeartButton
          isFavorite={isFavorite}
          onToggle={toggleFavorite}
          size={16}
        />
      )}
    </div>
  );
};
