import { TextWithCommand } from '~/components/TextWithCommand';
import { getGuideSectionId } from '~/features/guideLanguage/texts/guideTexts';
import { staticListKey } from '~/utils/staticListKey';
import { useGuideContext } from './GuideContext';
import { GuideSectionHeading } from './GuideSectionHeading';

type HeatSystemProps = {
  heatSystem: string[];
};
export const HeatSystem = ({ heatSystem }: HeatSystemProps) => {
  const { charUrl, compressedCommandMap } = useGuideContext();
  return (
    <section className="my-6 mb-10" id={getGuideSectionId('heatSystem')}>
      <GuideSectionHeading section="heatSystem" />
      <ul className="mt-2">
        {heatSystem.map((text, index) => (
          <li
            key={staticListKey(index)}
            className="ms-4 list-outside list-disc p-1"
          >
            <TextWithCommand
              text={text}
              charUrl={charUrl}
              compressedCommandMap={compressedCommandMap}
            />
          </li>
        ))}
      </ul>
    </section>
  );
};
