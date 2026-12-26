import { Drawer } from '@base-ui/react/drawer';
import { Popover } from '@base-ui/react/popover';
import { ArrowLeft, ArrowRight, XIcon } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router';
import { MoveLinkClickContext } from '~/components/MoveLinkClickContext';
import { MovePropertyIconList } from '~/components/MovePropertyIconList';
import { MoveVideo } from '~/components/MoveVideo';
import { Button } from '~/components/ui/button';
import { HeartButton } from '~/features/favorites/HeartButton';
import { useIsFavorite } from '~/features/favorites/useFavorites';
import { useGuideContext } from '~/features/guides/GuideContext';
import { type Move } from '~/types/Move';
import { commandToUrlSegmentEncoded, hasVideo } from '~/utils/moveUtils';
import { MoveSummary } from './MoveSummary';
import { RelatedMoves } from './RelatedMoves';

type Preview = {
  /** The moves the reader went through in the preview. The last one is shown */
  moves: Move[];
  link: HTMLAnchorElement;
  type: 'popover' | 'drawer';
};

/** The click opens the link in a new tab or window */
const isModifiedClick = (event: React.MouseEvent) =>
  event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

const isMoveLink = (target: EventTarget | null) =>
  target instanceof Element && !!target.closest('a[aria-haspopup=dialog]');

type MovePreviewProviderProps = React.PropsWithChildren<{
  lang: string;
  dir?: 'ltr' | 'rtl';
}>;

/** Makes the move links inside it open a preview of the move, so the reader
 * keeps their place in the guide. They are still links, so opening one in a new
 * tab works as usual */
export const MovePreviewProvider = ({
  lang,
  dir,
  children,
}: MovePreviewProviderProps) => {
  const [open, setOpen] = useState(false);
  // kept when closing, so the content stays during the animation
  const [preview, setPreview] = useState<Preview>();
  const popoverRef = useRef<HTMLDivElement>(null);

  const onMoveLinkClick = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, move: Move) => {
      if (isModifiedClick(event)) return;
      event.preventDefault();
      setPreview({
        moves: [move],
        link: event.currentTarget,
        type: window.matchMedia('(min-width: 768px)').matches
          ? 'popover'
          : 'drawer',
      });
      setOpen(true);
    },
    [],
  );

  const goTo = (event: React.MouseEvent, moves: Move[]) => {
    if (!preview) return;
    // the clicked element disappears, so the focus is moved before that
    const popup = event.currentTarget.closest('[role=dialog]');
    if (popup instanceof HTMLElement) {
      popup.focus({ preventScroll: true });
      popup.scrollTop = 0;
    }
    setPreview({ ...preview, moves });
  };

  return (
    <MoveLinkClickContext value={onMoveLinkClick}>
      {children}
      <Popover.Root
        modal="trap-focus"
        open={open && preview?.type === 'popover'}
        onOpenChange={(nextOpen, details) => {
          // a click on another move link replaces the content instead
          if (
            details.reason === 'outside-press' &&
            isMoveLink(details.event.target)
          ) {
            details.cancel();
            return;
          }
          setOpen(nextOpen);
        }}
      >
        <Popover.Portal>
          <Popover.Positioner
            anchor={preview?.link}
            sideOffset={8}
            collisionPadding={{ top: 56, bottom: 8, left: 8, right: 8 }}
            className="z-50"
          >
            <Popover.Popup
              ref={popoverRef}
              // focusing the first button instead scrolls the page
              initialFocus={popoverRef}
              finalFocus={() => preview?.link ?? null}
              className="max-h-(--available-height) w-96 overflow-y-auto overscroll-contain origin-(--transform-origin) rounded-xl bg-popover p-4 text-popover-foreground shadow-[0_16px_64px_rgb(0_0_0/0.7)] ring-1 ring-foreground/20 outline-none transition duration-100 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0"
            >
              <div lang={lang} dir={dir}>
                {preview && (
                  <PreviewContent
                    moves={preview.moves}
                    goTo={goTo}
                    Title={Popover.Title}
                    Close={Popover.Close}
                  />
                )}
              </div>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
      <Drawer.Root
        open={open && preview?.type === 'drawer'}
        onOpenChange={setOpen}
      >
        <Drawer.Portal>
          <Drawer.Backdrop className="fixed inset-0 z-50 min-h-dvh bg-black opacity-[calc(0.6*(1-var(--drawer-swipe-progress)))] transition-opacity duration-300 data-ending-style:opacity-0 data-starting-style:opacity-0 data-swiping:duration-0" />
          <Drawer.Viewport className="fixed inset-0 z-50 flex items-end">
            <Drawer.Popup
              finalFocus={() => preview?.link ?? null}
              className="max-h-[85dvh] w-full transform-[translateY(var(--drawer-swipe-movement-y))] overflow-y-auto overscroll-contain rounded-t-2xl bg-popover px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] text-popover-foreground ring-1 ring-foreground/20 outline-none transition-transform duration-300 ease-out data-ending-style:transform-[translateY(100%)] data-starting-style:transform-[translateY(100%)] data-swiping:duration-0 data-swiping:select-none"
            >
              <div
                aria-hidden
                className="mx-auto mb-3 h-1 w-10 rounded-full bg-muted-foreground/40"
              />
              <Drawer.Content lang={lang} dir={dir}>
                {preview && (
                  <PreviewContent
                    moves={preview.moves}
                    goTo={goTo}
                    Title={Drawer.Title}
                    Close={Drawer.Close}
                  />
                )}
              </Drawer.Content>
            </Drawer.Popup>
          </Drawer.Viewport>
        </Drawer.Portal>
      </Drawer.Root>
    </MoveLinkClickContext>
  );
};

type PreviewContentProps = {
  moves: Move[];
  goTo: (event: React.MouseEvent, moves: Move[]) => void;
  Title: typeof Popover.Title | typeof Drawer.Title;
  Close: typeof Popover.Close | typeof Drawer.Close;
};
const PreviewContent = ({ moves, goTo, Title, Close }: PreviewContentProps) => {
  const move = moves[moves.length - 1];
  const { charUrl, texts } = useGuideContext();
  const { isFavorite, toggleFavorite } = useIsFavorite(move);
  return (
    <>
      <div className="flex items-start gap-1">
        {moves.length > 1 && (
          <Button
            variant="ghost"
            size="icon-sm"
            className="-ms-2"
            aria-label={texts.back}
            onClick={(event) => goTo(event, moves.slice(0, -1))}
          >
            <ArrowLeft className="rtl:rotate-180" />
          </Button>
        )}
        <div className="min-w-0 grow">
          <Title dir="ltr" className="text-lg/7 font-bold rtl:text-end">
            {move.command}
          </Title>
          {move.name && (
            <p dir="ltr" className="text-sm text-muted-foreground rtl:text-end">
              {move.name}
            </p>
          )}
        </div>
        <HeartButton isFavorite={isFavorite} onToggle={toggleFavorite} />
        <Close
          aria-label={texts.close}
          render={<Button variant="ghost" size="icon-sm" />}
        >
          <XIcon />
        </Close>
      </div>
      {hasVideo(move) && (
        <MoveVideo
          key={move.id}
          className="mt-3 overflow-hidden rounded-md"
          move={move}
        />
      )}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <MoveSummary move={move} />
      </div>
      <div className="mt-3 flex min-h-8 items-center justify-between gap-3">
        <Link
          to={`${charUrl}/${commandToUrlSegmentEncoded(move.command)}`}
          className="flex items-center gap-1.5 text-sm font-medium text-primary"
        >
          {texts.fullMovePage}
          <ArrowRight aria-hidden className="size-4 rtl:rotate-180" />
        </Link>
        <MovePropertyIconList move={move} size="small" />
      </div>
      <RelatedMoves
        key={move.command}
        move={move}
        onMoveClick={(event, relatedMove) => {
          if (isModifiedClick(event)) return;
          event.preventDefault();
          goTo(event, [...moves, relatedMove]);
        }}
      />
    </>
  );
};
