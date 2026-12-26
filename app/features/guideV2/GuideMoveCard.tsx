import { useState } from 'react';
import { Commands } from '~/components/Commands';
import { PlayTextAudioButton } from '~/components/PlayTextAudioButton';
import { Heading } from '~/components/ui/heading';
import { HeartButton } from '~/features/favorites/HeartButton';
import { useAreFavorites } from '~/features/favorites/useFavorites';
import { findGuideMoves } from '~/features/guideMoves/findGuideMoves';
import { MoveVideoPanel } from '~/features/guideMoves/MoveVideoPanel';
import { ToggleVideoButton } from '~/features/guideMoves/ToggleVideoButton';
import { useGuideContext } from '~/features/guides/GuideContext';
import { type KeyMove } from '~/features/guides/GuideData';
import { ExpandableText } from './ExpandableText';
import { GuideCard } from './GuideCard';
import { MoveSummary } from './MoveSummary';

/** A move with its frame data above the author's text, so it can be scanned without reading */
export const GuideMoveCard = ({ command, description }: KeyMove) => {
  const { charUrl, compressedCommandMap, texts } = useGuideContext();
  const [showVideo, setShowVideo] = useState(false);
  const { moves, firstMove, moveWithVideo } = findGuideMoves(
    command,
    compressedCommandMap,
  );
  const { isFavorite, toggleFavorite } = useAreFavorites(moves);

  return (
    <GuideCard className="@container">
      <div className="flex items-start gap-3">
        <Heading as="h3" size="4" className="min-w-0 grow">
          <Commands
            charUrl={charUrl}
            compressedCommandMap={compressedCommandMap}
            command={command}
          />
        </Heading>
        <div className="-my-0.5 flex shrink-0 items-center gap-1">
          {moves.length > 0 && (
            <HeartButton
              isFavorite={isFavorite}
              onToggle={toggleFavorite}
              size={16}
            />
          )}
          {description && (
            <PlayTextAudioButton text={description} labels={texts.audio} />
          )}
        </div>
      </div>
      {/* empty for texts that are not a move */}
      <div className="mt-2 flex flex-wrap items-center gap-1.5 empty:hidden">
        {firstMove && <MoveSummary move={firstMove} />}
        {moveWithVideo && (
          <ToggleVideoButton
            showVideo={showVideo}
            setShowVideo={setShowVideo}
          />
        )}
      </div>
      {/* on wide cards the video is below the text, so the text stays in place when it opens */}
      <div className="@2xl:flex @2xl:flex-col-reverse">
        <MoveVideoPanel
          // on wide cards the button above the text is enough
          hideButtonClassName="@2xl:hidden"
          move={moveWithVideo}
          showVideo={showVideo}
          setShowVideo={setShowVideo}
        />
        {description && <ExpandableText className="mt-2" text={description} />}
      </div>
    </GuideCard>
  );
};
