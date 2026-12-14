import { expect, test } from 'vitest';
import { estimate, pwnedCount } from './strength';

test('pwnedCount sends only the hash prefix and matches the suffix', async () => {
  // SHA-1("password") = 5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8
  let url = '';
  const fake = (async (u: string) => {
    url = u;
    return new Response('0018A45C4D1DEF81644B54AB7F969B88D65:1\r\n1E4C9B93F3F0682250B6CF8331B7EE68FD8:9659365\r\n');
  }) as typeof fetch;
  expect(await pwnedCount('password', fake)).toBe(9659365);
  expect(url).toBe('https://api.pwnedpasswords.com/range/5BAA6');
  expect(await pwnedCount('not-in-list', fake)).toBe(0);
});

test('estimate scores a common password low and a random one high', async () => {
  expect((await estimate('password')).score).toBe(0);
  expect((await estimate('password')).feedback.warning).toBe('topTen');
  expect((await estimate('vT9#qL2!xR7@mW4$')).score).toBe(4);
});
