import {
  Check,
  Download,
  Image as ImageIcon,
  Link as LinkIcon,
  Loader2,
  Share2,
  X,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu';
import { getMoveOgImage } from '~/features/moveOgImage/moveOgImage';
import { type ShareStatus, useShare } from '~/features/share/useShare';
import { cn } from '~/lib/utils';
import { type Move } from '~/types/Move';
import { commandToUrlSegment } from '~/utils/moveUtils';
import { getMoveShareUrl } from './getMoveShareUrl';

type ShareMoveButtonProps = {
  characterId: string;
  move: Move;
  className?: string;
  size?: number;
};

const labelByStatus: Partial<Record<ShareStatus, string>> = {
  pending: 'Preparing...',
  copied: 'Copied!',
  downloaded: 'Saved!',
  error: 'Share failed',
};

const iconByStatus: Partial<Record<ShareStatus, typeof Share2>> = {
  pending: Loader2,
  copied: Check,
  downloaded: Download,
  error: X,
};

const fetchImage = async (url: string): Promise<Blob> => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load ${url}: ${response.status}`);
  }
  return response.blob();
};

export const ShareMoveButton = ({
  characterId,
  move,
  className,
  size = 20,
}: ShareMoveButtonProps) => {
  const { status, shareText, shareImage } = useShare();
  const moveSegment = commandToUrlSegment(move.command);

  const handleShareLink = () => {
    const url = getMoveShareUrl(
      window.location.origin,
      characterId,
      move.command,
    );
    shareText(url, { url });
  };

  // the card is only fetched on click, since a new card is rendered on the server
  const handleShareImage = () =>
    shareImage(
      () => fetchImage(getMoveOgImage(characterId, move).url),
      `${characterId}-${moveSegment}.png`,
    );

  // the items are disabled instead of the trigger, which has to stay focusable
  // to get the focus back when the menu closes
  const isPending = status === 'pending';
  const Icon = iconByStatus[status] ?? Share2;
  const label = labelByStatus[status];

  return (
    <span className={cn('relative flex', className)}>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label="Share move"
          className="cursor-pointer rounded-full p-1 text-muted-foreground transition-colors hover:bg-background/80 hover:text-primary"
        >
          <Icon
            size={size}
            className={isPending ? 'animate-spin' : undefined}
            aria-hidden
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-auto">
          <DropdownMenuItem
            className="cursor-pointer"
            disabled={isPending}
            onClick={handleShareLink}
          >
            <LinkIcon aria-hidden />
            Share link
          </DropdownMenuItem>
          <DropdownMenuItem
            className="cursor-pointer"
            disabled={isPending}
            onClick={handleShareImage}
          >
            <ImageIcon aria-hidden />
            Share image
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <span
        aria-live="polite"
        className={cn(
          'pointer-events-none absolute top-full right-0 z-10 whitespace-nowrap text-sm',
          label && 'rounded-md bg-popover px-2 py-1 text-popover-foreground',
        )}
      >
        {label}
      </span>
    </span>
  );
};
