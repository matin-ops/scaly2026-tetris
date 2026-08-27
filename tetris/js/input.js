function setupInput(game) {
  const preventDefaultKeys = new Set([
    'ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Space', 'KeyC',
    'ShiftLeft', 'ShiftRight', 'KeyP', 'Enter',
  ]);

  document.addEventListener('keydown', (e) => {
    if (preventDefaultKeys.has(e.code)) e.preventDefault();

    if (e.code === 'Enter' && game.state === STATES.GAME_OVER) {
      game.restart();
      return;
    }

    if (e.code === 'KeyP') {
      game.togglePause();
      return;
    }

    if (e.code === 'KeyG') {
      game.toggleGhost();
      return;
    }

    if (game.state !== STATES.RUNNING) return;

    switch (e.code) {
      case 'ArrowLeft':
        game.tryMove(-1, 0);
        break;
      case 'ArrowRight':
        game.tryMove(1, 0);
        break;
      case 'ArrowDown':
        game.startSoftDrop();
        break;
      case 'ArrowUp':
        game.tryRotate(1);
        break;
      case 'Space':
        if (!e.repeat) game.hardDrop();
        break;
      case 'KeyC':
      case 'ShiftLeft':
      case 'ShiftRight':
        if (!e.repeat) game.holdPiece();
        break;
    }
  });

  document.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowDown') game.stopSoftDrop();
  });
}
