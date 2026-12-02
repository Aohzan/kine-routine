import { describe, expect, it } from 'vitest';
import type { PlayerState } from '../../engine/player';
import { buildSteps } from '../../engine/steps';
import type { SessionRecord } from '../../storage/history';
import { PROTOTYPE } from '../../test/programs';
import { createRecorder } from './recorder';

const steps = buildSteps(PROTOTYPE, 0, () => true);
const efforts = (upTo: number) => steps.slice(0, upTo).filter((s) => s.kind === 'hold').length;

function setup() {
  let ms = 0;
  const saved: SessionRecord[] = [];
  let plays = 0;
  const recorder = createRecorder(PROTOTYPE, steps, {
    clock: { now: () => ms },
    now: () => new Date(Date.UTC(2026, 11, 2, 18, 0, ms / 1000)),
    markPlayed: () => {
      plays += 1;
      return { id: 'program-1' };
    },
    stageOf: () => 0,
    save: (record) => {
      const index = saved.findIndex((s) => s.id === record.id);
      if (index === -1) saved.push(record);
      else saved[index] = record;
    },
  });
  const state = (change: Partial<PlayerState>): PlayerState => ({
    index: 0,
    elapsedMs: 0,
    running: false,
    finished: false,
    ...change,
  });
  return {
    recorder,
    saved,
    plays: () => plays,
    advance: (seconds: number) => {
      ms += seconds * 1000;
    },
    state,
  };
}

describe('session recorder', () => {
  it('records a finished session with its active time, pauses excluded', () => {
    const { recorder, saved, advance, state } = setup();
    recorder.track(state({ running: true }));
    advance(100);
    recorder.track(state({ index: 5, elapsedMs: 1000 }));
    advance(50); // paused
    recorder.track(state({ index: 5, elapsedMs: 1000, running: true }));
    advance(200);
    recorder.track(state({ index: steps.length - 1, finished: true }));
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({
      programId: 'program-1',
      programTitle: PROTOTYPE.title,
      activeSeconds: 300,
      completed: true,
      setsDone: 28,
      setsTotal: 28,
    });
  });

  it('does not save a finished session again', () => {
    const { recorder, saved, advance, state } = setup();
    recorder.track(state({ running: true }));
    recorder.track(state({ index: steps.length - 1, finished: true }));
    const endedAt = saved[0]?.endedAt;
    advance(60);
    recorder.flush();
    expect(saved[0]?.endedAt).toBe(endedAt);
  });

  it('records a stopped session only once a set is behind', () => {
    const { recorder, saved, advance, state } = setup();
    recorder.track(state({ running: true }));
    advance(5);
    recorder.track(state({ elapsedMs: 5000 }));
    expect(saved).toEqual([]);
    recorder.track(state({ index: 4, elapsedMs: 0, running: true }));
    advance(5);
    recorder.flush();
    expect(saved[0]).toMatchObject({ completed: false, setsDone: efforts(4), activeSeconds: 10 });
  });

  it('starts a new session after the end or a restart, and keeps the old one', () => {
    const { recorder, saved, plays, state } = setup();
    recorder.track(state({ running: true }));
    recorder.track(state({ index: 6, running: true }));
    recorder.track(state({})); // restart: paused and back to the first step
    recorder.track(state({ running: true }));
    expect(plays()).toBe(2);
    recorder.track(state({ index: 3, finished: true }));
    recorder.track(state({ running: true }));
    expect(plays()).toBe(3);
    expect(saved.map((s) => s.completed)).toEqual([false, true]);
    expect(new Set(saved.map((s) => s.id)).size).toBe(2);
  });
});
