import { $ } from '../common/dom';
import { STORAGE } from '../constants';
import { type Key, LANGUAGES, type Lang, languageEvents, pickLanguage, setLanguage, t } from '../i18n';

const THEMES = ['system', 'light', 'dark'] as const;
type Theme = (typeof THEMES)[number];
const THEME_LABEL: Record<Theme, Key> = { system: 'themeSystem', light: 'themeLight', dark: 'themeDark' };

const currentTheme = () => (localStorage.getItem(STORAGE.theme) as Theme | null) ?? 'system';

/** System -> Light -> Dark. public/theme.js applies the saved choice before first paint. */
function initTheme() {
  const btn = $('theme');
  const label = () => {
    const name = `${t('theme')}: ${t(THEME_LABEL[currentTheme()])}`;
    btn.dataset.choice = currentTheme();
    btn.setAttribute('aria-label', name);
    btn.title = name;
  };
  btn.addEventListener('click', () => {
    const next = THEMES[(THEMES.indexOf(currentTheme()) + 1) % THEMES.length];
    if (next === 'system') {
      localStorage.removeItem(STORAGE.theme);
      delete document.documentElement.dataset.theme;
    } else {
      localStorage.setItem(STORAGE.theme, next);
      document.documentElement.dataset.theme = next;
    }
    label();
  });
  languageEvents.addEventListener('change', label);
  label();
}

/** Fills the language picker and loads the saved or browser language. */
async function initLanguage() {
  const select = $<HTMLSelectElement>('lang');
  select.append(...Object.entries(LANGUAGES).map(([code, name]) => new Option(name, code)));
  select.value = pickLanguage(localStorage.getItem(STORAGE.lang), navigator.languages);
  select.addEventListener('change', () => {
    localStorage.setItem(STORAGE.lang, select.value);
    void setLanguage(select.value as Lang);
  });
  await setLanguage(select.value as Lang);
}

/** Install button for Chromium's beforeinstallprompt; other browsers use their own menu. */
function initInstall() {
  type InstallEvent = Event & { prompt(): Promise<void> };
  let pending: InstallEvent | undefined;
  const btn = $<HTMLButtonElement>('install');
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    pending = e as InstallEvent;
    btn.hidden = false;
  });
  btn.addEventListener('click', async () => {
    btn.hidden = true;
    await pending?.prompt();
    pending = undefined;
  });
  window.addEventListener('appinstalled', () => {
    btn.hidden = true;
  });
}

export async function initPreferences() {
  initInstall();
  initTheme();
  await initLanguage();
}
