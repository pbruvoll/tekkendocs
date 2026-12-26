import { Commands } from '~/components/Commands';
import { Heading } from '~/components/ui/heading';
import { findGuideMoves } from '~/features/guideMoves/findGuideMoves';
import { useGuideContext } from '~/features/guides/GuideContext';
import { type Stance } from '~/features/guides/GuideData';
import { staticListKey } from '~/utils/staticListKey';
import { GuideCard } from './GuideCard';
import { GuideSection } from './GuideSection';
import { GuideText } from './GuideText';
import { groupStances } from './groupStances';
import { MoveSummary } from './MoveSummary';

type StancesProps = {
  stances: Stance[];
};
export const Stances = ({ stances }: StancesProps) => (
  <GuideSection section="stances">
    <div className="grid gap-3">
      {groupStances(stances).map((group, groupIndex) => (
        <GuideCard
          key={staticListKey(groupIndex)}
          className="divide-y divide-border p-0 sm:p-0"
        >
          {group.map((entry, index) => (
            <StanceEntry key={staticListKey(index)} {...entry} />
          ))}
        </GuideCard>
      ))}
    </div>
  </GuideSection>
);

const StanceEntry = ({ type, command, description }: Stance) => {
  const { charUrl, compressedCommandMap } = useGuideContext();
  const { firstMove } = findGuideMoves(command, compressedCommandMap);
  const isStance = type === 'stance';
  return (
    <div className="p-3 sm:p-4">
      <Heading as={isStance ? 'h3' : 'h4'} size={isStance ? '4' : '3'}>
        <Commands
          charUrl={charUrl}
          compressedCommandMap={compressedCommandMap}
          command={command}
        />
      </Heading>
      <div className="mt-2 flex flex-wrap gap-1.5 empty:hidden">
        {firstMove && <MoveSummary move={firstMove} />}
      </div>
      {description && <GuideText className="mt-2" text={description} />}
    </div>
  );
};
