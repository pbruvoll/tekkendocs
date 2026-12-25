import { Fragment } from 'react';
import { staticListKey } from '~/utils/staticListKey';
import { splitCombo } from './guideUtils';

/** A combo like "b+2 T! > f,f+4", where lines only break between the moves */
export const ComboSteps = ({ combo }: { combo: string }) => (
  <p dir="ltr">
    {splitCombo(combo).map((step, index) => (
      <Fragment key={staticListKey(index)}>
        {index > 0 && ' '}
        <span className="inline-block">
          {index > 0 && <span className="text-muted-foreground">→ </span>}
          {step}
        </span>
      </Fragment>
    ))}
  </p>
);
