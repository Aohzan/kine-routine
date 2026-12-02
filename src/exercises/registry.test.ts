import { describe, expect, it } from 'vitest';
import type { Exercise } from '../domain/types';
import template from './_template';
import { exerciseEntries, exercises, getExercise } from './registry';
import { validateExercise, validateExercises } from './validate';

// The build runs this file first: an invalid exercise fails the build.
describe('exercise registry', () => {
  it('finds every exercise file', () => {
    expect(exercises.length).toBeGreaterThanOrEqual(6);
  });

  it('holds only valid exercises', () => {
    expect(validateExercises(exerciseEntries)).toEqual([]);
  });

  it('keeps the template valid', () => {
    expect(validateExercise(template, './exercise-id.ts')).toEqual([]);
  });

  it('finds an exercise by id', () => {
    expect(getExercise('hamstring-stretch-strap')?.name.en).toBe('Hamstrings');
    expect(getExercise('unknown')).toBeUndefined();
  });
});

describe('exercise validation', () => {
  const valid = getExercise('glute-bridge-leg-lift') as Exercise;
  const view = valid.views[0] as Exercise['views'][number];

  it('accepts a valid exercise', () => {
    expect(validateExercise(valid, './glute-bridge-leg-lift.ts')).toEqual([]);
  });

  it('requires the id to match the file name', () => {
    expect(validateExercise(valid, './other.ts')).toEqual([
      'id "glute-bridge-leg-lift" must match the file name "other".',
    ]);
  });

  it('rejects a missing translation', () => {
    const broken = { ...valid, name: { fr: 'Pont', en: '' } };
    expect(validateExercise(broken)).toEqual([
      'name.en: Invalid length: Expected !0 but received 0',
    ]);
  });

  it('rejects a unilateral exercise without sides', () => {
    const { sides: _, ...defaults } = valid.defaults;
    expect(validateExercise({ ...valid, defaults })).toEqual([
      'defaults.sides is required for a unilateral exercise, and only for one.',
    ]);
  });

  it('rejects poses that cannot be interpolated', () => {
    const start = view.start as NonNullable<typeof view.start>;
    const { legNear: _, ...limbs } = start.limbs;
    const broken = { ...valid, views: [{ ...view, start: { ...start, limbs } }] };
    expect(validateExercise(broken)[0]).toMatch(/start and end must have the same limbs/);
  });

  it('rejects a muscle mark on an unknown limb', () => {
    const broken = {
      ...valid,
      views: [{ ...view, muscles: [{ limb: 'tail', from: 0, to: 1, kind: 'effort' as const }] }],
    };
    expect(validateExercise(broken)).toEqual(['views[0]: muscle mark on unknown limb "tail".']);
  });

  it('rejects a point outside the viewBox', () => {
    const broken = {
      ...valid,
      views: [{ ...view, end: { ...view.end, head: [300, 10] as const } }],
    };
    expect(validateExercise(broken)).toEqual([
      'views[0].end: a point is outside the 240 x 160 viewBox.',
    ]);
  });

  it('rejects a duplicate id across files', () => {
    const errors = validateExercises([
      { path: './glute-bridge-leg-lift.ts', exercise: valid },
      { path: './copy.ts', exercise: { ...valid, aliases: [] } },
    ]);
    expect(errors).toContain(
      './copy.ts: id "glute-bridge-leg-lift" is already used by ./glute-bridge-leg-lift.ts.',
    );
  });
});
