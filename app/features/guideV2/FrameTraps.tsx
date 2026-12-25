import { Commands } from '~/components/Commands';
import { useGuideContext } from '~/features/guides/GuideContext';
import { type FrameTrap } from '~/features/guides/GuideData';
import { staticListKey } from '~/utils/staticListKey';
import { GuideCard, GuideCardGrid } from './GuideCard';
import { GuideSection } from './GuideSection';

type FrameTrapsProps = {
  frameTraps: FrameTrap[];
};
export const FrameTraps = ({ frameTraps }: FrameTrapsProps) => {
  const { charUrl, compressedCommandMap } = useGuideContext();
  return (
    <GuideSection section="frameTraps">
      <GuideCardGrid texts={frameTraps.map((t) => t.starter + t.trap)}>
        {frameTraps.map(({ starter, trap }, index) => (
          <GuideCard
            key={staticListKey(index)}
            dir="ltr"
            className="py-2.5 sm:py-2.5"
          >
            <Commands
              charUrl={charUrl}
              compressedCommandMap={compressedCommandMap}
              command={starter}
            />
            <span className="text-muted-foreground"> → </span>
            <Commands
              charUrl={charUrl}
              compressedCommandMap={compressedCommandMap}
              command={trap}
            />
          </GuideCard>
        ))}
      </GuideCardGrid>
    </GuideSection>
  );
};
