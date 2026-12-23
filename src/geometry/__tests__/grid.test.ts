import { describe, it, expect } from 'vitest';
import { SegmentGrid } from '../grid';
import { projectPointToSegment } from '../project';
import { Curve, Point } from '../types';

// The answer the grid has to match: check every segment.
function bruteNearest(curve: Curve, p: Point, maxDist: number) {
  let best = null as ReturnType<typeof projectPointToSegment> | null;
  for (let i = 0; i < curve.length; i++) {
    const r = projectPointToSegment(p, curve[i], curve[(i + 1) % curve.length]);
    if (!best || r.dist < best.dist) best = r;
  }
  return best && best.dist <= maxDist ? best : null;
}

// Small deterministic PRNG so failures are reproducible.
function rng(seed: number) {
  return () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

describe('SegmentGrid', () => {
  const rand = rng(42);
  // A wobbly closed loop, like a hand-drawn one.
  const curve: Curve = Array.from({ length: 300 }, (_, i) => {
    const a = (i / 300) * 2 * Math.PI;
    const r = 180 + 40 * Math.sin(5 * a) + 10 * rand();
    return { x: 400 + r * Math.cos(a), y: 300 + r * Math.sin(a) };
  });

  for (const maxDist of [2, 5, 20]) {
    it(`matches checking every segment (maxDist ${maxDist})`, () => {
      const grid = new SegmentGrid(curve, 10);
      for (let k = 0; k < 2000; k++) {
        const p = { x: 150 + 500 * rand(), y: 50 + 500 * rand() };
        const want = bruteNearest(curve, p, maxDist);
        const got = grid.nearest(p, maxDist);
        if (want === null) expect(got).toBeNull();
        else expect(got?.dist).toBeCloseTo(want.dist, 9);
      }
    });
  }

  it('handles points outside the curve\'s bounding box', () => {
    const grid = new SegmentGrid(curve, 10);
    expect(grid.nearest({ x: -500, y: -500 }, 5)).toBeNull();
  });
});
