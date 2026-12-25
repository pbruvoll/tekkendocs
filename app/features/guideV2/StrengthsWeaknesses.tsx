import { Heading } from '~/components/ui/heading';
import { useGuideContext } from '~/features/guides/GuideContext';
import { cn } from '~/lib/utils';
import { sectionScrollMargin } from './GuideSection';
import { GuideTextList } from './GuideText';
import { toneClasses } from './toneClasses';

type CoreProps = {
  items: string[];
  type: 'strengths' | 'weaknesses';
};
const Core = ({ items, type }: CoreProps) => {
  const { texts } = useGuideContext();
  const tone = toneClasses[type === 'strengths' ? 'good' : 'bad'];
  return (
    <section
      id={type}
      className={cn(
        'rounded-lg border p-3 sm:p-4',
        tone.card,
        sectionScrollMargin,
      )}
    >
      <Heading as="h2" size="4" className={cn('mb-3 uppercase', tone.text)}>
        {texts.sections[type]}
      </Heading>
      <GuideTextList items={items} />
    </section>
  );
};

type StrengthsWeaknessesProps = {
  strengths?: string[];
  weaknesses?: string[];
};
export const StrengthsWeaknesses = ({
  strengths,
  weaknesses,
}: StrengthsWeaknessesProps) => (
  <div
    className={cn(
      'mt-10 grid gap-3 sm:mt-12',
      !!strengths?.length && !!weaknesses?.length && 'md:grid-cols-2',
    )}
  >
    {!!strengths?.length && <Core items={strengths} type="strengths" />}
    {!!weaknesses?.length && <Core items={weaknesses} type="weaknesses" />}
  </div>
);
