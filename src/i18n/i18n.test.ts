import { expect, test } from 'vitest';
import { formatDuration, LANGUAGES, pickLanguage, t } from './index';

const locales = import.meta.glob<Record<string, string>>('./locales/*.json', { eager: true, import: 'default' });
const en = locales['./locales/en.json'];
const placeholders = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();

test('a locale file exists for every listed language, and nothing else', () => {
  const files = Object.keys(locales).map((p) => p.slice('./locales/'.length, -'.json'.length));
  expect(files.sort()).toEqual(Object.keys(LANGUAGES).sort());
  expect(files.length).toBeGreaterThanOrEqual(20);
});

test('every locale has the same keys and placeholders as English, with no empty strings', () => {
  for (const [path, dict] of Object.entries(locales)) {
    expect(Object.keys(dict).sort(), path).toEqual(Object.keys(en).sort());
    for (const k of Object.keys(en)) {
      expect(dict[k].trim(), `${path} ${k}`).not.toBe('');
      expect(placeholders(dict[k]), `${path} ${k}`).toBe(placeholders(en[k]));
    }
  }
});

test('pickLanguage: saved, then browser prefix, then English', () => {
  expect(pickLanguage('ar', ['de'])).toBe('ar');
  expect(pickLanguage(null, ['pt-BR', 'en'])).toBe('pt');
  expect(pickLanguage('xx', ['tlh'])).toBe('en');
});

test('formatDuration uses Intl units and the edge strings', () => {
  expect(formatDuration(3 * 31_536_000, 'en')).toBe('3 years');
  expect(formatDuration(3 * 31_536_000, 'de')).toBe('3 Jahre');
  expect(formatDuration(90, 'en')).toBe('2 minutes');
  expect(formatDuration(0.2, 'en')).toBe(t('lessThanSecond'));
  expect(formatDuration(1e12, 'en')).toBe(t('centuries'));
  expect(t('bits', { n: 128 })).toBe('128 bits');
});
