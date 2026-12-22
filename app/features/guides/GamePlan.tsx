import { TextWithCommand } from '~/components/TextWithCommand';
import { getGuideSectionId } from '~/features/guideLanguage/texts/guideTexts';
import { staticListKey } from '~/utils/staticListKey';
import { useGuideContext } from './GuideContext';
import { GuideSectionHeading } from './GuideSectionHeading';

type GamePlanProps = {
  sections: string[];
};
export const GamePlan = ({ sections }: GamePlanProps) => {
  const { charUrl, compressedCommandMap } = useGuideContext();
  return (
    <section id={getGuideSectionId('gamePlan')} className="my-6 mb-10">
      <GuideSectionHeading section="gamePlan" />
      {sections.map((section, index) => (
        <p key={staticListKey(index)} className="my-2 mb-4">
          <TextWithCommand
            text={section}
            charUrl={charUrl}
            compressedCommandMap={compressedCommandMap}
          />
        </p>
      ))}
    </section>
  );
};
