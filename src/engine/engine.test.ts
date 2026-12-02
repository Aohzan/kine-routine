import { describe, expect, it } from 'vitest';
import { FULL, PROTOTYPE } from '../test/programs';
import { activeStage, addDays, effectiveItem } from './progression';
import { sideSequence } from './sides';
import { buildSteps, totalSeconds } from './steps';

const known = () => true;
const letters = (sides: ReturnType<typeof sideSequence>) =>
  sides.map((side) => (side === null ? '-' : side === 'left' ? 'L' : 'R')).join('');

describe('sideSequence', () => {
  it('alternates, with extra sets at the end', () => {
    expect(letters(sideSequence(3, { kind: 'alternate', first: 'left' }))).toBe('LRLRLR');
    expect(
      letters(
        sideSequence(3, { kind: 'alternate', first: 'left', extra: { side: 'left', sets: 1 } }),
      ),
    ).toBe('LRLRLRL');
    expect(
      letters(
        sideSequence(2, { kind: 'alternate', first: 'right', extra: { side: 'left', sets: 1 } }),
      ),
    ).toBe('RLRLL');
  });

  it('does one side then the other', () => {
    expect(
      letters(
        sideSequence(2, { kind: 'sequential', first: 'right', extra: { side: 'left', sets: 1 } }),
      ),
    ).toBe('RRLLL');
  });

  it('does a single side, or no side', () => {
    expect(letters(sideSequence(2, { kind: 'single', side: 'right' }))).toBe('RR');
    expect(letters(sideSequence(3))).toBe('---');
  });
});

describe('buildSteps', () => {
  it('reproduces the session of the prototype', () => {
    const steps = buildSteps(PROTOTYPE, 0, known);
    // 4 stretches x (setup + 7 holds + 6 side changes)
    expect(steps).toHaveLength(56);
    expect(
      steps.slice(0, 4).map((s) => `${s.kind}:${s.side}:${s.set}/${s.setsOnSide}:${s.seconds}`),
    ).toEqual(['setup:left:1/4:10', 'hold:left:1/4:30', 'switch:right:1/3:6', 'hold:right:1/3:30']);
    // Same duration as the prototype: dur(30) = 1030 s, dur(40) = 1310 s.
    expect(totalSeconds(steps)).toBe(1030);
    expect(totalSeconds(buildSteps(PROTOTYPE, 1, known))).toBe(1310);
  });

  it('uses rest between sets on the same side and estimates self-paced sets', () => {
    const steps = buildSteps(FULL, 0, known);
    const kinds = steps.filter((s) => s.item === 0).map((s) => `${s.kind}${s.side?.[0] ?? ''}`);
    expect(kinds).toEqual([
      'setupr',
      'repsr',
      'restr',
      'repsr',
      'switchl',
      'repsl',
      'restl',
      'repsl',
      'restl',
      'repsl',
      'restl',
      'repsl',
    ]);
    expect(steps.find((s) => s.kind === 'reps')?.seconds).toBe(50);
    expect(steps.find((s) => s.kind === 'manual')).toMatchObject({
      reps: 5,
      seconds: 15,
      side: null,
    });
    // No setup step when it lasts 0 s.
    expect(steps.filter((s) => s.item === 2).map((s) => s.kind)).toEqual(['hold', 'rest', 'hold']);
  });

  it('skips unknown exercises', () => {
    const steps = buildSteps(FULL, 0, (id) => id !== 'lateral-band-walk');
    expect(steps.some((s) => s.item === 1)).toBe(false);
  });
});

describe('progression', () => {
  it('applies the overrides of a stage', () => {
    const item = FULL.items[0];
    if (!item) throw new Error('fixture');
    expect(effectiveItem(item, 0)).toBe(item);
    expect(effectiveItem(item, 1)).toBe(item);
    expect(effectiveItem(item, 2)).toMatchObject({ sets: 3, effort: { reps: 12 } });
  });

  it('finds the active stage', () => {
    expect(activeStage(PROTOTYPE, '2026-12-14')).toBe(0);
    expect(activeStage(PROTOTYPE, '2026-12-15')).toBe(1);
    // Relative stage 1 needs the first session day.
    expect(activeStage(FULL, '2026-12-20')).toBe(0);
    expect(activeStage(FULL, '2026-12-20', '2026-12-06')).toBe(1);
    expect(activeStage(FULL, '2027-01-10', '2026-12-06')).toBe(2);
  });

  it('adds days across months', () => {
    expect(addDays('2026-12-25', 14)).toBe('2027-01-08');
  });
});
