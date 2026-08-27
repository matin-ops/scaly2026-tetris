const COLS = 10;
const ROWS = 20;
const CELL_SIZE = 30;

const LOCK_DELAY = 500;
const MAX_LOCK_RESETS = 15;

const LINE_SCORES = { 1: 100, 2: 300, 3: 500, 4: 800 };
const SOFT_DROP_SCORE = 1;
const HARD_DROP_SCORE = 2;
const LINES_PER_LEVEL = 10;

function getDropInterval(level) {
  const table = [1000, 850, 700, 600, 500, 450, 400, 350, 300, 250, 220, 190, 160, 140, 120, 100];
  return table[Math.min(level - 1, table.length - 1)];
}

const STATES = { READY: 'READY', RUNNING: 'RUNNING', PAUSED: 'PAUSED', GAME_OVER: 'GAME_OVER' };

const THEME_COLORS = {
  dark: {
    boardBg: '#12121c',
    gridLine: 'rgba(255,255,255,0.05)',
    cellBorder: 'rgba(255,255,255,0.15)',
    flash: '#ffffff',
  },
  light: {
    boardBg: '#f4f6fb',
    gridLine: 'rgba(0,0,0,0.06)',
    cellBorder: 'rgba(0,0,0,0.25)',
    flash: '#2a2a3a',
  },
};
