import { ChevronDown, List } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router';
import {
  type GuideSectionKey,
  getGuideSectionId,
} from '~/features/guideLanguage/texts/guideTexts';
import { useGuideContext } from '~/features/guides/GuideContext';
import { cn } from '~/lib/utils';
import {
  type GuidePart,
  getGuidePartId,
  getGuidePartTitle,
  isPartTitle,
} from './guideSections';
import { useActiveSection } from './useActiveSection';

type GuideNavProps = {
  parts: GuidePart[];
};

/** Follows the reader down the page: a bar with a menu on small screens, and a sidebar on large */
export const GuideNav = ({ parts }: GuideNavProps) => {
  // the first section of a part is active from the title of the part
  const anchors = parts.flatMap(({ key, sections }) =>
    sections.map((section, index) => ({
      section,
      id: index === 0 ? getGuidePartId(key) : getGuideSectionId(section),
    })),
  );
  const activeId = useActiveSection(anchors.map(({ id }) => id));
  const activeSection = anchors.find(({ id }) => id === activeId)?.section;
  if (!anchors.length) return null;
  return (
    <>
      <GuideNavBar parts={parts} activeSection={activeSection} />
      <GuideNavSidebar parts={parts} activeSection={activeSection} />
    </>
  );
};

type NavVariantProps = GuideNavProps & { activeSection?: GuideSectionKey };

/** The links of one part of the guide, below a title that goes to its start */
const PartLinks = ({
  part,
  activeSection,
  linkClassName,
  onClick,
}: {
  part: GuidePart;
  activeSection?: GuideSectionKey;
  linkClassName: string;
  onClick?: () => void;
}) => {
  const { texts } = useGuideContext();
  const { search } = useLocation();
  const isTitleActive = part.key === activeSection;
  const sections = part.sections.filter((section) => !isPartTitle(section));
  return (
    <>
      <Link
        to={{ search, hash: getGuidePartId(part.key) }}
        aria-current={isTitleActive ? 'location' : undefined}
        onClick={onClick}
        className={cn(
          'block text-sm font-semibold uppercase tracking-widest transition-colors hover:text-foreground',
          linkClassName,
          isTitleActive ? 'text-primary' : 'text-muted-foreground',
        )}
      >
        {getGuidePartTitle(part.key, texts)}
      </Link>
      {sections.length > 0 && (
        <ul>
          {sections.map((section) => (
            <li key={section}>
              <SectionLink
                section={section}
                isActive={section === activeSection}
                onClick={onClick}
                className={linkClassName}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
};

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
        'block border-s-2 ps-3 text-sm transition-colors',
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

const GuideNavBar = ({ parts, activeSection }: NavVariantProps) => {
  const { texts } = useGuideContext();
  // a details element, so the menu also opens before the page is hydrated
  const detailsRef = useRef<HTMLDetailsElement>(null);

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
          {parts.map((part) => (
            <li key={part.key} className="mb-2 break-inside-avoid">
              <PartLinks
                part={part}
                activeSection={activeSection}
                onClick={close}
                linkClassName="py-2.5"
              />
            </li>
          ))}
        </ul>
      </details>
    </nav>
  );
};

const GuideNavSidebar = ({ parts, activeSection }: NavVariantProps) => {
  const { texts } = useGuideContext();
  const navRef = useRef<HTMLElement>(null);

  // keeps the active link visible when the list is taller than the screen.
  // scrollIntoView would scroll the page too
  useEffect(() => {
    const nav = navRef.current;
    const link = activeSection && nav?.querySelector('[aria-current]');
    if (!nav || !link) return;
    const navRect = nav.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    if (linkRect.top < navRect.top) {
      nav.scrollTop -= navRect.top - linkRect.top + 40;
    } else if (linkRect.bottom > navRect.bottom) {
      nav.scrollTop += linkRect.bottom - navRect.bottom + 40;
    }
  }, [activeSection]);

  return (
    <nav
      ref={navRef}
      aria-label={texts.inThisGuide}
      className="sticky top-[calc(var(--header-height)+1.5rem)] order-last mt-10 max-h-[calc(100dvh-var(--header-height)-3rem)] self-start overflow-y-auto max-lg:hidden"
    >
      <ul className="space-y-4">
        {parts.map((part) => (
          <li key={part.key}>
            <PartLinks
              part={part}
              activeSection={activeSection}
              linkClassName="py-1"
            />
          </li>
        ))}
      </ul>
    </nav>
  );
};
