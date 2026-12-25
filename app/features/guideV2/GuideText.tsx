import { TextWithCommand } from '~/components/TextWithCommand';
import { useGuideContext } from '~/features/guides/GuideContext';
import { cn } from '~/lib/utils';
import { staticListKey } from '~/utils/staticListKey';

type GuideTextProps = {
  text: string;
  className?: string;
};

/** Text written by the guide author, with links for the moves in it. Line breaks in the sheet become paragraphs */
export const GuideText = ({ text, className }: GuideTextProps) => {
  const { charUrl, compressedCommandMap } = useGuideContext();
  return (
    <div className={cn('max-w-[70ch] space-y-2', className)}>
      {text
        .split(/\r?\n/)
        .filter((line) => line.trim())
        .map((line, index) => (
          <p key={staticListKey(index)}>
            <TextWithCommand
              text={line}
              charUrl={charUrl}
              compressedCommandMap={compressedCommandMap}
            />
          </p>
        ))}
    </div>
  );
};

/** Text that may be one paragraph or a list of points. A single point gets no bullet */
export const GuideTextList = ({ items }: { items: string[] }) => {
  if (items.length === 1) return <GuideText text={items[0]} />;
  return (
    <ul className="ms-5 list-outside list-disc space-y-2 marker:text-muted-foreground">
      {items.map((text, index) => (
        <li key={staticListKey(index)}>
          <GuideText text={text} />
        </li>
      ))}
    </ul>
  );
};
