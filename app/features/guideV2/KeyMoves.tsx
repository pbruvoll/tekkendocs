import { type GuideSectionKey } from '~/features/guideLanguage/texts/guideTexts';
import { type KeyMove } from '~/features/guides/GuideData';
import { staticListKey } from '~/utils/staticListKey';
import { GuideCardGrid } from './GuideCard';
import { GuideMoveCard } from './GuideMoveCard';
import { GuideSection } from './GuideSection';

type KeyMovesProps = {
  moves: KeyMove[];
  section: GuideSectionKey;
};
export const KeyMoves = ({ moves, section }: KeyMovesProps) => (
  <GuideSection section={section}>
    <GuideCardGrid texts={moves.map((move) => move.description)}>
      {moves.map((move, index) => (
        <GuideMoveCard key={staticListKey(index)} {...move} />
      ))}
    </GuideCardGrid>
  </GuideSection>
);
