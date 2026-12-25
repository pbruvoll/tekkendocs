import { ChevronDown, List } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router';
import {
  type GuideSectionKey,
  getGuideSectionId,
} from '~/features/guideLanguage/texts/guideTexts';
import { useGuideContext } from '~/features/guides/GuideContext';
import { cn } from '~/lib/utils';
import { subSections } from './guideSections';
import { useActiveSection } from './useActiveSection';

type GuideNavProps = {
  sections: GuideSectionKey[];
};

/** Follows the reader down the page: a bar with a menu on small screens, and a sidebar on large */
export const GuideNav = ({ sections }: GuideNavProps) => {
  const activeId = useActiveSection(sections.map(getGuideSectionId));
  if (!sections.length) return null;
  return (
    <>
      <GuideNavBar sections={sections} activeId={activeId} />
      <GuideNavSidebar sections={sections} activeId={activeId} />
    </>
  );
};

type NavVariantProps = GuideNavProps & { activeId?: string };

const SectionLink = ({
  section,
  isActive,
  className,
  onClick,
}: {
  section: GuideSectionKey;
  isActive: boolean;
  className?: string;
  onClick?: () => void;
}) => {
  const { texts } = useGuideContext();
  const { search } = useLocation();
  return (
    <Link
      // keeps the search, since it holds the language of the guide
      to={{ search, hash: getGuideSectionId(section) }}
      aria-current={isActive ? 'location' : undefined}
      onClick={onClick}
      className={cn(
        'block border-s-2 transition-colors',
        isActive
          ? 'border-primary font-medium text-primary'
          : 'border-border text-muted-foreground hover:border-muted-foreground hover:text-foreground',
        className,
      )}
    >
      {texts.sections[section]}
    </Link>
  );
};

const GuideNavBar = ({ sections, activeId }: NavVariantProps) => {
  const { texts } = useGuideContext();
  // a details element, so the menu also opens before the page is hydrated
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const activeSection = sections.find((s) => getGuideSectionId(s) === activeId);

  const close = () => {
    if (detailsRef.current) detailsRef.current.open = false;
  };

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const details = detailsRef.current;
      if (details?.open && !details.contains(event.target as Node)) {
        details.open = false;
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const details = detailsRef.current;
      if (event.key === 'Escape' && details?.open) {
        details.open = false;
        details.querySelector('summary')?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <nav
      aria-label={texts.inThisGuide}
      className="sticky top-header-height z-40 -mx-2 mt-4 border-y border-border bg-card sm:-mx-4 lg:hidden"
    >
      <details ref={detailsRef} className="group">
        <summary className="flex h-11 cursor-pointer list-none items-center gap-2.5 px-2 sm:px-4 [&::-webkit-details-marker]:hidden">
          <List aria-hidden className="size-4 shrink-0 text-primary" />
          <span className="min-w-0 truncate text-sm font-semibold">
            {activeSection ? texts.sections[activeSection] : texts.inThisGuide}
          </span>
          <ChevronDown
            aria-hidden
            className="ms-auto size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
          />
        </summary>
        <ul className="absolute inset-x-0 top-full max-h-[calc(100dvh-8rem)] columns-2 gap-x-3 overflow-y-auto border-b border-border bg-card px-2 pt-1 pb-3 shadow-xl shadow-black/50 sm:columns-3 sm:px-4">
          {sections.map((section) => (
            <li key={section} className="break-inside-avoid">
              <SectionLink
                section={section}
                isActive={section === activeSection}
                onClick={close}
                className={cn(
                  'py-2.5 ps-3 text-sm',
                  subSections.has(section) && 'ps-6',
                )}
              />
            </li>
          ))}
        </ul>
      </details>
    </nav>
  );
};

const GuideNavSidebar = ({ sections, activeId }: NavVariantProps) => {
  const { texts } = useGuideContext();
  const navRef = useRef<HTMLElement>(null);

  // keeps the active link visible when the list is taller than the screen.
  // scrollIntoView would scroll the page too
  useEffect(() => {
    const nav = navRef.current;
    const link = activeId && nav?.querySelector('[aria-current]');
    if (!nav || !link) return;
    const navRect = nav.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    if (linkRect.top < navRect.top) {
      nav.scrollTop -= navRect.top - linkRect.top + 40;
    } else if (linkRect.bottom > navRect.bottom) {
      nav.scrollTop += linkRect.bottom - navRect.bottom + 40;
    }
  }, [activeId]);

  return (
    <nav
      ref={navRef}
      aria-label={texts.inThisGuide}
      className="sticky top-[calc(var(--header-height)+1.5rem)] order-last mt-10 max-h-[calc(100dvh-var(--header-height)-3rem)] self-start overflow-y-auto max-lg:hidden"
    >
      <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        {texts.inThisGuide}
      </p>
      <ul>
        {sections.map((section) => (
          <li key={section}>
            <SectionLink
              section={section}
              isActive={getGuideSectionId(section) === activeId}
              className={cn(
                'py-1 ps-3 text-sm',
                subSections.has(section) && 'ps-6',
              )}
            />
          </li>
        ))}
      </ul>
    </nav>
  );
};
