import { staticListKey } from '~/utils/staticListKey';
import { GuideSection } from './GuideSection';
import { GuideText } from './GuideText';

type GamePlanProps = {
  sections: string[];
};
export const GamePlan = ({ sections }: GamePlanProps) => (
  <GuideSection section="gamePlan">
    <div className="space-y-4">
      {sections.map((section, index) => (
        <GuideText key={staticListKey(index)} text={section} />
      ))}
    </div>
  </GuideSection>
);
