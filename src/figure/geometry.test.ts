import { describe, expect, it } from 'vitest';
import type { Point, Pose } from '../domain/types';
import {
  easeInOutSine,
  lerpPose,
  offsetPolyline,
  pointAt,
  polylineLength,
  resolveAnchor,
  subPolyline,
} from './geometry';

// An L: 10 to the right, then 10 down.
const L: Point[] = [
  [0, 0],
  [10, 0],
  [10, 10],
];

describe('polyline helpers', () => {
  it('measures a polyline', () => {
    expect(polylineLength(L)).toBe(20);
  });

  it('finds the point at a fraction of the length', () => {
    expect(pointAt(L, 0)).toEqual([0, 0]);
    expect(pointAt(L, 0.25)).toEqual([5, 0]);
    expect(pointAt(L, 0.75)).toEqual([10, 5]);
    expect(pointAt(L, 1)).toEqual([10, 10]);
  });

  it('cuts a sub-polyline across a joint', () => {
    expect(subPolyline(L, 0.25, 0.75)).toEqual([
      [5, 0],
      [10, 0],
      [10, 5],
    ]);
  });

  it('cuts a sub-polyline inside one segment', () => {
    expect(subPolyline(L, 0.1, 0.4)).toEqual([
      [2, 0],
      [8, 0],
    ]);
  });

  it('shifts a polyline to the right of its direction', () => {
    // Going right, the right side is downwards (y down).
    expect(
      offsetPolyline(
        [
          [0, 0],
          [10, 0],
        ],
        2,
      ),
    ).toEqual([
      [0, 2],
      [10, 2],
    ]);
  });
});

describe('poses', () => {
  const a: Pose = { head: [0, 0], limbs: { leg: { part: 'leg', depth: 'near', points: L } } };
  const b: Pose = {
    head: [10, 10],
    limbs: {
      leg: {
        part: 'leg',
        depth: 'near',
        points: [
          [0, 0],
          [10, 0],
          [20, 0],
        ],
      },
    },
  };

  it('interpolates every point', () => {
    const mid = lerpPose(a, b, 0.5);
    expect(mid.head).toEqual([5, 5]);
    expect(mid.limbs.leg?.points).toEqual([
      [0, 0],
      [10, 0],
      [15, 5],
    ]);
  });

  it('resolves absolute and limb anchors', () => {
    expect(resolveAnchor([3, 4], a)).toEqual([3, 4]);
    expect(resolveAnchor({ limb: 'leg', t: 1 }, a)).toEqual([10, 10]);
    expect(resolveAnchor({ limb: 'arm', t: 0 }, a)).toBeNull();
  });

  it('eases in and out', () => {
    expect(easeInOutSine(0)).toBeCloseTo(0);
    expect(easeInOutSine(0.5)).toBeCloseTo(0.5);
    expect(easeInOutSine(1)).toBeCloseTo(1);
  });
});
