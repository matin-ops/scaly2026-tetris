window.addEventListener('DOMContentLoaded', () => {
  const boardCanvas = document.getElementById('board-canvas');
  const nextCanvas = document.getElementById('next-canvas');
  const holdCanvas = document.getElementById('hold-canvas');

  const renderer = new Renderer(boardCanvas, nextCanvas, holdCanvas);
  const game = new Game(renderer);

  setupInput(game);

  document.getElementById('restart-btn').addEventListener('click', () => game.restart());

  game.start();
  requestAnimationFrame((t) => game.loop(t));
});
