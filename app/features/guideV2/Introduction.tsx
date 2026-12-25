import { staticListKey } from '~/utils/staticListKey';
import { GuideSection } from './GuideSection';
import { GuideText } from './GuideText';

type IntroductionProps = {
  sections: string[];
};
export const Introduction = ({ sections }: IntroductionProps) => (
  <GuideSection section="introduction">
    <div className="space-y-4">
      {sections.map((section, index) => (
        <GuideText key={staticListKey(index)} text={section} />
      ))}
    </div>
  </GuideSection>
);
