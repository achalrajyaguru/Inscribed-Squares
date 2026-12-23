# Inscribed Squares

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite)](https://vitejs.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![CI](https://github.com/achalrajyaguru/Inscribed-Squares/actions/workflows/ci.yml/badge.svg)](https://github.com/achalrajyaguru/Inscribed-Squares/actions/workflows/ci.yml)
[![Deploy](https://github.com/achalrajyaguru/Inscribed-Squares/actions/workflows/deploy.yml/badge.svg)](https://github.com/achalrajyaguru/Inscribed-Squares/actions/workflows/deploy.yml)

An interactive web application that explores the famous "Square Peg Problem" in computational geometry. Draw any closed curve and discover all possible squares that can be inscribed within it.

### **[Try the live demo](https://achalrajyaguru.github.io/Inscribed-Squares/)**

Works with a mouse, a finger or a pen. Draw a loop and lift; the squares appear on their own.

[![An ellipse drawn on the board with its one inscribed square found](docs/screenshot.png)](https://achalrajyaguru.github.io/Inscribed-Squares/)

## Features

- **Interactive Drawing**: Freehand drawing on a sheet of paper, with mouse, touch or pen
- **Square Detection**:
  - The loop closes automatically when you lift the pen
  - Finds inscribed squares with all four corners on the curve, in about a tenth of a second
- **Visual Results**:
  - Drawn the way Oliver Byrne printed Euclid in 1847: a yellow square with red and blue sides
  - When there are several squares, pick which one comes forward
  - Corner coordinates on request
- **Export Options**:
  - Save canvas as PNG
  - Export square data as JSON
- **How it works**: A short illustrated account below the board

## Getting Started

### Prerequisites

- Node.js >= 18.0.0 (LTS recommended)
- npm (comes with Node) or yarn/pnpm

### Quick Start

```bash
# Clone the repository
git clone https://github.com/achalrajyaguru/Inscribed-Squares.git

# Navigate to project
cd Inscribed-Squares

# Install dependencies
npm install

# Start development server
npm run dev
```

Visit `http://localhost:5173` in your browser

### Production Build

```bash
# Create optimized build
npm run build

# Preview production version
npm run preview
```

## How It Works

The Square Peg Problem (Toeplitz's conjecture) asks whether every continuous closed curve contains four points forming a square. While the general case remains unsolved, this app demonstrates a computational approach:

1. **Curve Sampling**: Converts freehand drawing into evenly-spaced points
2. **Square Detection**:
   - Tries potential square sides and diagonals
   - Projects vertices onto curve segments
   - Validates shape with customizable tolerances
3. **Spatial grid**: Curve segments are bucketed in a grid, so checking whether a corner lands on the curve only looks at nearby segments
4. **Deduplication**: The same square is found many times (from each side and diagonal), so squares whose size, centre and rotation match within 5% / 5° are merged

Visit the Theory tab in-app for detailed mathematical explanations.

## Testing

```bash
npm test        # 30 tests: geometry, the full pipeline and the canvas hook
npm run lint
```

CI lints, tests and builds every pull request. Every push to `main` deploys to GitHub Pages, and the deploy runs the tests first.

## Bugs fixed in the 2025 rework

Checking the app against shapes with known answers turned up several things that looked fine but weren't:

| Bug | What you saw | Fix |
|---|---|---|
| Resampling stepped by `length/(M-1)` around a closed loop | the last point duplicated the first and spacing was off | step by `length/M` |
| Diagonal search listed the corners out of order | it never found a square but doubled the run time | corners in order `p1, p3, p2, p4` |
| Dedupe matched to 0.01 px | an ellipse (one inscribed square) showed **26** | match within a tolerance |
| Mouse events only, fixed 800px canvas, tilted frame | nothing drew on phones, the page scrolled sideways, strokes landed off the pointer | pointer events with capture, responsive canvas, flat frame |
| Every corner checked against every segment | Generate froze the page for ~1.3 s | spatial grid, ~93 ms with identical results |
| Deploy workflow on a retired artifact action | pushes never reached the live site | current Pages actions |

## Documentation

Key folders:
- `src/geometry/` - Core geometric algorithms
- `src/components/` - React UI components
- `src/hooks/` - Custom React hooks for canvas/state
- `src/utils/` - Helper functions

## License

MIT

## Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## Contact

Feel free to open an issue for questions or suggestions.
