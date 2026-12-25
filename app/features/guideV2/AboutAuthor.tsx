import { TextWithLinks } from '~/components/TextWithLinks';
import { staticListKey } from '~/utils/staticListKey';
import { GuideSection } from './GuideSection';

type AboutAuthorProps = {
  sections: string[];
};
export const AboutAuthor = ({ sections }: AboutAuthorProps) => (
  <GuideSection section="aboutTheAuthor">
    <div className="max-w-[70ch] space-y-4">
      {sections.map((section, index) => (
        <p key={staticListKey(index)}>
          <TextWithLinks text={section} />
        </p>
      ))}
    </div>
  </GuideSection>
);
