class Game {
  constructor(renderer) {
    this.renderer = renderer;
    this.board = new Board();
    this.queue = [];
    this.current = null;
    this.heldType = null;
    this.canHold = true;
    this.score = 0;
    this.level = 1;
    this.linesCleared = 0;
    this.state = STATES.READY;
    this.dropCounter = 0;
    this.dropInterval = getDropInterval(1);
    this.lockTimer = 0;
    this.lockResets = 0;
    this.softDropping = false;
    this.lastTime = 0;
    this.flashRows = [];
    this.flashTimer = 0;
    this.flashDuration = 300;
    this.pendingClear = false;
    this.sound = new SoundManager();
    this.highScore = Number(localStorage.getItem('tetris-highscore')) || 0;
    this.isNewHighScore = false;
    this.ghostEnabled = localStorage.getItem('tetris-ghost') !== 'false';
  }

  toggleGhost() {
    this.ghostEnabled = !this.ghostEnabled;
    localStorage.setItem('tetris-ghost', this.ghostEnabled);
  }

  generateBag() {
    const bag = [...PIECE_TYPES];
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    return bag;
  }

  fillQueue() {
    while (this.queue.length < 7) this.queue.push(...this.generateBag());
  }

  nextType() {
    this.fillQueue();
    return this.queue.shift();
  }

  spawnPiece(type) {
    const t = type || this.nextType();
    this.current = new Piece(t);
    this.dropCounter = 0;
    this.lockTimer = 0;
    this.lockResets = 0;
    if (this.board.isSpawnBlocked(this.current)) {
      this.gameOver();
    }
  }

  start() {
    this.board.reset();
    this.score = 0;
    this.level = 1;
    this.linesCleared = 0;
    this.heldType = null;
    this.canHold = true;
    this.queue = [];
    this.fillQueue();
    this.dropInterval = getDropInterval(1);
    this.flashRows = [];
    this.pendingClear = false;
    this.isNewHighScore = false;
    document.getElementById('new-highscore-hint').classList.add('hidden');
    this.state = STATES.RUNNING;
    this.spawnPiece();
    this.updateUI();
    document.getElementById('gameover-overlay').classList.add('hidden');
    document.getElementById('pause-overlay').classList.add('hidden');
  }

  restart() {
    this.start();
  }

  togglePause() {
    if (this.state === STATES.RUNNING) {
      this.state = STATES.PAUSED;
      document.getElementById('pause-overlay').classList.remove('hidden');
    } else if (this.state === STATES.PAUSED) {
      this.state = STATES.RUNNING;
      document.getElementById('pause-overlay').classList.add('hidden');
    }
  }

  gameOver() {
    this.state = STATES.GAME_OVER;
    if (this.score > this.highScore) {
      this.highScore = this.score;
      this.isNewHighScore = true;
      localStorage.setItem('tetris-highscore', this.highScore);
    }
    document.getElementById('final-score').textContent = this.score;
    document.getElementById('final-highscore').textContent = this.highScore;
    document.getElementById('new-highscore-hint').classList.toggle('hidden', !this.isNewHighScore);
    document.getElementById('gameover-overlay').classList.remove('hidden');
    this.sound.gameOver();
  }

  canMove(dx, dy, rotationState = this.current.rotationState) {
    const shape = this.current.getShape(rotationState);
    return this.board.isValidPosition(shape, this.current.x + dx, this.current.y + dy);
  }

  tryMove(dx, dy) {
    if (!this.current) return false;
    if (this.canMove(dx, dy)) {
      this.current.x += dx;
      this.current.y += dy;
      this.onSuccessfulMove();
      if (dx !== 0) this.sound.move();
      return true;
    }
    return false;
  }

  tryRotate(dir) {
    if (!this.current || this.current.type === 'O') return false;
    const newState = (this.current.rotationState + dir + 4) % 4;
    const shape = this.current.getShape(newState);
    for (const [ox, oy] of WALL_KICK_OFFSETS) {
      if (this.board.isValidPosition(shape, this.current.x + ox, this.current.y + oy)) {
        this.current.rotationState = newState;
        this.current.x += ox;
        this.current.y += oy;
        this.onSuccessfulMove();
        this.sound.rotate();
        return true;
      }
    }
    return false;
  }

  onSuccessfulMove() {
    if (!this.canMove(0, 1) && this.lockResets < MAX_LOCK_RESETS) {
      this.lockTimer = 0;
      this.lockResets++;
    }
  }

  getGhostY() {
    let ghostY = this.current.y;
    while (this.board.isValidPosition(this.current.getShape(), this.current.x, ghostY + 1)) {
      ghostY++;
    }
    return ghostY;
  }

  startSoftDrop() {
    this.softDropping = true;
  }

  stopSoftDrop() {
    this.softDropping = false;
  }

  hardDrop() {
    if (!this.current) return;
    const ghostY = this.getGhostY();
    this.score += (ghostY - this.current.y) * HARD_DROP_SCORE;
    this.current.y = ghostY;
    this.sound.hardDrop();
    this.lockPiece();
    this.updateUI();
  }

  holdPiece() {
    if (!this.canHold || !this.current) return;
    const currentType = this.current.type;
    if (this.heldType === null) {
      this.heldType = currentType;
      this.spawnPiece();
    } else {
      const swap = this.heldType;
      this.heldType = currentType;
      this.spawnPiece(swap);
    }
    this.canHold = false;
  }

  lockPiece() {
    this.board.merge(this.current);
    const fullRows = this.board.getFullRows();
    this.canHold = true;
    if (fullRows.length) {
      this.flashRows = fullRows;
      this.flashTimer = this.flashDuration;
      this.pendingClear = true;
      this.current = null;
    } else {
      this.spawnPiece();
    }
  }

  finishClear() {
    const count = this.board.clearRows(this.flashRows);
    const previousLevel = this.level;
    this.linesCleared += count;
    this.score += (LINE_SCORES[count] || 0) * this.level;
    this.level = Math.floor(this.linesCleared / LINES_PER_LEVEL) + 1;
    this.dropInterval = getDropInterval(this.level);
    this.flashRows = [];
    this.pendingClear = false;
    if (count === 4) {
      this.sound.tetris();
    } else if (count > 0) {
      this.sound.lineClear();
    }
    if (this.level > previousLevel) this.sound.levelUp();
    this.spawnPiece();
    this.updateUI();
  }

  update(delta) {
    if (this.pendingClear) {
      this.flashTimer -= delta;
      if (this.flashTimer <= 0) this.finishClear();
      return;
    }
    if (!this.current) return;

    const interval = this.softDropping ? Math.max(this.dropInterval / 15, 25) : this.dropInterval;
    this.dropCounter += delta;

    if (this.dropCounter > interval) {
      this.dropCounter = 0;
      if (this.canMove(0, 1)) {
        this.current.y += 1;
        if (this.softDropping) this.score += SOFT_DROP_SCORE;
        this.lockTimer = 0;
      }
    }

    if (!this.canMove(0, 1)) {
      this.lockTimer += delta;
      if (this.lockTimer > LOCK_DELAY) {
        this.lockTimer = 0;
        this.lockPiece();
      }
    } else {
      this.lockTimer = 0;
    }
  }

  render() {
    const flashAlpha = this.pendingClear ? Math.max(this.flashTimer / this.flashDuration, 0) : 1;
    this.renderer.drawBoard(this.board, this.flashRows, flashAlpha);
    if (this.current && !this.pendingClear) {
      const ghostY = this.getGhostY();
      if (this.ghostEnabled && ghostY !== this.current.y) this.renderer.drawGhost(this.current, ghostY);
      this.renderer.drawPiece(this.current);
    }
    this.renderer.drawNextQueue(this.queue);
    this.renderer.drawHold(this.heldType, this.canHold);
  }

  updateUI() {
    document.getElementById('score-display').textContent = this.score;
    document.getElementById('highscore-display').textContent = this.highScore;
    document.getElementById('level-display').textContent = this.level;
    document.getElementById('lines-display').textContent = this.linesCleared;
  }

  loop(timestamp) {
    const delta = this.lastTime ? timestamp - this.lastTime : 0;
    this.lastTime = timestamp;
    if (this.state === STATES.RUNNING) {
      this.update(delta);
    }
    this.render();
    requestAnimationFrame((t) => this.loop(t));
  }
}
