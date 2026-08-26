class SoundManager {
  constructor() {
    this.ctx = null;
  }

  ensureContext() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  beep(frequency, duration, type = 'square', gain = 0.15) {
    const ctx = this.ensureContext();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gainNode.gain.setValueAtTime(gain, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + duration);
  }

  move() {
    this.beep(220, 0.05, 'square', 0.08);
  }

  rotate() {
    this.beep(330, 0.06, 'square', 0.1);
  }

  hardDrop() {
    this.beep(120, 0.12, 'sawtooth', 0.15);
  }

  lineClear() {
    this.beep(440, 0.15, 'triangle', 0.18);
  }

  tetris() {
    this.ensureContext();
    [523, 659, 784, 1047].forEach((freq, i) => {
      setTimeout(() => this.beep(freq, 0.18, 'triangle', 0.18), i * 70);
    });
  }

  levelUp() {
    this.ensureContext();
    [392, 523].forEach((freq, i) => {
      setTimeout(() => this.beep(freq, 0.15, 'sine', 0.15), i * 90);
    });
  }

  gameOver() {
    this.ensureContext();
    [392, 330, 262].forEach((freq, i) => {
      setTimeout(() => this.beep(freq, 0.3, 'sawtooth', 0.15), i * 150);
    });
  }
}
