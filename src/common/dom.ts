import { TOAST_MS } from '../constants';
import { type Key, t } from '../i18n';

export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

let toastTimer = 0;
/** `visible: false` still announces to screen readers, for actions that already show their own feedback. */
export function toast(msg: string, visible = true) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.toggle('show', visible);
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.classList.remove('show'), TOAST_MS);
}

export function renderList(list: HTMLElement, items: readonly string[]) {
  list.replaceChildren(
    ...items.map((v) => {
      const li = document.createElement('li');
      li.textContent = v;
      return li;
    }),
  );
}

/** Translates errors that carry an i18n key in `cause` (see core/generator). */
export function errorText(e: unknown): string {
  const cause = (e as Error).cause as { key?: Key; n?: number } | undefined;
  return cause?.key ? t(cause.key, { n: cause.n ?? '' }) : (e as Error).message;
}
