import { $ } from '../common/dom';
import { randomInt, SETS } from '../core/generator';

const POOL = Object.values(SETS).join('');
const CHUNKS = 14;

/** Decorative band of fresh random strings. aria-hidden in the markup; the content is duplicated so the CSS loop is seamless. */
export function initTicker() {
  const chunk = () => Array.from({ length: 10 + randomInt(9) }, () => POOL[randomInt(POOL.length)]).join('');
  const items = Array.from({ length: CHUNKS }, chunk);
  const render = (list: string[]) =>
    list.map((text) => Object.assign(document.createElement('span'), { textContent: text }));
  $('ticker').replaceChildren(...render(items), ...render(items));
}
