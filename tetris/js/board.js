class Board {
  constructor() {
    this.reset();
  }

  reset() {
    this.grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
  }

  isValidPosition(shape, offsetX, offsetY) {
    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (!shape[row][col]) continue;
        const boardX = offsetX + col;
        const boardY = offsetY + row;
        if (boardX < 0 || boardX >= COLS || boardY >= ROWS) return false;
        if (boardY >= 0 && this.grid[boardY][boardX]) return false;
      }
    }
    return true;
  }

  merge(piece) {
    const cells = piece.getCells();
    for (const { x, y } of cells) {
      if (y >= 0 && y < ROWS && x >= 0 && x < COLS) {
        this.grid[y][x] = piece.type;
      }
    }
  }

  getFullRows() {
    const fullRows = [];
    for (let y = 0; y < ROWS; y++) {
      if (this.grid[y].every(cell => cell !== 0)) fullRows.push(y);
    }
    return fullRows;
  }

  clearRows(rows) {
    for (const y of rows) {
      this.grid.splice(y, 1);
      this.grid.unshift(Array(COLS).fill(0));
    }
    return rows.length;
  }

  isSpawnBlocked(piece) {
    return !this.isValidPosition(piece.getShape(), piece.x, piece.y);
  }
}
