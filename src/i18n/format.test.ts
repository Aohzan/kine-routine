import { describe, expect, it } from 'vitest';
import type { ItemSettings } from '../domain/types';
import { en } from './en';
import { describeSettings } from './format';
import { fr } from './fr';

const base = { rest: 0, setup: 10, switchSide: 6 };

describe('describeSettings', () => {
  it('describes holds on alternating sides', () => {
    const item: ItemSettings = {
      ...base,
      effort: { kind: 'hold', seconds: 30 },
      sets: 3,
      sides: { kind: 'alternate', first: 'left', extra: { side: 'left', sets: 1 } },
    };
    expect(describeSettings(item, fr)).toBe(
      '3 séries × 30 s par côté · côtés en alternance · + 1 série à gauche',
    );
    expect(describeSettings(item, en)).toBe(
      '3 sets × 30 s per side · alternating sides · + 1 set on the left',
    );
  });

  it('describes repetitions', () => {
    const paced: ItemSettings = {
      ...base,
      effort: { kind: 'reps', reps: 10, tempo: { up: 2, top: 0, down: 2, bottom: 0 } },
      sets: 2,
      sides: { kind: 'single', side: 'right' },
    };
    expect(describeSettings(paced, en)).toBe(
      '2 sets × 10 reps · tempo 2-0-2-0 s · right side only',
    );

    const free: ItemSettings = { ...base, effort: { kind: 'reps', reps: 5, tempo: null }, sets: 1 };
    expect(describeSettings(free, fr)).toBe('1 série × 5 répétitions · à votre rythme');
  });
});

describe('formatClock', () => {
  it('formats minutes and seconds', async () => {
    const { formatClock, toMinutes } = await import('./format');
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(125.4)).toBe('2:05');
    expect(toMinutes(1030)).toBe(17);
    expect(toMinutes(10)).toBe(1);
  });
});
