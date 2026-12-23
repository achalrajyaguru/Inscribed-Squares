import { describe, it, expect } from 'vitest';
import { findInscribedSquares } from '../squares';
import { Curve } from '../types';
import { resampleClosed } from '../resample';

describe('Square Detection Algorithm', () => {
  it('should find squares on a perfect square curve', () => {
    // Create a perfect square curve
    const square: Curve = [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 100, y: 100 },
      { x: 0, y: 100 }
    ];
    
    const squares = findInscribedSquares(square, {
      epsHit: 10,
      tolAngleDeg: 10,
      tolSidePct: 10
    });
    
    expect(squares.length).toBeGreaterThan(0);
  });

  it('should find squares on a circle approximation', () => {
    // Create a circle approximation with 8 points
    const circle: Curve = [];
    const radius = 50;
    const centerX = 100;
    const centerY = 100;
    
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * 2 * Math.PI;
      circle.push({
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle)
      });
    }
    
    const squares = findInscribedSquares(circle, {
      epsHit: 15,
      tolAngleDeg: 15,
      tolSidePct: 15
    });
    
    expect(squares.length).toBeGreaterThan(0);
  });

  it('diagonal search adds squares the side search misses', () => {
    // A tilted ellipse: its inscribed square's corners rarely sit exactly on
    // two neighbouring samples, so the diagonal pass finds extra candidates.
    const ellipse = resampleClosed(
      Array.from({ length: 200 }, (_, i) => {
        const a = (i / 200) * 2 * Math.PI;
        return { x: 300 + 200 * Math.cos(a), y: 250 + 120 * Math.sin(a) };
      }),
      120
    );
    const opts = { epsHit: 5, tolAngleDeg: 2, tolSidePct: 2 };
    const sideOnly = findInscribedSquares(ellipse, { ...opts, searchDiagonals: false });
    const both = findInscribedSquares(ellipse, { ...opts, searchDiagonals: true });
    expect(both.length).toBeGreaterThan(sideOnly.length);
  });
});
