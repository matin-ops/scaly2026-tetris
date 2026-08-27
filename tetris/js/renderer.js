class Renderer {
  constructor(boardCanvas, nextCanvas, holdCanvas) {
    this.boardCtx = boardCanvas.getContext('2d');
    this.nextCtx = nextCanvas.getContext('2d');
    this.holdCtx = holdCanvas.getContext('2d');

    boardCanvas.width = COLS * CELL_SIZE;
    boardCanvas.height = ROWS * CELL_SIZE;
    nextCanvas.width = 4 * CELL_SIZE;
    nextCanvas.height = 3 * 4 * CELL_SIZE;
    holdCanvas.width = 4 * CELL_SIZE;
    holdCanvas.height = 4 * CELL_SIZE;

    this.theme = 'dark';
  }

  setTheme(theme) {
    this.theme = theme;
  }

  drawCell(ctx, x, y, color, alpha = 1) {
    const px = x * CELL_SIZE;
    const py = y * CELL_SIZE;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fillRect(px + 1, py + 1, CELL_SIZE - 2, CELL_SIZE - 2);
    ctx.strokeStyle = THEME_COLORS[this.theme].cellBorder;
    ctx.lineWidth = 1;
    ctx.strokeRect(px + 1, py + 1, CELL_SIZE - 2, CELL_SIZE - 2);
    ctx.globalAlpha = 1;
  }

  drawGrid() {
    const ctx = this.boardCtx;
    ctx.strokeStyle = THEME_COLORS[this.theme].gridLine;
    ctx.lineWidth = 1;
    for (let x = 0; x <= COLS; x++) {
      ctx.beginPath();
      ctx.moveTo(x * CELL_SIZE, 0);
      ctx.lineTo(x * CELL_SIZE, ROWS * CELL_SIZE);
      ctx.stroke();
    }
    for (let y = 0; y <= ROWS; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * CELL_SIZE);
      ctx.lineTo(COLS * CELL_SIZE, y * CELL_SIZE);
      ctx.stroke();
    }
  }

  drawBoard(board, flashRows = [], flashAlpha = 1) {
    const ctx = this.boardCtx;
    ctx.clearRect(0, 0, COLS * CELL_SIZE, ROWS * CELL_SIZE);
    ctx.fillStyle = THEME_COLORS[this.theme].boardBg;
    ctx.fillRect(0, 0, COLS * CELL_SIZE, ROWS * CELL_SIZE);

    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const cell = board.grid[y][x];
        if (cell) this.drawCell(ctx, x, y, COLORS[cell]);
      }
    }

    if (flashRows.length) {
      ctx.globalAlpha = flashAlpha;
      ctx.fillStyle = THEME_COLORS[this.theme].flash;
      for (const y of flashRows) {
        ctx.fillRect(0, y * CELL_SIZE, COLS * CELL_SIZE, CELL_SIZE);
      }
      ctx.globalAlpha = 1;
    }

    this.drawGrid();
  }

  drawPiece(piece) {
    const cells = piece.getCells();
    for (const { x, y } of cells) {
      if (y >= 0) this.drawCell(this.boardCtx, x, y, COLORS[piece.type]);
    }
  }

  drawGhost(piece, ghostY) {
    const cells = piece.getCells(piece.getShape(), piece.x, ghostY);
    for (const { x, y } of cells) {
      if (y >= 0) this.drawCell(this.boardCtx, x, y, COLORS[piece.type], 0.25);
    }
  }

  drawPreviewPiece(ctx, type, offsetYCells = 0) {
    ctx.clearRect(0, offsetYCells * CELL_SIZE, 4 * CELL_SIZE, 4 * CELL_SIZE);
    if (!type) return;
    const shape = SHAPES[type][0];
    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col]) {
          this.drawCell(ctx, col, row + offsetYCells, COLORS[type]);
        }
      }
    }
  }

  drawNextQueue(queue) {
    const ctx = this.nextCtx;
    ctx.clearRect(0, 0, this.nextCtx.canvas.width, this.nextCtx.canvas.height);
    queue.slice(0, 3).forEach((type, i) => this.drawPreviewPiece(ctx, type, i * 4));
  }

  drawHold(type, canHold) {
    const ctx = this.holdCtx;
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.globalAlpha = canHold ? 1 : 0.35;
    this.drawPreviewPiece(ctx, type);
    ctx.globalAlpha = 1;
  }
}
