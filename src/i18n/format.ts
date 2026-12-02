import type { ItemSettings } from '../domain/types';
import type { Messages } from './index';

/** One line summary of the settings of an exercise, e.g. "3 sets × 30 s per side · alternating sides". */
export function describeSettings(item: ItemSettings, m: Messages): string {
  const s = m.settings;
  const effort =
    item.effort.kind === 'hold' ? s.hold(item.effort.seconds) : s.reps(item.effort.reps);
  const parts = [
    `${s.sets(item.sets)} × ${effort}${item.sides && item.sides.kind !== 'single' ? ` ${s.perSide}` : ''}`,
  ];

  if (item.effort.kind === 'reps') {
    const { tempo } = item.effort;
    parts.push(tempo ? s.tempo(tempo.up, tempo.top, tempo.down, tempo.bottom) : s.selfPaced);
  }
  if (item.sides) {
    if (item.sides.kind === 'single') parts.push(s.single[item.sides.side]);
    else {
      parts.push(item.sides.kind === 'alternate' ? s.alternate : s.sequential);
      if (item.sides.extra) parts.push(s.extra(item.sides.extra.sets, item.sides.extra.side));
    }
  }
  return parts.join(' · ');
}

/** "m:ss" clock, e.g. 125 s gives "2:05". */
export function formatClock(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

/** Minutes, rounded, at least 1. */
export const toMinutes = (seconds: number) => Math.max(1, Math.round(seconds / 60));

/** Date of an ISO date-time in the user's language, e.g. "2 déc. 2026". */
export const formatDate = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(iso));
