// input.js — keyboard + mouse input for Wattle's Great Escape.
// Arrow keys / WASD to nudge, Space / Up / W to jump, Shift to dash,
// H or Down to hide in a haystack, Enter to start / restart, M to mute.
export class Input {
  constructor(canvas) {
    this.left = false;
    this.right = false;
    this.jumpQueued = false;
    this.dashQueued = false;
    this.hideQueued = false;
    this.startQueued = false;
    this.muteQueued = false;
    this.keys = new Set();
    this.canvas = canvas;
    this.onCanvasTap = null;
    this.onButton = null; // (action) => void, set by main.js for menu buttons
    window.addEventListener('keydown', (e) => this.keyDown(e));
    window.addEventListener('keyup', (e) => this.keyUp(e));
    canvas.addEventListener('mousedown', (e) => this.canvasDown(e));
    canvas.addEventListener('touchstart', (e) => { e.preventDefault(); this.canvasDown(e); }, { passive: false });
  }
  keyDown(e) {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) e.preventDefault();
    if (e.repeat) return;
    this.keys.add(e.key);
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') this.left = true;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') this.right = true;
    if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') this.jumpQueued = true;
    if (e.key === 'Shift') this.dashQueued = true;
    if (e.key === 'h' || e.key === 'H' || e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') this.hideQueued = true;
    if (e.key === 'Enter') this.startQueued = true;
    if (e.key === 'm' || e.key === 'M') this.muteQueued = true;
  }
  keyUp(e) {
    this.keys.delete(e.key);
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') this.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') this.right = false;
  }
  canvasDown(e) {
    if (this.onCanvasTap) this.onCanvasTap(e);
  }
  consumeJump() { const v = this.jumpQueued; this.jumpQueued = false; return v; }
  consumeDash() { const v = this.dashQueued; this.dashQueued = false; return v; }
  consumeHide() { const v = this.hideQueued; this.hideQueued = false; return v; }
  consumeStart() { const v = this.startQueued; this.startQueued = false; return v; }
  consumeMute() { const v = this.muteQueued; this.muteQueued = false; return v; }
  // Mouse position inside the canvas, for clickable menu buttons.
  canvasPos(e) {
    const rect = this.canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * (this.canvas.width / rect.width),
      y: (clientY - rect.top) * (this.canvas.height / rect.height),
    };
  }
}
