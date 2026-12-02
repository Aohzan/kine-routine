import type { Program, Side, Tempo } from '../domain/types';
import { effectiveItem } from './progression';
import { sideSequence } from './sides';

export type StepKind = 'setup' | 'switch' | 'rest' | 'hold' | 'reps' | 'manual';

/** Seconds counted per repetition of a self-paced set, to estimate durations. */
export const SELF_PACED_SECONDS_PER_REP = 3;

export interface Step {
  readonly kind: StepKind;
  /** Index in program.items. */
  readonly item: number;
  /** Side of the set, or of the next set for setup, switch and rest steps; null when bilateral. */
  readonly side: Side | null;
  /** 1-based number of the set on its side. */
  readonly set: number;
  readonly setsOnSide: number;
  /** Index of the set in the side sequence of the item, for the progress dots. */
  readonly slot: number;
  readonly slots: number;
  /** Duration; an estimate for a self-paced set ('manual'). */
  readonly seconds: number;
  readonly reps?: number;
  readonly tempo?: Tempo;
}

export const isEffort = (step: Step) =>
  step.kind === 'hold' || step.kind === 'reps' || step.kind === 'manual';

export const tempoSeconds = (tempo: Tempo) => tempo.up + tempo.top + tempo.down + tempo.bottom;

/**
 * Steps of a session: for each item, a setup, then every set with a side
 * change or a rest between two sets. Items whose exercise is unknown are skipped.
 */
export function buildSteps(
  program: Program,
  stage: number,
  isKnown: (exerciseId: string) => boolean,
): Step[] {
  const steps: Step[] = [];
  program.items.forEach((programItem, item) => {
    if (!isKnown(programItem.exercise)) return;
    const settings = effectiveItem(programItem, stage);
    const sequence = sideSequence(settings.sets, settings.sides);
    const slots = sequence.length;
    const setNumber = (slot: number) =>
      sequence.slice(0, slot + 1).filter((side) => side === sequence[slot]).length;
    const slotInfo = (slot: number) => {
      const side = sequence[slot] ?? null;
      return {
        item,
        side,
        set: setNumber(slot),
        setsOnSide: sequence.filter((s) => s === side).length,
        slot,
        slots,
      };
    };

    if (settings.setup > 0) steps.push({ kind: 'setup', seconds: settings.setup, ...slotInfo(0) });
    sequence.forEach((side, slot) => {
      const { effort } = settings;
      if (effort.kind === 'hold') {
        steps.push({ kind: 'hold', seconds: effort.seconds, ...slotInfo(slot) });
      } else if (effort.tempo) {
        steps.push({
          kind: 'reps',
          seconds: effort.reps * tempoSeconds(effort.tempo),
          reps: effort.reps,
          tempo: effort.tempo,
          ...slotInfo(slot),
        });
      } else {
        steps.push({
          kind: 'manual',
          seconds: effort.reps * SELF_PACED_SECONDS_PER_REP,
          reps: effort.reps,
          ...slotInfo(slot),
        });
      }
      if (slot === slots - 1) return;
      const changesSide = sequence[slot + 1] !== side;
      const pause = changesSide ? settings.switchSide : settings.rest;
      if (pause > 0) {
        steps.push({
          kind: changesSide ? 'switch' : 'rest',
          seconds: pause,
          ...slotInfo(slot + 1),
        });
      }
    });
  });
  return steps;
}

export const totalSeconds = (steps: readonly Step[]) =>
  steps.reduce((sum, step) => sum + step.seconds, 0);
