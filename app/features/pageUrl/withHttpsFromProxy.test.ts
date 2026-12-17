import { expect, test } from 'vitest';
import { withHttpsFromProxy } from './withHttpsFromProxy';

const url = new URL('http://tekkendocs.com/t8/jin');

test('uses https when the proxy received https', () => {
  const request = new Request(url, {
    headers: { 'x-forwarded-proto': 'https' },
  });
  expect(withHttpsFromProxy(url, request).href).toBe(
    'https://tekkendocs.com/t8/jin',
  );
});

// pages are cached by the CDN, so a host sent by one client would end up in everyone's page
test('keeps the host when a forwarded host is sent', () => {
  const request = new Request(url, {
    headers: {
      'x-forwarded-proto': 'https',
      'x-forwarded-host': 'evil.example',
    },
  });
  expect(withHttpsFromProxy(url, request).host).toBe('tekkendocs.com');
});
