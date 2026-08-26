class Piece {
  constructor(type) {
    this.type = type;
    this.rotationState = SPAWN_ROTATION;
    this.x = type === 'O' ? 3 : 3;
    this.y = -1;
  }

  getShape(rotationState = this.rotationState) {
    return SHAPES[this.type][((rotationState % 4) + 4) % 4];
  }

  getCells(shape = this.getShape(), offsetX = this.x, offsetY = this.y) {
    const cells = [];
    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col]) {
          cells.push({ x: offsetX + col, y: offsetY + row });
        }
      }
    }
    return cells;
  }

  clone() {
    const copy = new Piece(this.type);
    copy.rotationState = this.rotationState;
    copy.x = this.x;
    copy.y = this.y;
    return copy;
  }
}
