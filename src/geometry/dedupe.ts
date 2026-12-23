import { Square, Point } from './types';
import { distance } from './project';

/**
 * Collapse near-identical squares into one and sort by size, largest first.
 *
 * The search finds the same square many times (from each of its sides and
 * diagonals, snapped to slightly different points on the curve), so two
 * squares count as the same when their size, centre and rotation all agree
 * within a tolerance. Rotation is compared modulo 90°, since a square looks
 * the same turned a quarter. Exact-match hashing missed almost all of these.
 */
export function dedupeSquares(squares: Square[], tolPct = 5, tolAngleDeg = 5): Square[] {
  const bySize = [...squares].sort((a, b) => b.side - a.side);
  const kept: Square[] = [];

  for (const square of bySize) {
    if (!kept.some(k => sameSquare(k, square, tolPct, tolAngleDeg))) {
      kept.push(square);
    }
  }

  return kept;
}

function centroid(square: Square): Point {
  const v = square.vertices;
  return {
    x: (v[0].x + v[1].x + v[2].x + v[3].x) / 4,
    y: (v[0].y + v[1].y + v[2].y + v[3].y) / 4
  };
}

function sameSquare(a: Square, b: Square, tolPct: number, tolAngleDeg: number): boolean {
  const tol = (Math.max(a.side, b.side) * tolPct) / 100;
  if (Math.abs(a.side - b.side) > tol) return false;
  if (distance(centroid(a), centroid(b)) > tol) return false;

  const diff = (((a.angle - b.angle) % 90) + 90) % 90;
  return Math.min(diff, 90 - diff) <= tolAngleDeg;
}
