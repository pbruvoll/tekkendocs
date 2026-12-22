import { Commands } from '~/components/Commands';
import { getGuideSectionId } from '~/features/guideLanguage/texts/guideTexts';
import { staticListKey } from '~/utils/staticListKey';
import { useGuideContext } from './GuideContext';
import { type FrameTrap } from './GuideData';
import { GuideSectionHeading } from './GuideSectionHeading';

type FrameTrapsProps = {
  frameTraps: FrameTrap[];
};
export const FrameTraps = ({ frameTraps }: FrameTrapsProps) => {
  const { charUrl, compressedCommandMap } = useGuideContext();
  return (
    <section className="my-6 mb-10" id={getGuideSectionId('frameTraps')}>
      <GuideSectionHeading section="frameTraps" />
      {frameTraps.map(({ starter, trap }, index) => (
        <section key={staticListKey(index)} className="my-2 mb-4">
          <Commands
            charUrl={charUrl}
            compressedCommandMap={compressedCommandMap}
            command={starter}
          />{' '}
          →{' '}
          <Commands
            charUrl={charUrl}
            compressedCommandMap={compressedCommandMap}
            command={trap}
          />
        </section>
      ))}
    </section>
  );
};
