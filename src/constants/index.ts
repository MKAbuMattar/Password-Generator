/** localStorage keys. public/theme.js repeats `theme` because it runs before the bundle. */
export const STORAGE = {
  options: 'pracryptmate:options',
  tab: 'pracryptmate:tab',
  theme: 'pracryptmate:theme',
  hide: 'pracryptmate:hide',
  autoClear: 'pracryptmate:autoClear',
  lang: 'pracryptmate:lang',
} as const;

/** Size of the EFF large wordlist in src/data. */
export const EFF_WORDS = 7776;

export const HISTORY_SIZE = 10;
export const BULK = { min: 2, max: 100, fallback: 10 } as const;
export const CLIPBOARD_CLEAR_MS = 30_000;
export const TOAST_MS = 2500;
