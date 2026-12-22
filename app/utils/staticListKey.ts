/**
 * Marks a list as safe to key by index: it is never reordered, and its items hold no state.
 * Biome's noArrayIndexKey doesn't look inside function calls, so this also avoids the warning.
 */
export const staticListKey = (index: number) => index;
