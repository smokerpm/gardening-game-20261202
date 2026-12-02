// Sunpatch — every tuning number and colour in one place. The garden is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below
// depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** One in-game day lasts this long in real seconds while playing. */
export const DAY_SECONDS = 24;

/** Days in one season, and the three seasons of a game. */
export const DAYS_PER_SEASON = 10;
export const SEASONS = ['Spring', 'Summer', 'Autumn'];
export const TOTAL_DAYS = DAYS_PER_SEASON * SEASONS.length;

/** Energy a gardener wakes up with each day; every action spends 1. */
export const ENERGY_PER_DAY = 20;

/** Coins the gardener starts with. */
export const START_COINS = 30;

/** The four crops. growDays is watered days to ripen; season is the season the
 * crop loves (out of season it grows half as fast); sell is what a ripe harvest pays. */
export const CROPS = {
  radish:    { name: 'Radish',    seedCost: 2, growDays: 2, sell: 6,  season: 0, colour: '#e14b4b', leaf: '#3f9e4d' },
  tomato:    { name: 'Tomato',    seedCost: 4, growDays: 3, sell: 12, season: 1, colour: '#e23b2e', leaf: '#2f7d32' },
  sunflower: { name: 'Sunflower', seedCost: 6, growDays: 4, sell: 18, season: 1, colour: '#f7b500', leaf: '#3c8a3f' },
  pumpkin:   { name: 'Pumpkin',   seedCost: 8, growDays: 5, sell: 25, season: 2, colour: '#ef7d1a', leaf: '#2e6b2f' },
};
export const CROP_ORDER = ['radish', 'tomato', 'sunflower', 'pumpkin'];

/** Garden layout: 3 beds of 4 plots. */
export const GARDEN = { x: 248, y: 96, plotW: 238, plotH: 158, gapX: 18, gapY: 22, beds: 3, plotsPerBed: 4 };
/** Left panel holding the seed shop, harvest basket and buttons. */
export const PANEL = { x: 0, y: 64, w: 232, h: 656 };
/** Top bar holding coins, the season calendar and energy. */
export const TOPBAR = { h: 64 };

export const PALETTE = {
  skySpring: ['#bfe6f2', '#dff3d8'],
  skySummer: ['#a8dcf5', '#ffe9a8'],
  skyAutumn: ['#f2c48d', '#f7ddb0'],
  grass: '#7cbf5a',
  grassDark: '#68a94b',
  fence: '#a9805a',
  soilDry: '#8a5a34',
  soilWet: '#5d3a1e',
  soilEdge: '#6e4526',
  panel: '#fdf6e3',
  panelEdge: '#d9c48f',
  text: '#2c3a1e',
  muted: '#6b7a52',
  gold: '#c98a12',
  water: '#3fa7d6',
  red: '#c0392b',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'sunpatch.best';
