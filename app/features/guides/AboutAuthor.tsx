import { TextWithLinks } from '~/components/TextWithLinks';
import { getGuideSectionId } from '~/features/guideLanguage/texts/guideTexts';
import { staticListKey } from '~/utils/staticListKey';
import { GuideSectionHeading } from './GuideSectionHeading';

type AboutAuthorProps = {
  sections: string[];
};
export const AboutAuthor = ({ sections }: AboutAuthorProps) => {
  return (
    <section id={getGuideSectionId('aboutTheAuthor')} className="my-6 mb-10">
      <GuideSectionHeading section="aboutTheAuthor" />
      {sections.map((section, index) => (
        <p key={staticListKey(index)} className="my-2 mb-4">
          <TextWithLinks text={section} />
        </p>
      ))}
    </section>
  );
};
