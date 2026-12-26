import { Heading } from '~/components/ui/heading';
import {
  type GuideSectionKey,
  getGuideSectionId,
} from '~/features/guideLanguage/texts/guideTexts';
import { useGuideContext } from '~/features/guides/GuideContext';
import { GuideSectionHeading } from '~/features/guides/GuideSectionHeading';
import { cn } from '~/lib/utils';
import {
  type GuidePartKey,
  getGuidePartId,
  getGuidePartTitle,
  isPartTitle,
} from './guideSections';

/** Where a section lands when it is navigated to: below the site header, and
 * on small screens also below the navigation bar */
export const sectionScrollMargin =
  'scroll-mt-[calc(var(--header-height)+4rem)] lg:scroll-mt-[calc(var(--header-height)+1.5rem)]';

/** Sections that belong together, under a big title */
export const GuidePart = ({
  part,
  children,
}: React.PropsWithChildren<{ part: GuidePartKey }>) => {
  const { texts } = useGuideContext();
  return (
    <div
      id={getGuidePartId(part)}
      className={cn('mt-12 sm:mt-16', sectionScrollMargin)}
    >
      <Heading as="h2" size="8" className="mb-5 uppercase">
        {getGuidePartTitle(part, texts)}
      </Heading>
      <div className="grid grid-cols-1 gap-10 sm:gap-12">{children}</div>
    </div>
  );
};

type GuideSectionProps = React.PropsWithChildren<{
  section: GuideSectionKey;
}>;
export const GuideSection = ({ section, children }: GuideSectionProps) => (
  <section
    // a section that is a part title has its id on the part
    id={isPartTitle(section) ? undefined : getGuideSectionId(section)}
    className={sectionScrollMargin}
  >
    {!isPartTitle(section) && <GuideSectionHeading section={section} />}
    {children}
  </section>
);
