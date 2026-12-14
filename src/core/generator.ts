export const SETS = {
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lower: 'abcdefghijklmnopqrstuvwxyz',
  digits: '0123456789',
  symbols: '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~',
} as const;

export type SetName = keyof typeof SETS;

const AMBIGUOUS = new Set('Il1|O0o`\'"');

/** Uniform integer in [0, max). Rejection sampling avoids the modulo bias of `rand % max`. */
export function randomInt(max: number): number {
  if (!Number.isInteger(max) || max < 1 || max > 2 ** 32) throw new RangeError(`bad max: ${max}`);
  const limit = 2 ** 32 - (2 ** 32 % max);
  const buf = new Uint32Array(1);
  do crypto.getRandomValues(buf);
  while (buf[0] >= limit);
  return buf[0] % max;
}

const pick = <T>(xs: ArrayLike<T>): T => xs[randomInt(xs.length)];

function shuffle<T>(xs: T[]): T[] {
  for (let i = xs.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [xs[i], xs[j]] = [xs[j], xs[i]];
  }
  return xs;
}

export interface PasswordOptions {
  length: number;
  sets: SetName[];
  custom?: string;
  exclude?: string;
  noAmbiguous?: boolean;
}

/** Characters for each group, after exclusions, deduplicated. Empty groups are dropped. */
export function charGroups(o: PasswordOptions): string[][] {
  const banned = new Set(o.exclude ?? '');
  const keep = (s: string) => [...new Set(s)].filter((c) => !banned.has(c) && !(o.noAmbiguous && AMBIGUOUS.has(c)));
  return [...o.sets.map((s) => SETS[s]), o.custom ?? ''].map(keep).filter((g) => g.length > 0);
}

export function generatePassword(o: PasswordOptions): string {
  const groups = charGroups(o);
  // `cause` carries an i18n key so the UI can show the message in the user's language.
  if (groups.length === 0) throw new Error('Select at least one character type.', { cause: { key: 'errNoSets' } });
  if (o.length < groups.length) {
    throw new Error(`Length must be at least ${groups.length}.`, { cause: { key: 'errTooShort', n: groups.length } });
  }
  const pool = [...new Set(groups.flat())];
  // One character from every selected group, the rest from the whole pool, then shuffle.
  const chars = groups.map(pick);
  while (chars.length < o.length) chars.push(pick(pool));
  return shuffle(chars).join('');
}

export interface PassphraseOptions {
  words: number;
  separator: string;
  capitalize: boolean;
  number: boolean;
}

export function generatePassphrase(list: readonly string[], o: PassphraseOptions): string {
  const words = Array.from({ length: o.words }, () => {
    const w = pick(list);
    return o.capitalize ? w[0].toUpperCase() + w.slice(1) : w;
  });
  if (o.number) {
    const i = randomInt(words.length);
    words[i] += randomInt(10);
  }
  return words.join(o.separator);
}

export const generatePin = (length: number): string => Array.from({ length }, () => randomInt(10)).join('');

/**
 * Entropy of a uniformly drawn string: length * log2(pool).
 * ponytail: ignores the small loss from forcing one char per group; exact count only matters for tiny lengths.
 */
export const entropyBits = (pool: number, length: number): number => (pool > 1 ? length * Math.log2(pool) : 0);
