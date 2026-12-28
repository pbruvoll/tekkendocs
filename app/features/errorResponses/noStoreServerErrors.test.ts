import { type MiddlewareFunction } from 'react-router';
import { expect, test } from 'vitest';
import { noStoreServerErrors } from './noStoreServerErrors';

const getCacheControl = async (status: number) => {
  const response = (await noStoreServerErrors(
    {} as Parameters<MiddlewareFunction<Response>>[0],
    async () =>
      new Response(null, {
        status,
        headers: { 'Cache-Control': 'public, max-age=300' },
      }),
  )) as Response;
  return response.headers.get('Cache-Control');
};

test.each([500, 503])('does not let a %i be cached', async (status) => {
  expect(await getCacheControl(status)).toBe('no-store');
});

test('keeps the caching of a page', async () => {
  expect(await getCacheControl(200)).toBe('public, max-age=300');
});

test('keeps the caching of a 404, so that requests for missing sheets do not use up the Google Sheets quota', async () => {
  expect(await getCacheControl(404)).toBe('public, max-age=300');
});
