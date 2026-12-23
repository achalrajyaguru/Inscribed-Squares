import { Point, Curve, ProjectionResult } from './types';
import { projectPointToSegment } from './project';

/**
 * A uniform grid over the closed curve's segments, for "closest point on the
 * curve within maxDist" queries.
 *
 * Every segment is filed under each cell its bounding box touches. A query
 * only looks at the cells within maxDist of the point. Any segment closer
 * than maxDist must touch one of those cells, so the answer is the same as
 * checking every segment, just without the other ~295 projections.
 */
export class SegmentGrid {
  private cells = new Map<string, number[]>();
  private minX: number;
  private minY: number;

  constructor(private curve: Curve, private cellSize: number) {
    this.minX = Math.min(...curve.map(p => p.x));
    this.minY = Math.min(...curve.map(p => p.y));
    for (let i = 0; i < curve.length; i++) {
      const a = curve[i];
      const b = curve[(i + 1) % curve.length];
      this.forCells(Math.min(a.x, b.x), Math.min(a.y, b.y), Math.max(a.x, b.x), Math.max(a.y, b.y), key => {
        const list = this.cells.get(key);
        if (list) list.push(i);
        else this.cells.set(key, [i]);
      });
    }
  }

  /** Closest point on the curve to `p`, or null if it's further than maxDist. */
  nearest(p: Point, maxDist: number): ProjectionResult | null {
    let best: ProjectionResult | null = null;
    const seen = new Set<number>();
    this.forCells(p.x - maxDist, p.y - maxDist, p.x + maxDist, p.y + maxDist, key => {
      for (const i of this.cells.get(key) ?? []) {
        if (seen.has(i)) continue;
        seen.add(i);
        const r = projectPointToSegment(p, this.curve[i], this.curve[(i + 1) % this.curve.length]);
        if (!best || r.dist < best.dist) best = r;
      }
    });
    return best && (best as ProjectionResult).dist <= maxDist ? best : null;
  }

  private forCells(x0: number, y0: number, x1: number, y1: number, fn: (key: string) => void) {
    const c0 = Math.floor((x0 - this.minX) / this.cellSize);
    const c1 = Math.floor((x1 - this.minX) / this.cellSize);
    const r0 = Math.floor((y0 - this.minY) / this.cellSize);
    const r1 = Math.floor((y1 - this.minY) / this.cellSize);
    for (let c = c0; c <= c1; c++) {
      for (let r = r0; r <= r1; r++) fn(`${c},${r}`);
    }
  }
}
