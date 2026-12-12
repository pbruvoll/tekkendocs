import { SnowflakeIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { storageKey, themeAttribute } from '../ChristmasThemeScript';

/** Header button that turns the Christmas theme off and on again. Only shown during the season. */
export const ChristmasThemeToggle = () => {
  const [isOn, setIsOn] = useState(true);

  useEffect(() => {
    setIsOn(document.documentElement.hasAttribute(themeAttribute));
  }, []);

  const toggle = () => {
    const next = !isOn;
    document.documentElement.toggleAttribute(themeAttribute, next);
    try {
      if (next) localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, 'off');
    } catch {
      // The choice then lasts until the next page load
    }
    setIsOn(next);
  };

  const label = isOn ? 'Turn off Christmas theme' : 'Turn on Christmas theme';
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={isOn}
      onClick={toggle}
      className={`christmas-season-only cursor-pointer px-2 ${isOn ? '' : 'opacity-50'}`}
    >
      <SnowflakeIcon size="2em" />
    </button>
  );
};
