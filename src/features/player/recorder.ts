import type { Program } from '../../domain/types';
import type { Clock, PlayerState } from '../../engine/player';
import { isEffort, type Step } from '../../engine/steps';
import { type SessionRecord, upsertSession } from '../../storage/history';
import { newId, requestPersistence } from '../../storage/local';
import { markPlayed } from '../../storage/programs';
import { currentStage } from '../program/session';

export interface RecorderDeps {
  readonly clock: Clock;
  readonly now: () => Date;
  readonly markPlayed: (program: Program) => { readonly id: string };
  readonly stageOf: (program: Program) => number;
  readonly save: (record: SessionRecord) => void;
}

const DEFAULT_DEPS: RecorderDeps = {
  clock: typeof performance === 'undefined' ? Date : performance,
  now: () => new Date(),
  markPlayed,
  stageOf: currentStage,
  save: (record) => {
    upsertSession(record);
    void requestPersistence();
  },
};

interface Current {
  readonly id: string;
  readonly programId: string;
  readonly stage: number;
  readonly startedAt: string;
  activeMs: number;
  /** Clock time of the last start or resume, null while paused. */
  resumedAt: number | null;
  /** Furthest step reached. */
  furthest: number;
  finished: boolean;
  /** Saved once finished: later saves would only move its end time. */
  closed: boolean;
}

/**
 * Turns the player states into session records. A session starts when the
 * player starts from the first step; it is saved at every pause, at the end,
 * and when the page goes away, once at least one set is behind.
 */
export function createRecorder(
  program: Program,
  steps: readonly Step[],
  deps: RecorderDeps = DEFAULT_DEPS,
) {
  const setsTotal = steps.filter(isEffort).length;
  let current: Current | null = null;
  let wasRunning = false;

  const activeMs = (session: Current) =>
    session.activeMs + (session.resumedAt === null ? 0 : deps.clock.now() - session.resumedAt);

  function save() {
    if (!current || current.closed) return;
    const setsDone = current.finished
      ? setsTotal
      : steps.slice(0, current.furthest).filter(isEffort).length;
    if (setsDone === 0) return;
    deps.save({
      id: current.id,
      programId: current.programId,
      programTitle: program.title,
      stage: current.stage,
      startedAt: current.startedAt,
      endedAt: deps.now().toISOString(),
      activeSeconds: Math.round(activeMs(current) / 1000),
      completed: current.finished,
      setsDone,
      setsTotal,
    });
    if (current.finished) current.closed = true;
  }

  return {
    /** Call with every state of the player. */
    track(state: PlayerState) {
      if (state.running && !wasRunning) {
        const fresh = state.index === 0 && state.elapsedMs === 0;
        if (!current || current.finished || fresh) {
          save();
          const saved = deps.markPlayed(program);
          current = {
            id: newId(),
            programId: saved.id,
            stage: deps.stageOf(program),
            startedAt: deps.now().toISOString(),
            activeMs: 0,
            resumedAt: null,
            furthest: 0,
            finished: false,
            closed: false,
          };
        }
        current.resumedAt = deps.clock.now();
      }
      if (current) {
        current.furthest = Math.max(current.furthest, state.index);
        if (state.finished) current.finished = true;
        if (!state.running && wasRunning) {
          current.activeMs = activeMs(current);
          current.resumedAt = null;
          save();
        }
      }
      wasRunning = state.running;
    },
    /** Saves now, the page is going away. */
    flush: save,
    /** Id of the session in progress or just finished, to rate it. */
    sessionId: () => current?.id,
  };
}
