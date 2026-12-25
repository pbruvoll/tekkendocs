import {
  type GuideSectionKey,
  getGuideSectionId,
} from '~/features/guideLanguage/texts/guideTexts';
import { GuideSectionHeading } from '~/features/guides/GuideSectionHeading';
import { cn } from '~/lib/utils';

/** Where a section lands when it is navigated to: below the site header, and
 * on small screens also below the navigation bar */
export const sectionScrollMargin =
  'scroll-mt-[calc(var(--header-height)+4rem)] lg:scroll-mt-[calc(var(--header-height)+1.5rem)]';

type GuideSectionProps = React.PropsWithChildren<{
  section: GuideSectionKey;
}>;
export const GuideSection = ({ section, children }: GuideSectionProps) => (
  <section
    id={getGuideSectionId(section)}
    className={cn('mt-10 sm:mt-12', sectionScrollMargin)}
  >
    <GuideSectionHeading section={section} />
    {children}
  </section>
);
