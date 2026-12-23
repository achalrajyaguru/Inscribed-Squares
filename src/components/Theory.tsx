// The account below the board. Byrne's trick was to replace symbols with
// coloured shapes, so the two constructions are drawn rather than written.

function SideFigure() {
  return (
    <svg viewBox="0 0 200 150" role="img" aria-label="Two points on the curve taken as one side; the other two corners are found by turning that side a quarter turn.">
      <path d="M20 120 C40 30, 150 10, 185 70 S120 150, 20 120Z" fill="none" stroke="var(--ink)" strokeWidth="2" />
      {/* p1 (57,110) to p2 (122,101) turned a quarter turn is (-9,-65), giving (113,36) and (48,45). */}
      <polygon points="57,110 122,101 113,36 48,45" fill="var(--yellow)" />
      <path d="M57 110 L122 101" stroke="var(--red)" strokeWidth="5" />
      <circle cx="57" cy="110" r="4.5" fill="var(--ink)" />
      <circle cx="122" cy="101" r="4.5" fill="var(--ink)" />
      <circle cx="48" cy="45" r="5" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2" />
      <circle cx="113" cy="36" r="5" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2" />
    </svg>
  );
}

function DiagonalFigure() {
  return (
    <svg viewBox="0 0 200 150" role="img" aria-label="Two points on the curve taken as opposite corners; the other two corners are found by turning the diagonal a quarter turn about its middle.">
      <path d="M20 120 C40 30, 150 10, 185 70 S120 150, 20 120Z" fill="none" stroke="var(--ink)" strokeWidth="2" />
      <polygon points="100,28 152,80 100,132 48,80" fill="var(--yellow)" />
      <path d="M48 80 L152 80" stroke="var(--blue)" strokeWidth="5" />
      <circle cx="48" cy="80" r="4.5" fill="var(--ink)" />
      <circle cx="152" cy="80" r="4.5" fill="var(--ink)" />
      <circle cx="100" cy="28" r="5" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2" />
      <circle cx="100" cy="132" r="5" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2" />
    </svg>
  );
}

export function Theory() {
  return (
    <article className="theory" id="theory" aria-labelledby="theory-head">
      <p className="kicker">The problem, and how the search works</p>
      <h2 id="theory-head">A question from 1911 that is still open</h2>

      <p className="lede">
        Otto Toeplitz asked in 1911 whether every closed loop drawn in the plane, however wiggly, passes through
        the four corners of some square. It has been proved for convex loops, for smooth loops and for polygons.
        For an arbitrary continuous loop, nobody knows.
      </p>
      <p>
        A loop drawn on a screen is a polygon, so the answer here is always yes in principle. The work is in
        finding the square.
      </p>

      <h3><span>I.</span> Smooth the drawing</h3>
      <p>
        Your stroke is resampled into 300 points spaced evenly along its length, so a slow, careful stretch of
        line doesn't count for more than a quick one.
      </p>

      <h3><span>II.</span> Try every pair of points two ways</h3>
      <div className="figures">
        <figure>
          <SideFigure />
          <figcaption>As a <b className="red">side</b>: turn it a quarter turn to place the other two corners.</figcaption>
        </figure>
        <figure>
          <DiagonalFigure />
          <figcaption>As a <b className="blue">diagonal</b>: turn it about its middle to place the other two.</figcaption>
        </figure>
      </div>
      <p>
        Either way gives two candidate corners, the hollow circles. If both land on the loop, there may be a square.
      </p>

      <h3><span>III.</span> Check it really is a square</h3>
      <p>
        Both new corners have to sit within 5 px of the loop, all four sides within 2% of each other, and every
        angle within 2° of a right angle. Checking a corner against the loop only looks at the few segments
        nearby, using a grid laid over the drawing; that's what keeps the whole search to about a tenth of a second.
      </p>

      <h3><span>IV.</span> Count each square once</h3>
      <p>
        The same square turns up many times, once from each side and each diagonal. Squares whose size and centre
        agree within 5% and whose rotation agrees within 5° are merged, and what's left is sorted largest first.
      </p>

      <h3 className="refs-head">Further reading</h3>
      <ul className="refs">
        <li>Benjamin Matschke, “A survey on the square peg problem,” <i>Notices of the AMS</i> 61, no. 4 (2014): 346–352.</li>
        <li>Joshua Evan Greene and Andrew Lobb, “The rectangular peg problem,” <i>Annals of Mathematics</i> 194, no. 2 (2021): 509–517.</li>
        <li>Oliver Byrne, <i>The First Six Books of the Elements of Euclid</i> (London: William Pickering, 1847), whose coloured figures this page borrows from.</li>
      </ul>
    </article>
  );
}
