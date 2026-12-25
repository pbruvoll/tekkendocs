import { useEffect, useState } from 'react';

// a section is active once its top is above this, just below where a
// clicked section lands
const activeLine = 130;

const isAboveActiveLine = (id: string) => {
  const element = document.getElementById(id);
  return !!element && element.getBoundingClientRect().top <= activeLine;
};

const isAtPageBottom = () =>
  window.innerHeight + window.scrollY >=
  document.documentElement.scrollHeight - 2;

/** The id of the section being read, or undefined above the first one */
export const useActiveSection = (ids: string[]) => {
  const [activeId, setActiveId] = useState<string>();
  const joinedIds = ids.join(' ');

  useEffect(() => {
    const sectionIds = joinedIds.split(' ');
    let frame = 0;
    const update = () => {
      frame = 0;
      // the last sections can be too short to ever reach the line
      const candidates = isAtPageBottom()
        ? sectionIds
        : sectionIds.filter(isAboveActiveLine);
      setActiveId(candidates.at(-1));
    };
    const requestUpdate = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
    };
  }, [joinedIds]);

  return activeId;
};
