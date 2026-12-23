import { Board } from './components/Board';
import { Theory } from './components/Theory';
import './styles.css';

function App() {
  return (
    <div className="page">
      <header className="masthead">
        <span className="title">Inscribed Squares</span>
        <nav>
          <a href="#theory">How it works</a>
          <a href="https://github.com/achalrajyaguru/Inscribed-Squares">Source</a>
        </nav>
      </header>

      <main className="sheet">
        <div className="intro">
          <p className="kicker">Problem I &nbsp;·&nbsp; Toeplitz, 1911</p>
          <h1>Draw any closed loop. <em>Somewhere on it,</em> four points make a square.</h1>
          <p className="lede">No one has proved this holds for every curve. Draw one on the paper and the search will find its squares.</p>
        </div>
        <Board />
      </main>

      <Theory />

      <footer className="colophon">
        <p>
          Made by <a href="https://achalrajyaguru.github.io">Achal Rajyaguru</a>
          <span aria-hidden="true"> · </span>
          <a href="https://linkedin.com/in/achalrajyaguru">LinkedIn</a>
          <span aria-hidden="true"> · </span>
          <a href="https://github.com/achalrajyaguru/Inscribed-Squares">Source on GitHub</a>
        </p>
        <p className="small">Set in Libre Caslon. Colours after Oliver Byrne’s Euclid, 1847.</p>
      </footer>
    </div>
  );
}

export default App;
