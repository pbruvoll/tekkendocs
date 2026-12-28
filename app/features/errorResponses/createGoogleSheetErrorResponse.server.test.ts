import { expect, test, vi } from 'vitest';
import { createGoogleSheetErrorResponse } from './createGoogleSheetErrorResponse.server';

const googleError = (status: number, message: string) =>
  Object.assign(new Error(message), {
    status,
    config: { headers: { authorization: 'secret-token' } },
  });

const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

const getStatus = (exception: unknown) =>
  createGoogleSheetErrorResponse(exception, 'jin', 'doc').init?.status;

test.each([
  ['an unknown name', 'Unable to parse range: nosuchcharacter'],
  [
    'an unknown name that looks like a cell',
    "Range ('armor-king'!JIN1) exceeds grid limits. Max rows: 127, max columns: 9",
  ],
])('is a 404 for %s', (_name, message) => {
  expect(getStatus(googleError(400, message))).toBe(404);
});

test.each([
  ['a used up quota', googleError(429, 'Quota exceeded')],
  ['rejected credentials', googleError(400, 'invalid_grant')],
  ['a network error', new TypeError('fetch failed')],
])('is a 503 for %s', (_name, exception) => {
  expect(getStatus(exception)).toBe(503);
});

test('logs the status and message, but not the access token', () => {
  createGoogleSheetErrorResponse(
    googleError(429, 'Quota exceeded'),
    'jin',
    'doc',
  );
  const logged = JSON.stringify(warn.mock.calls);
  expect(logged).toContain('429');
  expect(logged).toContain('Quota exceeded');
  expect(logged).not.toContain('secret-token');
});
