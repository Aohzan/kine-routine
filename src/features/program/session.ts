import type { Program } from '../../domain/types';
import { activeStage } from '../../engine/progression';
import { buildSteps, totalSeconds } from '../../engine/steps';
import { getExercise } from '../../exercises/registry';
import { findSaved } from '../../storage/programs';

/** Local date, YYYY-MM-DD. */
export const today = () => new Date().toLocaleDateString('en-CA');

export const isKnown = (id: string) => getExercise(id) !== undefined;

/** Stage of today, counted from the first session of the saved copy of the program. */
export const currentStage = (program: Program) =>
  activeStage(program, today(), findSaved(program)?.startedOn);

/** Steps of a session today. */
export const sessionSteps = (program: Program) =>
  buildSteps(program, currentStage(program), isKnown);

export const sessionSeconds = (program: Program) => totalSeconds(sessionSteps(program));
