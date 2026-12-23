import { useRef, useCallback, useState } from 'react';
import { Point, CanvasState, Square } from '../geometry/types';

// The board's own coordinate system. The canvas is shown at whatever size
// fits the screen and drawn at the screen's pixel density, but every point,
// square and export stays in these units.
export const BOARD_WIDTH = 800;
export const BOARD_HEIGHT = 600;

export function useCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<CanvasState>({
    points: [],
    isClosed: false,
    squares: [],
    isDrawing: false
  });

  const startDrawing = useCallback((point: Point) => {
    // A new drawing replaces the old one, squares included.
    setState({
      points: [point],
      isClosed: false,
      squares: [],
      isDrawing: true
    });
  }, []);

  const addPoint = useCallback((point: Point) => {
    setState(prev => ({
      ...prev,
      points: [...prev.points, point]
    }));
  }, []);

  const finishDrawing = useCallback((point: Point) => {
    setState(prev => {
      if (prev.points.length === 0) return prev;
      return {
        ...prev,
        isClosed: true,
        isDrawing: false,
        points: [...prev.points, point, prev.points[0]] // add where the pen lifted, then close the loop
      };
    });
  }, []);

  const clear = useCallback(() => {
    setState({
      points: [],
      isClosed: false,
      squares: [],
      isDrawing: false
    });
  }, []);

  const setSquares = useCallback((squares: Square[]) => {
    setState(prev => ({
      ...prev,
      squares
    }));
  }, []);

  const getCanvasPoint = useCallback((clientX: number, clientY: number): Point => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    // Map screen pixels back to board units, whatever size it's shown at.
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) * BOARD_WIDTH) / rect.width,
      y: ((clientY - rect.top) * BOARD_HEIGHT) / rect.height
    };
  }, []);

  return {
    canvasRef,
    state,
    startDrawing,
    addPoint,
    finishDrawing,
    clear,
    setSquares,
    getCanvasPoint
  };
}
