import React, { useEffect, useState } from 'react';
import { BOARD_HEIGHT, BOARD_WIDTH, useCanvas } from '../hooks/useCanvas';
import { useSquares } from '../hooks/useSquares';
import { Square, Point } from '../geometry/types';
import { Result, Status } from './Result';
import { downloadCanvas, downloadJSON } from '../utils/format';

// Byrne's palette: ink on paper, three flat primaries for the figure.
export const INK = '#1c1a17';
export const PAPER = '#f8f1e2';
export const YELLOW = '#e7b416';
export const RED = '#c8352b';
export const BLUE = '#1f4e9c';

function drawSquare(ctx: CanvasRenderingContext2D, s: Square, lead: boolean) {
  const v = s.vertices;
  if (lead) {
    ctx.fillStyle = YELLOW;
    ctx.beginPath();
    ctx.moveTo(v[0].x, v[0].y);
    for (let i = 1; i < 4; i++) ctx.lineTo(v[i].x, v[i].y);
    ctx.closePath();
    ctx.fill();
  }
  // Opposite sides share a colour, as in Byrne's figures: red, blue, red, blue.
  ctx.lineCap = 'round';
  ctx.globalAlpha = lead ? 1 : 0.5;
  ctx.lineWidth = lead ? 6 : 2.5;
  for (let i = 0; i < 4; i++) {
    const a = v[i];
    const b = v[(i + 1) % 4];
    ctx.strokeStyle = i % 2 === 0 ? RED : BLUE;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  if (lead) {
    ctx.fillStyle = INK;
    v.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 5.5, 0, 2 * Math.PI);
      ctx.fill();
    });
  }
}

function drawLoop(ctx: CanvasRenderingContext2D, points: Point[]) {
  if (points.length < 2) return;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
  ctx.stroke();
}

export function Board() {
  const { canvasRef, state, startDrawing, addPoint, finishDrawing, clear, setSquares, getCanvasPoint } = useCanvas();
  const { generateSquares } = useSquares();
  const [status, setStatus] = useState<Status>({ kind: 'empty' });
  const [lead, setLead] = useState(0);

  // Pointer events cover mouse, touch and pen. Capturing the pointer means
  // letting go outside the board still ends the stroke.
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    startDrawing(getCanvasPoint(e.clientX, e.clientY));
    setStatus({ kind: 'drawing' });
    setLead(0);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (state.isDrawing) addPoint(getCanvasPoint(e.clientX, e.clientY));
  };

  // Lifting the pen closes the loop and runs the search straight away;
  // it takes about a tenth of a second, so there's no button to press.
  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!state.isDrawing) return;
    const point = getCanvasPoint(e.clientX, e.clientY);
    const loop = [...state.points, point, state.points[0]];
    finishDrawing(point);
    if (loop.length < 40) {
      setStatus({ kind: 'too-small' });
      return;
    }
    try {
      const squares = generateSquares(loop);
      setSquares(squares);
      setStatus({ kind: 'found', count: squares.length });
    } catch {
      setStatus({ kind: 'none' });
    }
  };

  const handleClear = () => {
    clear();
    setStatus({ kind: 'empty' });
    setLead(0);
  };

  // Draw at the screen's pixel density so the ink stays sharp.
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    if (canvas.width !== BOARD_WIDTH * dpr) {
      canvas.width = BOARD_WIDTH * dpr;
      canvas.height = BOARD_HEIGHT * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);

    drawLoop(ctx, state.points);
    // The other squares sit faintly underneath; the chosen one goes on top.
    state.squares.forEach((s, i) => i !== lead && drawSquare(ctx, s, false));
    if (state.squares[lead]) drawSquare(ctx, state.squares[lead], true);
    if (state.squares.length) drawLoop(ctx, state.points);
  }, [state, lead, canvasRef]);

  const exportJSON = () =>
    downloadJSON({ points: state.points, squares: state.squares, timestamp: new Date().toISOString() }, 'inscribed-squares.json');
  const savePNG = () => canvasRef.current && downloadCanvas(canvasRef.current, 'inscribed-squares.png');

  return (
    <>
      <figure className="board">
        <canvas
          ref={canvasRef}
          width={BOARD_WIDTH}
          height={BOARD_HEIGHT}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          aria-label="Drawing paper. Drag to draw a closed loop; lift to find its squares."
        />
        {status.kind === 'empty' && (
          <p className="board-hint" aria-hidden="true">Draw a closed loop here</p>
        )}
        <figcaption>Fig. 1 &nbsp;<i>{state.points.length ? 'your loop' : 'a blank sheet'}</i></figcaption>
      </figure>

      <Result
        status={status}
        squares={state.squares}
        lead={lead}
        onLead={setLead}
        onClear={handleClear}
        onSavePNG={savePNG}
        onExportJSON={exportJSON}
      />
    </>
  );
}
