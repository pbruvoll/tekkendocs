export const storageKey = 'christmasTheme';
export const seasonAttribute = 'data-christmas-season';
export const themeAttribute = 'data-christmas';

/**
 * Runs before first paint, so the decorations never flash in or out. The
 * season is read from the visitor's own clock (1 December to 6 January), so
 * the theme comes and goes without a deploy and cached pages never carry it
 * out of season. Visitors can turn it off; that choice is kept in
 * localStorage. `?christmas=1` shows it outside the season, for testing.
 */
const script = `(function () {
  var root = document.documentElement;
  var now = new Date();
  var month = now.getMonth();
  var inSeason = month === 11 || (month === 0 && now.getDate() <= 6);
  if (new URLSearchParams(location.search).get('christmas') === '1') {
    inSeason = true;
  }
  if (!inSeason) return;
  root.setAttribute('${seasonAttribute}', '');
  var off = false;
  try {
    off = localStorage.getItem('${storageKey}') === 'off';
  } catch (e) {}
  if (!off) root.setAttribute('${themeAttribute}', '');
})();`;

export const ChristmasThemeScript = () => (
  <script dangerouslySetInnerHTML={{ __html: script }} />
);
