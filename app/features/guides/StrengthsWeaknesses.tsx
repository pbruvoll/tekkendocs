import { TextWithCommand } from '~/components/TextWithCommand';
import { Heading } from '~/components/ui/heading';
import { cn } from '~/lib/utils';
import { staticListKey } from '~/utils/staticListKey';
import { useGuideContext } from './GuideContext';

type CoreProps = {
  section: string[];
  type: 'strengths' | 'weaknesses';
};
const Core = ({ section, type }: CoreProps) => {
  const { charUrl, compressedCommandMap, texts } = useGuideContext();
  return (
    <section className="mb-4" id={type}>
      <Heading
        as="h2"
        size="4"
        className={cn(
          type === 'strengths'
            ? 'border-s-4 border-success bg-success/20 text-foreground-success'
            : 'border-s-4 border-destructive bg-destructive/20 text-foreground-destructive',
          'p-2 uppercase',
        )}
      >
        {texts.sections[type]}
      </Heading>
      <ul className="mt-2">
        {section.map((section, index) => (
          <li
            key={staticListKey(index)}
            className="ms-4 list-outside list-disc p-1"
          >
            <TextWithCommand
              text={section}
              charUrl={charUrl}
              compressedCommandMap={compressedCommandMap}
            />
          </li>
        ))}
      </ul>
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
}: StrengthsWeaknessesProps) => {
  return (
    <section className="grid-cols-2 gap-2 md:grid">
      {strengths?.length && <Core section={strengths} type="strengths" />}
      {weaknesses?.length && <Core section={weaknesses} type="weaknesses" />}
    </section>
  );
};
