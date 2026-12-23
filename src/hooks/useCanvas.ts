import { useRef, useCallback, useState } from 'react';
import { Point, CanvasState, Square } from '../geometry/types';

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
      
      const firstPoint = prev.points[0];
      
      // Always connect first and last points to create a closed loop
      const isClosed = true;
      
      return {
        ...prev,
        isClosed,
        isDrawing: false,
        points: [...prev.points, point, firstPoint] // add where the pen lifted, then close the loop
      };
    });
  }, []);


  const undo = useCallback(() => {
    setState(prev => ({
      ...prev,
      points: prev.points.slice(0, -1),
      isClosed: false,
      squares: []
    }));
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
    
    // The canvas draws at 800x600 but is shown at whatever size fits the
    // screen, so map screen pixels back to canvas pixels.
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) * canvas.width) / rect.width,
      y: ((clientY - rect.top) * canvas.height) / rect.height
    };
  }, []);

  return {
    canvasRef,
    state,
    startDrawing,
    addPoint,
    finishDrawing,
    undo,
    clear,
    setSquares,
    getCanvasPoint
  };
}
