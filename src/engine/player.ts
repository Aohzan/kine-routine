import { type ReadonlySignal, signal } from '@preact/signals';
import type { Step } from './steps';

export interface Clock {
  /** Milliseconds, monotonic. */
  now(): number;
}

export type PlayerEvent =
  /** A step starts while the player runs; late = skipped while catching up (page hidden): no cue. */
  | { readonly type: 'step'; readonly index: number; readonly step: Step; readonly late: boolean }
  /** The whole seconds left in the step changed. */
  | { readonly type: 'second'; readonly remaining: number; readonly step: Step }
  | { readonly type: 'finish' };

export interface PlayerState {
  readonly index: number;
  /** Time spent in the current step, pauses excluded. */
  readonly elapsedMs: number;
  readonly running: boolean;
  readonly finished: boolean;
}

export interface Player {
  readonly state: ReadonlySignal<PlayerState>;
  /** Advances with the clock; call it often (the UI does every 100 ms). */
  update(): void;
  start(): void;
  pause(): void;
  toggle(): void;
  next(): void;
  /** Back to the start of the step, or to the previous step in its first 2 seconds. */
  prev(): void;
  restart(): void;
  jump(index: number): void;
  jumpToItem(item: number): void;
  /** Ends a self-paced step. */
  done(): void;
}

const PREV_GRACE_MS = 2000;

/**
 * Plays a list of steps. Elapsed time comes from timestamps, not from counting
 * ticks: it does not drift, and after the page was hidden it catches up.
 */
export function createPlayer(
  steps: readonly Step[],
  clock: Clock,
  onEvent: (event: PlayerEvent) => void = () => {},
): Player {
  const state = signal<PlayerState>({ index: 0, elapsedMs: 0, running: false, finished: false });
  // While running, elapsed = base + (now - resumedAt).
  let base = 0;
  let resumedAt = 0;
  let lastSecond = -1;

  const current = () => state.value;
  const elapsed = () => (current().running ? base + clock.now() - resumedAt : base);
  const stepAt = (index: number) => steps[index] as Step;

  function set(change: Partial<PlayerState>) {
    state.value = { ...current(), ...change };
  }

  function enter(index: number, carryMs: number, late = false) {
    base = carryMs;
    resumedAt = clock.now();
    lastSecond = -1;
    set({ index, elapsedMs: carryMs, finished: false });
    if (current().running) onEvent({ type: 'step', index, step: stepAt(index), late });
  }

  function finish() {
    base = 0;
    set({ running: false, finished: true, elapsedMs: 0 });
    onEvent({ type: 'finish' });
  }

  function update() {
    const { running, finished } = current();
    if (!running || finished || steps.length === 0) return;
    let ms = elapsed();
    let { index } = current();
    let step = stepAt(index);
    while (step.kind !== 'manual' && ms >= step.seconds * 1000) {
      ms -= step.seconds * 1000;
      if (index >= steps.length - 1) {
        finish();
        return;
      }
      index += 1;
      step = stepAt(index);
      // Steps entirely skipped while the page was hidden get no cue; the one reached does.
      const skipped = step.kind !== 'manual' && ms >= step.seconds * 1000;
      enter(index, ms, skipped);
    }
    set({ elapsedMs: ms });
    if (step.kind === 'manual') return;
    const remaining = Math.ceil((step.seconds * 1000 - ms) / 1000);
    if (remaining !== lastSecond) {
      lastSecond = remaining;
      onEvent({ type: 'second', remaining, step });
    }
  }

  function start() {
    if (current().running || steps.length === 0) return;
    if (current().finished) {
      base = 0;
      set({ index: 0, elapsedMs: 0, finished: false });
    }
    resumedAt = clock.now();
    set({ running: true });
    if (base === 0)
      onEvent({ type: 'step', index: current().index, step: stepAt(current().index), late: false });
  }

  function pause() {
    if (!current().running) return;
    base = elapsed();
    set({ running: false, elapsedMs: base });
  }

  function jump(index: number) {
    if (steps.length === 0) return;
    enter(Math.max(0, Math.min(steps.length - 1, index)), 0);
  }

  return {
    state,
    update,
    start,
    pause,
    toggle: () => (current().running ? pause() : start()),
    next: () => jump(current().index + 1),
    prev: () => {
      if (current().finished) return jump(steps.length - 1);
      jump(elapsed() > PREV_GRACE_MS ? current().index : current().index - 1);
    },
    restart: () => {
      pause();
      jump(0);
    },
    jump,
    jumpToItem: (item) => jump(steps.findIndex((step) => step.item === item)),
    done: () => {
      const { index, running } = current();
      if (stepAt(index)?.kind !== 'manual') return;
      if (index >= steps.length - 1) finish();
      else if (running) enter(index + 1, 0);
      else jump(index + 1);
    },
  };
}

/** Seconds left in the session: the rest of the current step and every following step. */
export function remainingSeconds(steps: readonly Step[], index: number, elapsedMs: number): number {
  const rest = steps.slice(index + 1).reduce((sum, step) => sum + step.seconds, 0);
  const step = steps[index];
  return rest + (step ? Math.max(0, step.seconds - elapsedMs / 1000) : 0);
}
