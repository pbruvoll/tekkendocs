/** The moves of a combo like "b+2 T! > f,f+4 > 3,2" */
export const splitCombo = (combo: string) =>
  combo
    .split('>')
    .map((step) => step.trim())
    .filter(Boolean);
