import { describe, it, expect } from 'vitest';
import { act } from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';
import { createElement } from 'react';
import { useCanvas } from '../useCanvas';
import type { Square } from '../../geometry/types';

// Render the hook into a real <canvas> and hand back its API.
function setup() {
  let api!: ReturnType<typeof useCanvas>;
  function Harness() {
    api = useCanvas();
    return createElement('canvas', { ref: api.canvasRef, width: 800, height: 600 });
  }
  const el = document.createElement('div');
  const root = createRoot(el);
  act(() => root.render(createElement(Harness)));
  return { get api() { return api; }, canvas: el.querySelector('canvas')!, root };
}

describe('useCanvas', () => {
  it('maps screen pixels to canvas pixels when the canvas is shown smaller', () => {
    const { api, canvas, root } = setup();
    // Shown at half size, 10px from the left and 20px from the top.
    canvas.getBoundingClientRect = () => ({ left: 10, top: 20, width: 400, height: 300 } as DOMRect);
    expect(api.getCanvasPoint(210, 170)).toEqual({ x: 400, y: 300 });
    expect(api.getCanvasPoint(10, 20)).toEqual({ x: 0, y: 0 });
    act(() => root.unmount());
  });

  it('clears the old squares when a new drawing starts', () => {
    const t = setup();
    const square = { id: 's', vertices: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }], side: 1, angle: 0 } as Square;
    act(() => t.api.setSquares([square]));
    expect(t.api.state.squares).toHaveLength(1);
    act(() => t.api.startDrawing({ x: 5, y: 5 }));
    expect(t.api.state.squares).toHaveLength(0);
    expect(t.api.state.points).toEqual([{ x: 5, y: 5 }]);
    act(() => t.root.unmount());
  });

  it('closes the loop through the point where the pen lifted', () => {
    const t = setup();
    act(() => t.api.startDrawing({ x: 0, y: 0 }));
    act(() => t.api.addPoint({ x: 10, y: 0 }));
    act(() => t.api.finishDrawing({ x: 10, y: 10 }));
    expect(t.api.state.points).toEqual([{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 0 }]);
    expect(t.api.state.isClosed).toBe(true);
    act(() => t.root.unmount());
  });
});
