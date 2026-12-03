// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The five climbs of a game: the words grow, then the climbs lengthen (par = solver's shortest path). */
export const ROUNDS = [
  { length: 3, minPar: 3, maxPar: 4, swaps: 1 },
  { length: 4, minPar: 4, maxPar: 5, swaps: 1 },
  { length: 4, minPar: 5, maxPar: 6, swaps: 1 },
  { length: 4, minPar: 5, maxPar: 7, swaps: 1 },
  { length: 4, minPar: 6, maxPar: 8, swaps: 1 },
];

/** Wrong words crack the rung you stand on; this many cracks end the climb. */
export const MAX_CRACKS = 3;

export const SCORE = {
  rung: 40, // each valid word you climb to
  summit: 100, // reaching the target word
  underParPerStep: 25, // bonus per step you finish under par
  star: 50, // per star earned on a climb
  hintCost: 15, // a hint reveals one letter of the solver's next word
};

export const PALETTE = {
  skyTop: '#241a52',
  skyMid: '#5b2a6e',
  skyLow: '#c65d3f',
  horizon: '#f2a65a',
  mountainFar: '#3a2560',
  mountainNear: '#2a1a47',
  cliff: '#4a2c20',
  wood: '#8a5a33',
  woodDark: '#6e4525',
  rope: '#d9b380',
  tile: '#f7ead2',
  tileEdge: '#d8bd8f',
  tileText: '#33241a',
  gold: '#ffc93c',
  goldText: '#5c3d05',
  good: '#7bc96f',
  bad: '#e5534b',
  panel: '#2e2157',
  panelEdge: '#57468f',
  text: '#fdf6e9',
  muted: '#cbb8e8',
  accent: '#ff8c42',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'rung-rush.best';
