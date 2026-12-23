import { Square } from '../geometry/types';
import { formatPoint } from '../utils/format';

export type Status =
  | { kind: 'empty' }
  | { kind: 'drawing' }
  | { kind: 'too-small' }
  | { kind: 'none' }
  | { kind: 'found'; count: number };

const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];

function verdict(status: Status): { head: string; note: string } {
  switch (status.kind) {
    case 'empty':
      return { head: 'Waiting for a loop.', note: 'Draw with your finger or mouse and lift to close it. The search runs on its own.' };
    case 'drawing':
      return { head: 'Drawing…', note: 'Lift when the loop is done; the ends join up.' };
    case 'too-small':
      return { head: 'Too small to search.', note: 'Draw a bigger loop, most of the way across the paper.' };
    case 'none':
      return { head: 'No square found.', note: 'Every smooth loop has one, but a jagged hand-drawn one can slip past the 2% tolerance. Try a rounder shape.' };
    case 'found': {
      const n = status.count;
      const word = WORDS[n] ?? String(n);
      return {
        head: `${word} square${n === 1 ? '' : 's'}.`,
        note: n === 1 ? 'All four corners sit on your loop.' : 'Each has all four corners on your loop. Pick one to bring it forward.'
      };
    }
  }
}

// A tiny Byrne-style figure of one square: yellow body, red and blue sides.
function Chip({ active }: { active: boolean }) {
  return (
    <svg className="chip" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" fill={active ? 'var(--yellow)' : 'none'} />
      <path d="M3 3H21M3 21H21" stroke="var(--red)" strokeWidth="3" />
      <path d="M21 3V21M3 3V21" stroke="var(--blue)" strokeWidth="3" />
    </svg>
  );
}

interface ResultProps {
  status: Status;
  squares: Square[];
  lead: number;
  onLead: (i: number) => void;
  onClear: () => void;
  onSavePNG: () => void;
  onExportJSON: () => void;
}

export function Result({ status, squares, lead, onLead, onClear, onSavePNG, onExportJSON }: ResultProps) {
  const { head, note } = verdict(status);
  const found = status.kind === 'found';

  return (
    <section className="result" aria-labelledby="result-head">
      <div aria-live="polite">
        <h2 id="result-head" className="verdict">{head}</h2>
        <p className="note">{note}</p>
      </div>

      {found && squares.length > 1 && (
        <ol className="squares">
          {squares.map((s, i) => (
            <li key={s.id}>
              <button type="button" aria-pressed={i === lead} onClick={() => onLead(i)}>
                <Chip active={i === lead} />
                <span>Side {Math.round(s.side)}</span>
              </button>
            </li>
          ))}
        </ol>
      )}

      {found && squares[lead] && (
        <details className="corners">
          <summary>Where the corners are</summary>
          <p>{squares[lead].vertices.map(formatPoint).join(' · ')}</p>
        </details>
      )}

      <dl className="key">
        <div><dt><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" fill="var(--yellow)" /></svg></dt><dd>the square</dd></div>
        <div><dt><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 8H22" stroke="var(--red)" strokeWidth="4" /><path d="M2 16H22" stroke="var(--blue)" strokeWidth="4" /></svg></dt><dd>its sides, equal within 2%</dd></div>
        <div><dt><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6" fill="var(--ink)" /></svg></dt><dd>corners, on your loop within 5 px</dd></div>
      </dl>

      <div className="actions">
        <button type="button" className="primary" onClick={onClear} disabled={status.kind === 'empty'}>
          Clear and draw again
        </button>
        <span className="secondary">
          <button type="button" className="link" onClick={onSavePNG} disabled={!found}>Save the figure</button>
          <button type="button" className="link" onClick={onExportJSON} disabled={!found}>Export JSON</button>
        </span>
      </div>
    </section>
  );
}
