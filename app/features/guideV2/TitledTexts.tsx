import { Heading } from '~/components/ui/heading';
import { type GuideSectionKey } from '~/features/guideLanguage/texts/guideTexts';
import { staticListKey } from '~/utils/staticListKey';
import { GuideCard, GuideCardGrid } from './GuideCard';
import { GuideSection } from './GuideSection';
import { GuideText } from './GuideText';

type TitledTextsProps = {
  items: { title: string; description?: string }[];
  section: GuideSectionKey;
};

/** Texts with a plain title, like the defensive tips and the installments */
export const TitledTexts = ({ items, section }: TitledTextsProps) => (
  <GuideSection section={section}>
    <GuideCardGrid texts={items.map((item) => item.description)}>
      {items.map(({ title, description }, index) => (
        <GuideCard key={staticListKey(index)}>
          <Heading as="h3" size="3">
            {title}
          </Heading>
          {description && <GuideText className="mt-1.5" text={description} />}
        </GuideCard>
      ))}
    </GuideCardGrid>
  </GuideSection>
);
