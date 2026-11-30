import { Button } from '~/components/ui/button';

/** Suggests a reload, which fixes errors caused by an outdated version of the site */
export const ReloadPageHint = () => (
  <div className="not-prose my-4 flex flex-wrap items-center gap-3">
    <p>Reloading the page might fix the problem.</p>
    <Button onClick={() => window.location.reload()}>Reload page</Button>
  </div>
);
