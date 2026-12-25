import { GuideSection } from './GuideSection';
import { GuideTextList } from './GuideText';

type HeatSystemProps = {
  heatSystem: string[];
};
export const HeatSystem = ({ heatSystem }: HeatSystemProps) => (
  <GuideSection section="heatSystem">
    <GuideTextList items={heatSystem} />
  </GuideSection>
);
