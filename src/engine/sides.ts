import type { Side, SidePlan } from '../domain/types';

const other = (side: Side): Side => (side === 'left' ? 'right' : 'left');

/**
 * Side of each set of an item, in order; null for a bilateral exercise.
 * alternate, 3 sets, left first, + 1 on the left: L R L R L R L
 * sequential, same settings:                       L L L L R R R
 */
export function sideSequence(sets: number, sides?: SidePlan): (Side | null)[] {
  if (!sides) return Array.from({ length: sets }, () => null);
  if (sides.kind === 'single') return Array.from({ length: sets }, () => sides.side);

  const first = sides.first;
  const second = other(first);
  const extra = (side: Side) => (sides.extra?.side === side ? sides.extra.sets : 0);
  const repeat = (side: Side, count: number) => Array.from({ length: count }, () => side);

  if (sides.kind === 'sequential') {
    return [...repeat(first, sets + extra(first)), ...repeat(second, sets + extra(second))];
  }
  const sequence: Side[] = [];
  for (let i = 0; i < sets; i++) sequence.push(first, second);
  return [...sequence, ...repeat(first, extra(first)), ...repeat(second, extra(second))];
}
