import type { ItemSettings, Program, ProgramItem } from '../domain/types';

/** Settings of an item at a stage: the base values with the overrides of that stage. */
export function effectiveItem(item: ProgramItem, stage: number): ItemSettings {
  const override = stage > 0 ? item.stages?.[stage - 1] : null;
  if (!override) return item;
  const { effort } = item;
  return {
    ...item,
    sets: override.sets ?? item.sets,
    effort:
      effort.kind === 'hold'
        ? { ...effort, seconds: override.seconds ?? effort.seconds }
        : { ...effort, reps: override.reps ?? effort.reps },
  };
}

/** YYYY-MM-DD plus a number of days, in UTC to avoid daylight saving shifts. */
export function addDays(date: string, days: number): string {
  const time = Date.parse(`${date}T00:00:00Z`) + days * 86_400_000;
  return new Date(time).toISOString().slice(0, 10);
}

/**
 * Current stage: the last one that has started. Relative stages count from
 * startedOn, the day of the first session; they are ignored before it is known.
 */
export function activeStage(program: Program, today: string, startedOn?: string): number {
  let active = 0;
  program.stages?.forEach((stage, i) => {
    const start =
      stage.start.kind === 'date'
        ? stage.start.date
        : startedOn !== undefined
          ? addDays(startedOn, stage.start.day)
          : undefined;
    if (start !== undefined && start <= today) active = i + 1;
  });
  return active;
}
