import { describe, expect, it } from 'vitest';
import type { Program } from '../../domain/types';
import { getExercise } from '../../exercises/registry';
import { PROTOTYPE } from '../../test/programs';
import {
  addItem,
  cleanProgram,
  draftIssues,
  itemFrom,
  moveItem,
  removeItem,
  switchEffort,
  withSideMode,
} from './draft';

const bridge = getExercise('glute-bridge-leg-lift');
const walk = getExercise('lateral-band-walk');
if (!bridge || !walk) throw new Error('Missing exercise');

const ids = (program: Program) => program.items.map((item) => item.exercise);

describe('builder draft', () => {
  it('adds an item with a copy of the defaults', () => {
    const item = itemFrom(bridge);
    expect(item).toEqual({ exercise: bridge.id, ...bridge.defaults });
    expect(item.effort).not.toBe(bridge.defaults.effort);
    expect(ids(addItem({ title: 'T', items: [] }, walk))).toEqual([walk.id]);
  });

  it('moves and removes items, keeping their stage overrides', () => {
    const program: Program = {
      ...PROTOTYPE,
      stages: [{ start: { kind: 'day', day: 7 } }],
      items: PROTOTYPE.items.map((item, i) =>
        i === 0 ? { ...item, stages: [{ sets: 4 }] } : item,
      ),
    };
    const first = program.items[0];
    const moved = moveItem(program, 0, 2);
    expect(moved.items[2]).toBe(first);
    expect(moved.stages).toBe(program.stages);
    expect(moveItem(program, 0, -5)).toBe(program);
    expect(moveItem(program, 0, 99).items.at(-1)).toBe(first);
    expect(removeItem(moved, 2).items).not.toContain(first);
  });

  it('switches the effort kind from the exercise defaults', () => {
    expect(switchEffort({ kind: 'hold', seconds: 10 }, walk)).toEqual(walk.defaults.effort);
    expect(switchEffort({ kind: 'reps', reps: 5, tempo: null }, bridge)).toEqual(
      bridge.defaults.effort,
    );
    expect(switchEffort({ kind: 'hold', seconds: 10 }, bridge)).toEqual({
      kind: 'reps',
      reps: 10,
      tempo: null,
    });
  });

  it('changes the side mode', () => {
    const extra = { side: 'left', sets: 2 } as const;
    expect(withSideMode({ kind: 'alternate', first: 'right', extra }, 'sequential')).toEqual({
      kind: 'sequential',
      first: 'right',
      extra,
    });
    expect(withSideMode({ kind: 'alternate', first: 'right' }, 'left')).toEqual({
      kind: 'single',
      side: 'left',
    });
    expect(withSideMode({ kind: 'single', side: 'right' }, 'alternate')).toEqual({
      kind: 'alternate',
      first: 'right',
    });
  });

  it('trims texts and drops empty ones', () => {
    const program = cleanProgram({
      title: ' Knee ',
      notes: '  ',
      items: [
        { ...itemFrom(walk), note: ' slowly ' },
        { ...itemFrom(bridge), note: '' },
      ],
    });
    expect(program.title).toBe('Knee');
    expect('notes' in program).toBe(false);
    expect(program.items[0]?.note).toBe('slowly');
    expect('note' in (program.items[1] ?? {})).toBe(false);
  });

  it('reports what prevents sharing', () => {
    expect(draftIssues(PROTOTYPE)).toEqual([]);
    expect(draftIssues({ title: ' ', items: [] })).toEqual(['title', 'items']);
  });
});
