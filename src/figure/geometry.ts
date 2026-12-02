import type { Anchor, Point, Pose } from '../domain/types';

const dist = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpPoint = (a: Point, b: Point, t: number): Point => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
];

export function polylineLength(points: readonly Point[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += dist(points[i - 1] as Point, points[i] as Point);
  return total;
}

/** Point at fraction t (0..1) of the length of a polyline. */
export function pointAt(points: readonly Point[], t: number): Point {
  return subPolyline(points, t, t)[0] as Point;
}

/** Part of a polyline between fractions from and to of its length, joints included. */
export function subPolyline(points: readonly Point[], from: number, to: number): Point[] {
  const first = points[0];
  if (!first) return [];
  const total = polylineLength(points);
  if (total === 0) return [first];
  const start = Math.max(0, Math.min(1, from)) * total;
  const end = Math.max(0, Math.min(1, to)) * total;
  const out: Point[] = [];
  let walked = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1] as Point;
    const b = points[i] as Point;
    const length = dist(a, b);
    const segStart = walked;
    const segEnd = walked + length;
    walked = segEnd;
    if (segEnd < start || length === 0) continue;
    if (out.length === 0) out.push(lerpPoint(a, b, (start - segStart) / length));
    if (end <= segEnd) {
      out.push(lerpPoint(a, b, (end - segStart) / length));
      return out;
    }
    out.push(b);
  }
  return out;
}

/** Shifts a polyline sideways, positive to the right of its direction (y points down). */
export function offsetPolyline(points: readonly Point[], offset: number): Point[] {
  if (offset === 0 || points.length < 2) return [...points];
  const normals: Point[] = [];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1] as Point;
    const b = points[i] as Point;
    const length = dist(a, b) || 1;
    normals.push([-(b[1] - a[1]) / length, (b[0] - a[0]) / length]);
  }
  return points.map((p, i) => {
    const before = normals[i - 1];
    const after = normals[i];
    const n =
      before && after
        ? [(before[0] + after[0]) / 2, (before[1] + after[1]) / 2]
        : (before ?? after);
    return n ? [p[0] + n[0] * offset, p[1] + n[1] * offset] : p;
  });
}

export function resolveAnchor(anchor: Anchor, pose: Pose): Point | null {
  if (!('limb' in anchor)) return anchor;
  const limb = pose.limbs[anchor.limb];
  return limb ? pointAt(limb.points, anchor.t) : null;
}

/** Pose between a (t = 0) and b (t = 1); both must have the same limbs and point counts. */
export function lerpPose(a: Pose, b: Pose, t: number): Pose {
  const limbs: Record<string, Pose['limbs'][string]> = {};
  for (const [key, limb] of Object.entries(b.limbs)) {
    const from = a.limbs[key];
    limbs[key] = from
      ? { ...limb, points: limb.points.map((p, i) => lerpPoint(from.points[i] ?? p, p, t)) }
      : limb;
  }
  return { head: lerpPoint(a.head, b.head, t), limbs };
}

export const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
