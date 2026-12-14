import { expect, test } from 'vitest';
import {
  charGroups,
  entropyBits,
  generatePassphrase,
  generatePassword,
  generatePin,
  randomInt,
  SETS,
} from './generator';

test('randomInt stays in range and covers every value', () => {
  const seen = new Set<number>();
  for (let i = 0; i < 2000; i++) {
    const n = randomInt(7);
    expect(n).toBeGreaterThanOrEqual(0);
    expect(n).toBeLessThan(7);
    seen.add(n);
  }
  expect(seen.size).toBe(7);
  expect(() => randomInt(0)).toThrow();
});

test('password has the requested length and one char from every selected set', () => {
  for (let i = 0; i < 200; i++) {
    const p = generatePassword({ length: 4, sets: ['upper', 'lower', 'digits', 'symbols'] });
    expect(p).toHaveLength(4);
    for (const set of Object.values(SETS)) expect([...p].some((c) => set.includes(c))).toBe(true);
  }
});

test('exclusions and ambiguous filter are honored', () => {
  const groups = charGroups({ length: 10, sets: ['upper', 'digits'], exclude: 'AB', noAmbiguous: true });
  const flat = groups.flat().join('');
  for (const c of 'ABIO01') expect(flat).not.toContain(c);
  const p = generatePassword({ length: 64, sets: ['digits'], exclude: '012345678' });
  expect(p).toBe('9'.repeat(64));
});

test('invalid options throw instead of returning a weak password', () => {
  expect(() => generatePassword({ length: 10, sets: [] })).toThrow();
  expect(() => generatePassword({ length: 2, sets: ['upper', 'lower', 'digits'] })).toThrow();
  expect(() => generatePassword({ length: 8, sets: ['digits'], exclude: SETS.digits })).toThrow();
});

test('passphrase, pin, entropy', () => {
  const phrase = generatePassphrase(['alpha', 'beta'], { words: 5, separator: '-', capitalize: true, number: true });
  expect(phrase.split('-')).toHaveLength(5);
  expect(phrase).toMatch(/^([A-Z][a-z]+\d?-){4}[A-Z][a-z]+\d?$/);
  expect(phrase).toMatch(/\d/);
  expect(generatePin(6)).toMatch(/^\d{6}$/);
  expect(entropyBits(2, 10)).toBe(10);
  expect(entropyBits(1, 10)).toBe(0);
});
