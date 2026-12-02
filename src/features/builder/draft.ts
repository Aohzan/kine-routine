import * as v from 'valibot';
import { ProgramSchema } from '../../domain/schemas';
import type { Effort, Exercise, Program, ProgramItem, SidePlan } from '../../domain/types';

/** New item with the suggested settings of the exercise, copied explicitly. */
export const itemFrom = (exercise: Exercise): ProgramItem => ({
  exercise: exercise.id,
  ...structuredClone(exercise.defaults),
});

export const addItem = (program: Program, exercise: Exercise): Program => ({
  ...program,
  items: [...program.items, itemFrom(exercise)],
});

export const removeItem = (program: Program, index: number): Program => ({
  ...program,
  items: program.items.filter((_, i) => i !== index),
});

/** List with the element at `from` moved to `to` (clamped); the same list when nothing moves. */
export function moveIndex<T>(list: readonly T[], from: number, to: number): readonly T[] {
  const target = Math.max(0, Math.min(list.length - 1, to));
  if (target === from || from < 0 || from >= list.length) return list;
  const moved = [...list];
  moved.splice(target, 0, ...moved.splice(from, 1));
  return moved;
}

export function moveItem(program: Program, from: number, to: number): Program {
  const items = moveIndex(program.items, from, to);
  return items === program.items ? program : { ...program, items };
}

export const updateItem = (program: Program, index: number, item: ProgramItem): Program => ({
  ...program,
  items: program.items.map((current, i) => (i === index ? item : current)),
});

/** Effort of the other kind, from the exercise defaults when they have that kind. */
export function switchEffort(effort: Effort, exercise: Exercise | undefined): Effort {
  const fallback = exercise?.defaults.effort;
  if (effort.kind === 'hold') {
    return fallback?.kind === 'reps' ? fallback : { kind: 'reps', reps: 10, tempo: null };
  }
  return fallback?.kind === 'hold' ? fallback : { kind: 'hold', seconds: 30 };
}

export type SideMode = 'alternate' | 'sequential' | 'left' | 'right';

export const sideMode = (sides: SidePlan): SideMode =>
  sides.kind === 'single' ? sides.side : sides.kind;

/** Plan for a side mode, keeping the first side and extra sets where they still apply. */
export function withSideMode(sides: SidePlan, mode: SideMode): SidePlan {
  if (mode === 'left' || mode === 'right') return { kind: 'single', side: mode };
  if (sides.kind === 'single') return { kind: mode, first: sides.side };
  return { ...sides, kind: mode };
}

/** Program with the title trimmed and empty texts dropped, as it goes into a link. */
export function cleanProgram(program: Program): Program {
  const { notes, ...rest } = program;
  return {
    ...rest,
    title: program.title.trim(),
    ...(notes?.trim() && { notes: notes.trim() }),
    items: program.items.map(({ note, ...item }) => ({
      ...item,
      ...(note?.trim() && { note: note.trim() }),
    })),
  };
}

/** Errors that prevent sharing the program, as schema paths ("title", "items"...). */
export function draftIssues(program: Program): string[] {
  const parsed = v.safeParse(ProgramSchema, cleanProgram(program));
  if (parsed.success) return [];
  return [...new Set(parsed.issues.map((issue) => v.getDotPath(issue)?.split('.')[0] ?? ''))];
}
