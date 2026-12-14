import { $, renderList } from '../common/dom';
import { showStrength } from '../common/strength-meter';
import { pwnedCount } from '../core/strength';
import { feedback, formatDuration, type Key, lang, languageEvents, t } from '../i18n';

const CHAR_TYPES: [RegExp, string | Key][] = [
  [/\p{Lu}/u, 'A-Z'],
  [/\p{Ll}/u, 'a-z'],
  [/\d/, '0-9'],
  [/[^\p{L}\d]/u, 'symbols'],
];

const SCENARIOS = [
  ['online100', 'onlineThrottlingXPerHour'],
  ['online10', 'onlineNoThrottlingXPerSecond'],
  ['offlineSlow', 'offlineSlowHashingXPerSecond'],
  ['offlineFast', 'offlineFastHashingXPerSecond'],
] as const;

async function analyze() {
  const input = $<HTMLInputElement>('check-input');
  const pw = input.value;
  const warning = $('check-warning');
  const tips = $('check-tips');
  const times = $('check-times');
  $<HTMLButtonElement>('pwned-go').disabled = !pw;
  $('pwned-out').textContent = '';

  const types = CHAR_TYPES.filter(([re]) => re.test(pw))
    .map(([, name]) => (name === 'symbols' ? t('symbols') : name))
    .join(', ');
  const r = await showStrength($('check-strength'), pw, [`${t('chars', { n: [...pw].length })} (${types})`]);
  if (!pw) {
    warning.hidden = times.hidden = true;
    tips.replaceChildren();
    return;
  }
  if (!r) return;
  warning.textContent = r.feedback.warning ? feedback('warnings', r.feedback.warning) : '';
  warning.hidden = !r.feedback.warning;
  renderList(
    tips,
    r.feedback.suggestions.map((k) => feedback('suggestions', k)),
  );
  times.replaceChildren(
    ...SCENARIOS.flatMap(([label, key]) => [
      Object.assign(document.createElement('dt'), { textContent: t(label) }),
      Object.assign(document.createElement('dd'), { textContent: formatDuration(r.crackTimes[key].seconds) }),
    ]),
  );
  times.hidden = false;
}

function renderHibpNote() {
  const link = Object.assign(document.createElement('a'), {
    href: 'https://haveibeenpwned.com/API/v3#PwnedPasswords',
    rel: 'noopener',
    textContent: 'Have I Been Pwned',
  });
  const [before, after = ''] = t('hibpNote').split('{hibp}');
  $('hibp-note').replaceChildren(before, link, after);
}

export function initChecker() {
  const input = $<HTMLInputElement>('check-input');
  const showBtn = $('check-show');
  const setShowLabel = () => {
    showBtn.setAttribute('aria-label', t(input.type === 'password' ? 'show' : 'hide'));
  };

  showBtn.addEventListener('click', () => {
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    showBtn.setAttribute('aria-pressed', String(show));
    setShowLabel();
  });
  input.addEventListener('input', () => void analyze());

  const pwnedBtn = $<HTMLButtonElement>('pwned-go');
  const pwnedOut = $('pwned-out');
  pwnedBtn.addEventListener('click', async () => {
    pwnedBtn.disabled = true;
    pwnedOut.textContent = t('checking');
    pwnedOut.className = '';
    try {
      const n = await pwnedCount(input.value);
      pwnedOut.textContent = n ? t('pwnedFound', { n: n.toLocaleString(lang) }) : t('pwnedNone');
      pwnedOut.className = n ? 'warn' : 'ok';
      // A leaked password is never strong, whatever its pattern score says.
      if (n) {
        const box = $('check-strength');
        box.dataset.score = '0';
        (box.querySelector('.strength-label') as HTMLElement).textContent = t('score0');
        (box.querySelector('meter') as HTMLMeterElement).value = 0;
      }
    } catch {
      pwnedOut.textContent = t(navigator.onLine ? 'breachFailed' : 'offline');
      pwnedOut.className = 'warn';
    } finally {
      pwnedBtn.disabled = false;
    }
  });

  languageEvents.addEventListener('change', () => {
    setShowLabel();
    renderHibpNote();
    void analyze();
  });
  setShowLabel();
  renderHibpNote();
}
