import type { ZxcvbnFactory, ZxcvbnResult } from '@zxcvbn-ts/core';

const keysOf = <T extends Record<string, string>>(o: T) => Object.fromEntries(Object.keys(o).map((k) => [k, k])) as T;

let estimator: Promise<ZxcvbnFactory> | undefined;

/** Loads zxcvbn and its ~1 MB of dictionaries on first use, in their own chunk. */
function load(): Promise<ZxcvbnFactory> {
  estimator ??= Promise.all([
    import('@zxcvbn-ts/core'),
    import('@zxcvbn-ts/language-common'),
    import('@zxcvbn-ts/language-en'),
  ]).then(
    ([core, common, en]) =>
      new core.ZxcvbnFactory({
        // Feedback comes back as message keys (e.g. "topTen"); the UI translates them per language.
        translations: {
          ...en.translations,
          warnings: keysOf(en.translations.warnings),
          suggestions: keysOf(en.translations.suggestions),
        },
        graphs: common.adjacencyGraphs,
        dictionary: { ...common.dictionary, ...en.dictionary },
      }),
  );
  return estimator;
}

export const estimate = async (password: string): Promise<ZxcvbnResult> => (await load()).check(password);

/**
 * Times the password appears in the Have I Been Pwned corpus, via k-anonymity:
 * only the first 5 hex chars of its SHA-1 leave the device.
 */
export async function pwnedCount(password: string, fetchFn: typeof fetch = fetch): Promise<number> {
  const digest = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(password));
  const hex = [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  const res = await fetchFn(`https://api.pwnedpasswords.com/range/${hex.slice(0, 5)}`, {
    headers: { 'Add-Padding': 'true' },
  });
  if (!res.ok) throw new Error(`Breach check failed (HTTP ${res.status}).`);
  const suffix = hex.slice(5);
  for (const line of (await res.text()).split('\n')) {
    const [hash, count] = line.trim().split(':');
    if (hash === suffix) return Number(count);
  }
  return 0;
}
