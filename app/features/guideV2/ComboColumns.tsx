import { Command } from '~/components/Command';
import { useGuideContext } from '~/features/guides/GuideContext';
import { cn } from '~/lib/utils';
import { staticListKey } from '~/utils/staticListKey';
import { ComboSteps } from './ComboSteps';
import { GuideListCard } from './GuideCard';

type ComboColumnsProps = {
  columns: { title: string; combos: { combo: string }[] }[];
};

/** Short combos grouped by type, with a card for each type that has any */
export const ComboColumns = ({ columns }: ComboColumnsProps) => {
  const { charUrl, compressedCommandMap } = useGuideContext();
  const filled = columns.filter(({ combos }) => combos.length > 0);
  return (
    <div
      className={cn(
        'grid gap-3',
        filled.length === 2 && 'sm:grid-cols-2',
        filled.length === 3 && 'sm:grid-cols-3',
      )}
    >
      {filled.map(({ title, combos }) => (
        <GuideListCard key={title} title={title}>
          <ul className="space-y-2 px-3 py-2.5 sm:px-4">
            {combos.map(({ combo }, index) => (
              <li key={staticListKey(index)}>
                {combo.includes('>') ? (
                  <ComboSteps combo={combo} />
                ) : (
                  <Command
                    command={combo}
                    charUrl={charUrl}
                    compressedCommandMap={compressedCommandMap}
                  />
                )}
              </li>
            ))}
          </ul>
        </GuideListCard>
      ))}
    </div>
  );
};
