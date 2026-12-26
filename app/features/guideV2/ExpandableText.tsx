import { useId, useState } from 'react';
import { useGuideContext } from '~/features/guides/GuideContext';
import { cn } from '~/lib/utils';
import { GuideText } from './GuideText';
import { isLongText } from './isLongText';

/** A text that on small screens starts with the first lines when it is long,
 * so a list of moves can be scanned without scrolling past every text */
export const ExpandableText = ({
  text,
  className,
}: {
  text: string;
  className?: string;
}) => {
  const { texts } = useGuideContext();
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  if (!isLongText(text)) return <GuideText className={className} text={text} />;
  return (
    <div className={className}>
      <div
        id={id}
        className={cn(
          !expanded &&
            'max-sm:max-h-[3.5lh] max-sm:overflow-hidden max-sm:mask-b-from-50%',
        )}
      >
        <GuideText text={text} />
      </div>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={id}
        className="py-1.5 text-sm font-medium text-muted-foreground underline underline-offset-4 sm:hidden"
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? texts.showLess : texts.showMore}
      </button>
    </div>
  );
};
