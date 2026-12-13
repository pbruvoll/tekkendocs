import { PencilIcon } from 'lucide-react';
import { ContentContainer } from '~/components/ContentContainer';
import { headingVariants } from '~/components/ui/heading';
import { SnowAreaEnd } from '~/features/christmasTheme/components/Snowfall';
import { cn } from '~/lib/utils';
import { t8AvatarMap } from '~/utils/t8AvatarMap';
import { getCharacterDisplayName } from './characterDisplayName';
import { getCharacterNavData } from './characterNavData';
import Nav from './Nav';

type CharacterPageHeaderProps = {
  characterName: string;
  editUrl?: string;
};

export const CharacterPageHeader = ({
  characterName,
  editUrl,
}: CharacterPageHeaderProps) => {
  return (
    <ContentContainer enableTopPadding>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            className="aspect-square w-12"
            src={t8AvatarMap[characterName]}
            alt={characterName}
          />
          {/* the character name is shared chrome, not the title of the page
              below it, so each sub page renders its own h1 */}
          <p
            className={cn(
              headingVariants({ size: '6' }),
              'display-heading my-2 uppercase',
            )}
          >
            {getCharacterDisplayName(characterName)}
          </p>
        </div>
        {editUrl && (
          <a
            className="flex items-center gap-2 text-primary"
            target="_blank"
            rel="noopener"
            href={editUrl}
          >
            <PencilIcon className="size-3.5" />
            Edit
          </a>
        )}
      </div>

      <Nav navData={getCharacterNavData(characterName)} />
      <SnowAreaEnd />
    </ContentContainer>
  );
};
