import { cn } from '~/lib/utils';

/** The box around one move, tip or list, so entries are easy to tell apart */
export const GuideCard = ({
  className,
  ...props
}: React.ComponentProps<'section'>) => (
  <section
    className={cn(
      'min-w-0 rounded-lg border border-border bg-card p-3 sm:p-4',
      className,
    )}
    {...props}
  />
);

/** A card with a title row, for lists of moves or combos */
export const GuideListCard = ({
  title,
  className,
  children,
}: React.PropsWithChildren<{ title: string; className?: string }>) => (
  <GuideCard className={cn('overflow-hidden p-0 sm:p-0', className)}>
    <h3 className="bg-muted px-3 py-2 text-sm font-semibold sm:px-4">
      {title}
    </h3>
    {children}
  </GuideCard>
);

// longer texts get too tall and narrow in two columns
const maxTwoColumnLength = 180;

/** Two columns on wider screens when every text is short, otherwise one */
export const GuideCardGrid = ({
  texts,
  children,
}: React.PropsWithChildren<{ texts: (string | undefined)[] }>) => (
  <div
    className={cn(
      'grid gap-3',
      texts.length > 1 &&
        texts.every((text) => (text?.length ?? 0) <= maxTwoColumnLength) &&
        'sm:grid-cols-2',
    )}
  >
    {children}
  </div>
);
