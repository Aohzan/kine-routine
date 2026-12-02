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
