import { $ } from '../common/dom';
import { STORAGE } from '../constants';

const tabs = () => [...document.querySelectorAll<HTMLButtonElement>('[role="tab"]')];

/** Keeps the address bar on the current view (?mode=pin, ?tab=check) so it can be bookmarked or shared. */
export function syncUrl() {
  const mode = document.querySelector<HTMLInputElement>('[name="mode"]:checked')?.value ?? 'random';
  const query = $('check').hidden ? `?mode=${mode}` : '?tab=check';
  if (location.search !== query) history.replaceState(null, '', location.pathname + query);
}

function selectTab(tab: HTMLButtonElement, focus = true) {
  for (const t of tabs()) {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    $(t.getAttribute('aria-controls') as string).hidden = !on;
  }
  localStorage.setItem(STORAGE.tab, tab.id);
  syncUrl();
  if (focus) tab.focus();
}

/** Tabs with click and arrow keys (WAI-ARIA tabs pattern). Run after the generator has applied ?mode=. */
export function initNavigation() {
  const all = tabs();
  for (const t of all) {
    t.addEventListener('click', () => selectTab(t));
    t.addEventListener('keydown', (e) => {
      // Arrow direction follows reading direction, so it flips in right-to-left languages.
      const rtl = document.dir === 'rtl';
      const step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
      if (step) selectTab(all[(all.indexOf(t) + step + all.length) % all.length]);
    });
  }
  // Shield button on the generator: hand the current secret to the checker and run the breach check.
  $('gen-breach').addEventListener('click', () => {
    const out = $('out');
    if (out.classList.contains('error') || !out.textContent) return;
    const input = $<HTMLInputElement>('check-input');
    input.value = out.textContent;
    input.dispatchEvent(new Event('input'));
    selectTab($<HTMLButtonElement>('tab-check'));
    $<HTMLButtonElement>('pwned-go').click();
  });
  // ?tab=check and ?mode= come from links and the installed app's shortcuts; they beat the saved tab.
  const params = new URLSearchParams(location.search);
  const wanted = params.get('tab') === 'check' ? 'tab-check' : params.has('mode') ? 'tab-gen' : null;
  const tab = all.find((t) => t.id === (wanted ?? localStorage.getItem(STORAGE.tab))) ?? all[0];
  selectTab(tab, false);
}
