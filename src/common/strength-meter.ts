import type { ZxcvbnResult } from '@zxcvbn-ts/core';
import { estimate } from '../core/strength';
import { formatDuration, type Key, t } from '../i18n';

const tokens = new WeakMap<HTMLElement, number>();

/** Fills a .strength box (bars, label, details). Returns the zxcvbn result, or undefined if a newer call superseded it. */
export async function showStrength(
  box: HTMLElement,
  password: string,
  details: string[] = [],
): Promise<ZxcvbnResult | undefined> {
  const token = (tokens.get(box) ?? 0) + 1;
  tokens.set(box, token);
  const meter = box.querySelector('meter') as HTMLMeterElement;
  const label = box.querySelector('.strength-label') as HTMLElement;
  const detail = box.querySelector('.strength-detail') as HTMLElement;
  if (!password) {
    meter.value = 0;
    delete box.dataset.score;
    label.textContent = detail.textContent = '';
    return undefined;
  }
  const r = await estimate(password);
  // Typing fast fires many checks; only the latest one may paint.
  if (token !== tokens.get(box)) return undefined;
  meter.value = r.score;
  box.dataset.score = String(r.score);
  const time = formatDuration(r.crackTimes.offlineSlowHashingXPerSecond.seconds);
  label.textContent = t(`score${r.score}` as Key);
  detail.textContent = [...details, t('crackedIn', { time })].join(' · ');
  return r;
}
