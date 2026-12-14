import en from './locales/en.json';

export type Key = keyof typeof en;
type Dict = Record<Key, string>;
type ZxTranslations = { warnings: Record<string, string>; suggestions: Record<string, string> };

export const LANGUAGES = {
  en: 'English',
  ar: 'العربية',
  cs: 'Čeština',
  de: 'Deutsch',
  es: 'Español',
  fa: 'فارسی',
  fi: 'Suomi',
  fr: 'Français',
  hi: 'हिन्दी',
  id: 'Bahasa Indonesia',
  it: 'Italiano',
  ja: '日本語',
  ko: '한국어',
  nl: 'Nederlands',
  pl: 'Polski',
  pt: 'Português',
  ru: 'Русский',
  sv: 'Svenska',
  tr: 'Türkçe',
  uk: 'Українська',
  vi: 'Tiếng Việt',
  zh: '中文',
} as const;
export type Lang = keyof typeof LANGUAGES;

const RTL: ReadonlySet<Lang> = new Set(['ar', 'fa']);

const dictionaries = import.meta.glob<Dict>('./locales/*.json', { import: 'default' });

// zxcvbn-ts translates its own warnings and suggestions for these; the rest fall back to English.
// Deep imports pull only the ~2 KB translation file, never the dictionaries.
const zxcvbnTranslations: Partial<Record<Lang, () => Promise<{ default: ZxTranslations }>>> = {
  en: () => import('@zxcvbn-ts/language-en/dist/translations.mjs'),
  ar: () => import('@zxcvbn-ts/language-ar/dist/translations.mjs'),
  cs: () => import('@zxcvbn-ts/language-cs/dist/translations.mjs'),
  de: () => import('@zxcvbn-ts/language-de/dist/translations.mjs'),
  es: () => import('@zxcvbn-ts/language-es-es/dist/translations.mjs'),
  fa: () => import('@zxcvbn-ts/language-fa/dist/translations.mjs'),
  fi: () => import('@zxcvbn-ts/language-fi/dist/translations.mjs'),
  fr: () => import('@zxcvbn-ts/language-fr/dist/translations.mjs'),
  id: () => import('@zxcvbn-ts/language-id/dist/translations.mjs'),
  it: () => import('@zxcvbn-ts/language-it/dist/translations.mjs'),
  ja: () => import('@zxcvbn-ts/language-ja/dist/translations.mjs'),
  ko: () => import('@zxcvbn-ts/language-ko/dist/translations.mjs'),
  nl: () => import('@zxcvbn-ts/language-nl-be/dist/translations.mjs'),
  pl: () => import('@zxcvbn-ts/language-pl/dist/translations.mjs'),
  pt: () => import('@zxcvbn-ts/language-pt-br/dist/translations.mjs'),
  ru: () => import('@zxcvbn-ts/language-ru/dist/translations.mjs'),
  tr: () => import('@zxcvbn-ts/language-tr/dist/translations.mjs'),
  zh: () => import('@zxcvbn-ts/language-zh/dist/translations.mjs'),
};

let dict: Dict = en;
let zx: ZxTranslations | undefined;
export let lang: Lang = 'en';

/** Fires `change` after a new language is loaded and applied. */
export const languageEvents = new EventTarget();

export function t(key: Key, vars?: Record<string, string | number>): string {
  const s = dict[key] ?? en[key];
  return vars ? s.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? `{${k}}`)) : s;
}

/** zxcvbn feedback arrives as a message key; translate it, falling back to English. */
export const feedback = (kind: keyof ZxTranslations, key: string): string => zx?.[kind][key] ?? key;

/** Saved choice first, then the browser's preferred languages by prefix ("pt-BR" -> "pt"), then English. */
export function pickLanguage(saved: string | null, preferred: readonly string[]): Lang {
  for (const tag of [saved, ...preferred]) {
    const base = tag?.toLowerCase().split('-')[0];
    if (base && base in LANGUAGES) return base as Lang;
  }
  return 'en';
}

const YEAR = 31_536_000;
const UNITS = [
  ['year', YEAR],
  ['month', 2_592_000],
  ['day', 86_400],
  ['hour', 3600],
  ['minute', 60],
  ['second', 1],
] as const;

/** "3 years", "3 Jahre", "3 سنوات": Intl handles units and plurals for every language. */
export function formatDuration(seconds: number, locale: string = lang): string {
  if (seconds < 1) return t('lessThanSecond');
  if (seconds >= 100 * YEAR) return t('centuries');
  const [unit, size] = UNITS.find(([, s]) => seconds >= s) ?? UNITS[UNITS.length - 1];
  return new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay: 'long' }).format(Math.round(seconds / size));
}

/** Fills every [data-i18n] (text), [data-i18n-title] and [data-i18n-aria] element. */
export function applyToDom(root: ParentNode = document) {
  for (const el of root.querySelectorAll<HTMLElement>('[data-i18n]')) el.textContent = t(el.dataset.i18n as Key);
  for (const el of root.querySelectorAll<HTMLElement>('[data-i18n-title]')) el.title = t(el.dataset.i18nTitle as Key);
  for (const el of root.querySelectorAll<HTMLElement>('[data-i18n-aria]')) {
    el.setAttribute('aria-label', t(el.dataset.i18nAria as Key));
  }
}

export async function setLanguage(next: Lang) {
  const [d, z] = await Promise.all([
    dictionaries[`./locales/${next}.json`](),
    (zxcvbnTranslations[next] ?? zxcvbnTranslations.en)?.(),
  ]);
  dict = d;
  zx = z?.default;
  lang = next;
  document.documentElement.lang = next;
  document.documentElement.dir = RTL.has(next) ? 'rtl' : 'ltr';
  applyToDom();
  languageEvents.dispatchEvent(new Event('change'));
}
