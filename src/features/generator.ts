import { $, errorText, renderList, toast } from '../common/dom';
import { showStrength } from '../common/strength-meter';
import { BULK, CLIPBOARD_CLEAR_MS, EFF_WORDS, HISTORY_SIZE, STORAGE } from '../constants';
import {
  charGroups,
  entropyBits,
  generatePassphrase,
  generatePassword,
  generatePin,
  type SetName,
} from '../core/generator';
import { languageEvents, t } from '../i18n';
import { syncUrl } from './navigation';

type Field = HTMLInputElement;
type Generated = { value: string; bits: number };

const form = () => $<HTMLFormElement>('opts');
const out = () => $<HTMLOutputElement>('out');

// ---------- options: persisted in localStorage (settings only, never passwords) ----------

const fields = () => [...form().elements].filter((el): el is Field => el instanceof HTMLInputElement && !!el.name);
const fieldKey = (el: Field) => (el.type === 'radio' ? `${el.name}:${el.value}` : el.name);
const isToggle = (el: Field) => el.type === 'checkbox' || el.type === 'radio';

function saveOptions() {
  const data = Object.fromEntries(fields().map((el) => [fieldKey(el), isToggle(el) ? el.checked : el.value]));
  localStorage.setItem(STORAGE.options, JSON.stringify(data));
}

function restoreOptions() {
  let saved: Record<string, string | boolean>;
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE.options) ?? '{}');
  } catch {
    return;
  }
  for (const el of fields()) {
    const v = saved[fieldKey(el)];
    if (v === undefined) continue;
    if (isToggle(el)) el.checked = v === true;
    else el.value = String(v);
  }
}

function readOptions() {
  const f = new FormData(form());
  const n = (k: string) => Number(f.get(k));
  const s = (k: string) => String(f.get(k) ?? '');
  const sets = (['upper', 'lower', 'digits', 'symbols'] as SetName[]).filter((k) => f.has(k));
  return {
    mode: s('mode') as 'random' | 'passphrase' | 'pin',
    pinLength: n('pinSize'),
    password: {
      length: n('size'),
      sets,
      custom: s('custom'),
      exclude: s('exclude'),
      noAmbiguous: f.has('noAmbiguous'),
    },
    phrase: { words: n('words'), separator: s('separator'), capitalize: f.has('capitalize'), number: f.has('number') },
  };
}

/** Each slider has a number box beside it for exact values; they mirror each other. */
const numberBoxes = () => [...form().querySelectorAll<Field>('.num')];
const rangeFor = (num: Field) => form().elements.namedItem(num.dataset.range as string) as Field;

function syncOutputs() {
  for (const num of numberBoxes()) num.value = rangeFor(num).value;
}

// ---------- generation ----------

let wordlist: string[] | undefined;
async function loadWords() {
  wordlist ??= (await import('../data/eff-wordlist.json')).default;
  return wordlist;
}

async function makeOne(): Promise<Generated> {
  const o = readOptions();
  if (o.mode === 'pin') return { value: generatePin(o.pinLength), bits: entropyBits(10, o.pinLength) };
  if (o.mode === 'passphrase') {
    const value = generatePassphrase(await loadWords(), o.phrase);
    const bits = entropyBits(EFF_WORDS, o.phrase.words) + (o.phrase.number ? Math.log2(o.phrase.words * 10) : 0);
    return { value, bits };
  }
  const pool = new Set(charGroups(o.password).flat()).size;
  return { value: generatePassword(o.password), bits: entropyBits(pool, o.password.length) };
}

let current = '';
let currentBits = 0;
let lastError: unknown;

/** Digits and symbols get their own color so look-alikes are easier to read. */
function paint(value: string) {
  out().toggleAttribute('data-long', value.length > 32); // long secrets step down a size
  out().replaceChildren(
    ...[...value].map((c, i) => {
      const span = document.createElement('span');
      span.textContent = c;
      span.style.setProperty('--i', String(i));
      if (/\d/.test(c)) span.className = 'd';
      else if (!/\p{L}/u.test(c)) span.className = 's';
      return span;
    }),
  );
}

const showGenStrength = () => showStrength($('gen-strength'), current, [t('bits', { n: Math.round(currentBits) })]);

async function generate() {
  try {
    const g = await makeOne();
    current = g.value;
    currentBits = g.bits;
    lastError = undefined;
    paint(g.value);
    out().classList.remove('error');
  } catch (e) {
    current = '';
    lastError = e;
    out().textContent = errorText(e);
    out().classList.add('error');
  }
  void showGenStrength();
}

// ---------- clipboard and history ----------

const copied: string[] = [];
let clearTimer = 0;

async function copy(text: string, remember = true, quiet = false): Promise<boolean> {
  if (!text) return false;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    toast(t('copyBlocked'));
    return false;
  }
  clearTimeout(clearTimer);
  if ($<HTMLInputElement>('auto-clear').checked) {
    toast(t('copiedClears'));
    // ponytail: browsers only allow clipboard writes while the tab has focus; if it does not, the clear is skipped.
    clearTimer = window.setTimeout(() => navigator.clipboard.writeText('').catch(() => {}), CLIPBOARD_CLEAR_MS);
  } else {
    toast(t('copied'), !quiet);
  }
  if (remember) {
    copied.unshift(text);
    copied.length = Math.min(copied.length, HISTORY_SIZE);
    renderList($('history-list'), copied);
  }
  return true;
}

/** The Copy button turns into its own confirmation for a moment. */
let doneTimer = 0;
async function copyCurrent() {
  if (!(await copy(current, true, true))) return;
  const btn = $('copy');
  const label = btn.querySelector('span') as HTMLElement;
  btn.classList.add('done');
  label.textContent = t('copied');
  clearTimeout(doneTimer);
  doneTimer = window.setTimeout(() => {
    btn.classList.remove('done');
    label.textContent = t('copy');
  }, 1600);
}

function regenerate() {
  const btn = $('regen');
  btn.classList.remove('spin');
  void btn.offsetWidth; // restart the spin on rapid clicks
  btn.classList.add('spin');
  void generate();
}

const copyFromList = (remember: boolean) => (e: Event) => {
  const li = (e.target as HTMLElement).closest('li');
  if (li?.textContent) void copy(li.textContent, remember);
};

// ---------- small toggles and labels ----------

function setHidden(on: boolean) {
  const btn = $('hide');
  out().classList.toggle('masked', on);
  btn.setAttribute('aria-label', t(on ? 'show' : 'hide'));
  btn.setAttribute('aria-pressed', String(on));
  localStorage.setItem(STORAGE.hide, on ? '1' : '0');
}

function renderKeysHint() {
  const kbd = (k: string) => Object.assign(document.createElement('kbd'), { textContent: k });
  $('keys-hint').replaceChildren(`${t('keys')} `, kbd('N'), ` ${t('new')}, `, kbd('C'), ` ${t('copy')}`);
}

// ---------- wiring ----------

export function initGenerator() {
  restoreOptions();
  const urlMode = new URLSearchParams(location.search).get('mode');
  const radio = form().querySelector<Field>(`[name="mode"][value="${CSS.escape(urlMode ?? '')}"]`);
  if (radio) radio.checked = true;
  syncOutputs();

  form().addEventListener('input', (e) => {
    const num = e.target as Field;
    if (num.classList.contains('num')) {
      if (num.value === '') return; // mid-edit; wait for a number
      rangeFor(num).value = num.value; // the range clamps to its min and max
    }
    syncOutputs();
    saveOptions();
    syncUrl();
    void generate();
  });
  form().addEventListener('submit', (e) => e.preventDefault());
  $('regen').addEventListener('click', regenerate);
  $('copy').addEventListener('click', () => void copyCurrent());
  // A cleared or out-of-range number box snaps back to the slider's value when it loses focus.
  for (const num of numberBoxes()) num.addEventListener('change', syncOutputs);

  setHidden(localStorage.getItem(STORAGE.hide) === '1');
  $('hide').addEventListener('click', () => setHidden(!out().classList.contains('masked')));

  const autoClear = $<HTMLInputElement>('auto-clear');
  autoClear.checked = localStorage.getItem(STORAGE.autoClear) === '1';
  autoClear.addEventListener('change', () => localStorage.setItem(STORAGE.autoClear, autoClear.checked ? '1' : '0'));

  // N = new, C = copy, unless the user is typing in a field.
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || $('gen').hidden) return;
    if ((e.target as HTMLElement).closest('input, textarea, select')) return;
    const k = e.key.toLowerCase();
    if (k === 'n') regenerate();
    else if (k === 'c') void copyCurrent();
  });

  $('history-list').addEventListener('click', copyFromList(false));
  $('history-clear').addEventListener('click', () => {
    copied.length = 0;
    renderList($('history-list'), copied);
  });

  let bulk: string[] = [];
  $('bulk-go').addEventListener('click', async () => {
    const count = Math.max(BULK.min, Math.min(BULK.max, Number($<Field>('bulk-count').value) || BULK.fallback));
    try {
      bulk = await Promise.all(Array.from({ length: count }, () => makeOne().then((g) => g.value)));
    } catch (e) {
      toast(errorText(e));
      return;
    }
    renderList($('bulk-list'), bulk);
    $<HTMLButtonElement>('bulk-copy').disabled = false;
    $<HTMLButtonElement>('bulk-download').disabled = false;
  });
  $('bulk-copy').addEventListener('click', () => void copy(bulk.join('\n'), false));
  $('bulk-download').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([`${bulk.join('\n')}\n`], { type: 'text/plain' }));
    a.download = 'passwords.txt';
    a.click();
    URL.revokeObjectURL(a.href);
  });
  $('bulk-list').addEventListener('click', copyFromList(true));

  // A language switch re-labels the result without generating a new password.
  languageEvents.addEventListener('change', () => {
    setHidden(out().classList.contains('masked'));
    renderKeysHint();
    if (lastError) out().textContent = errorText(lastError);
    void showGenStrength();
  });
  renderKeysHint();
  void generate();
}
