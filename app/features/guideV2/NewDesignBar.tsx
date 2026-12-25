import { Link, useLocation } from 'react-router';
import { DiscordContactProvider } from '~/utils/getInTouch';
import { withSearchParam } from '~/utils/searchParamUtils';
import { guideDesignParam } from './guideDesign';

// in english in every language, since the links are gone after the trial
const linkClassName = 'text-primary underline underline-offset-4';

/** Shown on top of the redesigned guide page */
export const NewDesignBar = () => {
  const { search } = useLocation();
  return (
    <p
      lang="en"
      dir="ltr"
      className="my-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground"
    >
      You are trying the new guide design
      <a
        href={new DiscordContactProvider().buildContactUrl('invite')}
        target="_blank"
        rel="noreferrer"
        className={linkClassName}
      >
        Give feedback on Discord
      </a>
      <Link
        to={{ search: withSearchParam(search, guideDesignParam, undefined) }}
        className={linkClassName}
      >
        Back to the current design
      </Link>
    </p>
  );
};
