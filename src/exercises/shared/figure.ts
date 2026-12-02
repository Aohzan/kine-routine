import type { Limb, LimbPart, Point, Prop } from '../../domain/types';

/** Floor line of the profile and front views. */
export const GROUND: Prop = { type: 'ground' };
/** Mat seen from above, for the top views. */
export const MAT: Prop = { type: 'mat' };
/** Torso of a body lying head left, seen from above. */
export const TOP_TORSO: Prop = { type: 'torsoBlock', at: [50, 68], size: [70, 24] };

function pairs(coords: readonly number[]): Point[] {
  if (coords.length % 2 !== 0) throw new Error(`Odd number of coordinates: ${coords.join(',')}`);
  const points: Point[] = [];
  for (let i = 0; i < coords.length; i += 2)
    points.push([coords[i] as number, coords[i + 1] as number]);
  return points;
}

/** Limb on the near side, drawn in full ink: near('leg', x1, y1, x2, y2, …). */
export const near = (part: LimbPart, ...coords: number[]): Limb => ({
  part,
  depth: 'near',
  points: pairs(coords),
});

/** Limb on the far side, drawn in grey. */
export const far = (part: LimbPart, ...coords: number[]): Limb => ({
  part,
  depth: 'far',
  points: pairs(coords),
});
