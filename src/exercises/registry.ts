import type { Exercise } from '../domain/types';

export interface ExerciseEntry {
  /** Module path, e.g. "./hamstring-stretch-strap.ts". */
  readonly path: string;
  readonly exercise: Exercise;
}

// Every exercise file of this directory; helpers, tests and the template are excluded.
const modules = import.meta.glob<Exercise>(
  ['./*.ts', '!./_*.ts', '!./define.ts', '!./registry.ts', '!./validate.ts', '!./*.test.ts'],
  { eager: true, import: 'default' },
);

export const exerciseEntries: readonly ExerciseEntry[] = Object.entries(modules)
  .map(([path, exercise]) => ({ path, exercise }))
  .sort((a, b) => a.exercise.id.localeCompare(b.exercise.id));

export const exercises: readonly Exercise[] = exerciseEntries.map((entry) => entry.exercise);

const byId = new Map<string, Exercise>();
for (const exercise of exercises) {
  for (const id of [exercise.id, ...(exercise.aliases ?? [])]) byId.set(id, exercise);
}

/** Finds an exercise by its id or one of its former ids. */
export function getExercise(id: string): Exercise | undefined {
  return byId.get(id);
}
