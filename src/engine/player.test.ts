import { describe, expect, it } from 'vitest';
import { createPlayer, type PlayerEvent, remainingSeconds } from './player';
import type { Step } from './steps';

const step = (kind: Step['kind'], seconds: number, item = 0): Step => ({
  kind,
  item,
  side: null,
  set: 1,
  setsOnSide: 1,
  slot: 0,
  slots: 1,
  seconds,
});

function setup(steps: Step[]) {
  let time = 0;
  const events: PlayerEvent[] = [];
  const player = createPlayer(steps, { now: () => time }, (event) => events.push(event));
  const advance = (ms: number) => {
    time += ms;
    player.update();
  };
  return { player, events, advance };
}

const STEPS = [step('setup', 5), step('hold', 10), step('switch', 3, 1), step('hold', 10, 1)];

describe('player', () => {
  it('runs through the steps and finishes', () => {
    const { player, events, advance } = setup(STEPS);
    player.start();
    expect(events[0]).toMatchObject({ type: 'step', index: 0 });
    advance(5000);
    expect(player.state.value.index).toBe(1);
    advance(9999);
    expect(player.state.value).toMatchObject({ index: 1, running: true });
    advance(1 + 3000 + 10000);
    expect(player.state.value).toMatchObject({ finished: true, running: false });
    expect(events.at(-1)).toEqual({ type: 'finish' });
  });

  it('counts the last seconds', () => {
    const { player, events, advance } = setup([step('hold', 3)]);
    player.start();
    advance(100);
    advance(1000);
    advance(1000);
    const seconds = events.flatMap((e) => (e.type === 'second' ? [e.remaining] : []));
    expect(seconds).toEqual([3, 2, 1]);
  });

  it('does not count paused time', () => {
    const { player, advance } = setup(STEPS);
    player.start();
    advance(2000);
    player.pause();
    advance(60_000);
    player.start();
    advance(2000);
    expect(player.state.value).toMatchObject({ index: 0, elapsedMs: 4000 });
  });

  it('catches up after a long gap, silently for the skipped steps', () => {
    const { player, events, advance } = setup(STEPS);
    player.start();
    advance(5000 + 10000 + 1500);
    expect(player.state.value).toMatchObject({ index: 2, elapsedMs: 1500 });
    const late = events.flatMap((e) => (e.type === 'step' ? [e.late] : []));
    // setup announced at start, hold skipped, switch announced.
    expect(late).toEqual([false, true, false]);
  });

  it('goes back to the start of the step, then to the previous one', () => {
    const { player, advance } = setup(STEPS);
    player.start();
    advance(5000 + 3000);
    player.prev();
    expect(player.state.value).toMatchObject({ index: 1, elapsedMs: 0 });
    advance(500);
    player.prev();
    expect(player.state.value.index).toBe(0);
  });

  it('jumps to an item and restarts', () => {
    const { player } = setup(STEPS);
    player.jumpToItem(1);
    expect(player.state.value.index).toBe(2);
    player.restart();
    expect(player.state.value).toMatchObject({ index: 0, running: false });
  });

  it('waits for a self-paced step to be done', () => {
    const { player, advance } = setup([step('manual', 15), step('rest', 5)]);
    player.start();
    advance(60_000);
    expect(player.state.value).toMatchObject({ index: 0, elapsedMs: 60_000 });
    player.done();
    expect(player.state.value).toMatchObject({ index: 1, elapsedMs: 0 });
  });

  it('computes the time left in the session', () => {
    expect(remainingSeconds(STEPS, 1, 4000)).toBe(6 + 3 + 10);
  });
});
