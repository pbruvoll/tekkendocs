import { ExternalLink } from 'lucide-react';
import { characterInfoT8List } from '~/constants/characterInfoListT8';
import { useGuideContext } from '~/features/guides/GuideContext';
import { type ExternalResource } from '~/features/guides/GuideData';
import { getReplayDatabaseUrl } from '~/features/replayDatabase/replayDatabaseUrl';
import { staticListKey } from '~/utils/staticListKey';
import { GuideCard } from './GuideCard';
import { GuideSection } from './GuideSection';

export const ExternalResources = ({
  externalResources,
  characterId,
}: {
  externalResources: ExternalResource[];
  characterId: string;
}) => {
  const { texts } = useGuideContext();
  const character =
    characterInfoT8List.find((c) => c.id === characterId)?.displayName ??
    characterId;
  const resources: ExternalResource[] = [
    ...externalResources,
    {
      name: texts.replayDatabaseLink({ character }),
      url: getReplayDatabaseUrl(characterId),
    },
  ];
  return (
    <GuideSection section="externalResources">
      <GuideCard className="p-0 sm:p-0">
        <ul className="divide-y divide-border">
          {resources.map((resource, index) => (
            <li key={staticListKey(index)}>
              <a
                className="flex items-center justify-between gap-3 px-3 py-2.5 text-primary transition-colors hover:bg-muted sm:px-4"
                target="_blank"
                href={resource.url}
                rel="noreferrer"
              >
                <span className="min-w-0 wrap-anywhere">{resource.name}</span>
                <ExternalLink
                  aria-hidden
                  className="size-4 shrink-0 text-muted-foreground"
                />
              </a>
            </li>
          ))}
        </ul>
      </GuideCard>
    </GuideSection>
  );
};
