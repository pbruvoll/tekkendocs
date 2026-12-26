import { ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { useGuideContext } from '~/features/guides/GuideContext';
import { useFrameData } from '~/hooks/useFrameData';
import { type Move } from '~/types/Move';
import {
  getBlockFrameColorClasses,
  getHitFrameColorClasses,
  simplifyFrameValue,
} from '~/utils/frameDataViewUtils';
import { commandToUrlSegmentEncoded } from '~/utils/moveUtils';
import { groupRelatedMoves } from './groupRelatedMoves';

/** How many moves are listed before "Show more" */
const maxInitialMoves = 5;

type RelatedMovesProps = {
  move: Move;
  onMoveClick: (event: React.MouseEvent, move: Move) => void;
};

/** The follow-ups of a move, and then the other moves of its string */
export const RelatedMoves = ({ move, onMoveClick }: RelatedMovesProps) => {
  const { texts } = useGuideContext();
  const { moves } = useFrameData();
  const [showAll, setShowAll] = useState(false);
  const { followUps, others } = groupRelatedMoves(move, moves);
  const count = followUps.length + others.length;
  if (!count) return null;

  // a button that reveals a single move takes the same space as the move
  const max = showAll || count <= maxInitialMoves + 1 ? count : maxInitialMoves;
  return (
    <div className="mt-3 space-y-3 border-t border-border pt-3">
      <MoveList
        title={texts.followUps}
        moves={followUps.slice(0, max)}
        onMoveClick={onMoveClick}
      />
      <MoveList
        title={texts.relatedMoves}
        moves={others.slice(0, Math.max(0, max - followUps.length))}
        onMoveClick={onMoveClick}
      />
      {max < count && (
        <button
          type="button"
          className="py-1 text-sm font-medium text-muted-foreground underline underline-offset-4"
          onClick={() => setShowAll(true)}
        >
          {texts.showMore}
        </button>
      )}
    </div>
  );
};

type MoveListProps = Pick<RelatedMovesProps, 'onMoveClick'> & {
  title: string;
  moves: Move[];
};
const MoveList = ({ title, moves, onMoveClick }: MoveListProps) => {
  const { charUrl } = useGuideContext();
  if (!moves.length) return null;
  return (
    <div>
      <h3 className="mb-1 text-xs font-semibold text-muted-foreground">
        {title}
      </h3>
      <ul dir="ltr" className="-mx-2">
        {moves.map((move) => (
          <li key={move.command}>
            <Link
              to={`${charUrl}/${commandToUrlSegmentEncoded(move.command)}`}
              onClick={(event) => onMoveClick(event, move)}
              className="grid min-h-9 grid-cols-[minmax(0,1fr)_2rem_3.25rem_3.25rem_1rem] items-center gap-x-2 rounded-md px-2 py-1 text-sm tabular-nums hover:bg-muted"
            >
              <span className="min-w-0">
                <span className="font-semibold text-primary wrap-anywhere">
                  {move.command}
                </span>{' '}
                <span className="text-xs text-muted-foreground">
                  {move.hitLevel}
                </span>
              </span>
              <span className="text-muted-foreground">
                {simplifyFrameValue(move.startup || '')}
              </span>
              <FrameValue
                value={move.block}
                label="oB"
                getColor={getBlockFrameColorClasses}
              />
              <FrameValue
                value={move.hit}
                label="oH"
                getColor={getHitFrameColorClasses}
              />
              <ChevronRight
                aria-hidden
                className="size-4 text-muted-foreground"
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

const FrameValue = ({
  value,
  label,
  getColor,
}: {
  value?: string;
  label: string;
  getColor: (value: string) => string | undefined;
}) => {
  const simple = simplifyFrameValue(value || '');
  return (
    <span className="whitespace-nowrap">
      {simple && (
        <>
          <span className={getColor(simple)}>{simple}</span>{' '}
          <span className="text-xs text-muted-foreground">{label}</span>
        </>
      )}
    </span>
  );
};
