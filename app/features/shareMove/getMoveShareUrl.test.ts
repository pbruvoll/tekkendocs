import { expect, test } from 'vitest';
import { getMoveShareUrl } from './getMoveShareUrl';

const origin = 'https://tekkendocs.com';

test.each([
  ['df+3,2,1*', 'df3,2,1%2A'],
  ['12**', '12%2A%2A'],
  ['ws3,3,DF3,3...', 'ws3,3,DF3,3%2E%2E%2E'],
  ['H.2+3', 'H.23'],
])('makes a link for %s that survives chat apps', (command, segment) => {
  expect(getMoveShareUrl(origin, 'kazuya', command)).toBe(
    `${origin}/t8/kazuya/${segment}`,
  );
});
