const THEME_KEY = 'tetris-theme';

window.addEventListener('DOMContentLoaded', () => {
  const boardCanvas = document.getElementById('board-canvas');
  const nextCanvas = document.getElementById('next-canvas');
  const holdCanvas = document.getElementById('hold-canvas');
  const themeToggleBtn = document.getElementById('theme-toggle-btn');

  const renderer = new Renderer(boardCanvas, nextCanvas, holdCanvas);
  const game = new Game(renderer);

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    renderer.setTheme(theme);
    themeToggleBtn.textContent = theme === 'light' ? '☀️' : '🌙';
  }

  applyTheme(localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark');

  themeToggleBtn.addEventListener('click', () => {
    const nextTheme = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    localStorage.setItem(THEME_KEY, nextTheme);
    applyTheme(nextTheme);
  });

  setupInput(game);

  document.getElementById('restart-btn').addEventListener('click', () => game.restart());

  game.start();
  requestAnimationFrame((t) => game.loop(t));
});
