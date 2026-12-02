import type { Exercise } from '../domain/types';

/** Typed identity: gives autocompletion and type errors in exercise files. */
export function defineExercise<const T extends Exercise>(exercise: T): Exercise {
  return exercise;
}
