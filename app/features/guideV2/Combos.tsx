import { Commands } from '~/components/Commands';
import { type GuideSectionKey } from '~/features/guideLanguage/texts/guideTexts';
import { useGuideContext } from '~/features/guides/GuideContext';
import { type Combo } from '~/features/guides/GuideData';
import { staticListKey } from '~/utils/staticListKey';
import { ComboSteps } from './ComboSteps';
import { GuideCard } from './GuideCard';
import { GuideSection } from './GuideSection';

type CombosProps = {
  combos: Combo[];
  section: GuideSectionKey;
};
export const Combos = ({ combos, section }: CombosProps) => {
  const { charUrl, compressedCommandMap } = useGuideContext();
  return (
    <GuideSection section={section}>
      <GuideCard className="divide-y divide-border p-0 sm:p-0">
        {combos.map(({ combo, starter }, comboIndex) => (
          <div
            key={staticListKey(comboIndex)}
            dir="ltr"
            className="gap-x-4 px-3 py-2.5 sm:grid sm:grid-cols-[12rem_minmax(0,1fr)] sm:px-4"
          >
            <h3 className="font-semibold [&_a]:inline-block [&_b]:inline-block">
              <Commands
                charUrl={charUrl}
                compressedCommandMap={compressedCommandMap}
                command={starter}
              />
            </h3>
            <div className="space-y-1.5">
              {combo.split(' | ').map((comboItem, index) => (
                <ComboSteps key={staticListKey(index)} combo={comboItem} />
              ))}
            </div>
          </div>
        ))}
      </GuideCard>
    </GuideSection>
  );
};
