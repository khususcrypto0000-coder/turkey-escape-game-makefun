// turkey.js — Wattle the turkey: movement, jumping, dashing and hiding.
// The turkey runs left-to-right; x is fixed-ish on screen, the world scrolls.
export class Turkey {
  constructor(groundY) {
    this.groundY = groundY;
    this.reset();
  }
  reset() {
    this.x = 150;
    this.y = this.groundY - 58;
    this.w = 56;
    this.h = 58;
    this.vy = 0;
    this.onGround = true;
    this.hidden = false;
    this.hideTimer = 0;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.invuln = 0;
    this.runPhase = 0;
    this.flapPhase = 0;
    this.facing = 1;
  }
  get feetY() { return this.y + this.h; }
  get jumping() { return !this.onGround; }

  jump(sound) {
    if (this.hidden) return;
    if (this.onGround) {
      this.vy = -11.5;
      this.onGround = false;
      this.flapPhase = 0;
      if (sound) sound.jump();
    }
  }
  dash(sound) {
    if (this.dashCooldown > 0 || this.hidden) return false;
    this.dashTimer = 14;
    this.dashCooldown = 90;
    this.invuln = Math.max(this.invuln, 10);
    if (sound) sound.dash();
    return true;
  }
  hide() {
    if (!this.onGround || this.hidden) return false;
    this.hidden = true;
    this.hideTimer = 150; // up to ~2.5 s in the hay
    return true;
  }
  unhide() { this.hidden = false; this.hideTimer = 0; }

  update(input, dt, speed) {
    // Horizontal nudging with arrow keys / A-D (small range, world scrolls).
    const left = input.left ? -1 : 0;
    const right = input.right ? 1 : 0;
    this.x += (left + right) * 2.2 * dt;
    if (this.x < 60) this.x = 60;
    if (this.x > 420) this.x = 420;
    if (this.hidden) {
      this.hideTimer -= dt;
      if (this.hideTimer <= 0) this.unhide();
      return;
    }
    if (this.dashTimer > 0) this.dashTimer -= dt;
    if (this.dashCooldown > 0) this.dashCooldown -= dt;
    if (this.invuln > 0) this.invuln -= dt;
    // Gravity and landing.
    this.vy += 0.62 * dt;
    this.y += this.vy * dt;
    if (this.feetY >= this.groundY) {
      this.y = this.groundY - this.h;
      this.vy = 0;
      this.onGround = true;
    } else {
      this.onGround = false;
    }
    this.runPhase += dt * (0.22 + speed * 0.02);
    if (!this.onGround) this.flapPhase += dt * 0.35;
  }

  // Shrunken hitbox so near-misses feel fair.
  hitbox() {
    return {
      x: this.x + 8,
      y: this.y + 8,
      w: this.w - 16,
      h: this.h - 12,
    };
  }
  // Is the turkey currently inside a haystack (used for hiding checks)?
  overlapsHay(hay) {
    const b = this.hitbox();
    return b.x < hay.x + hay.w && b.x + b.w > hay.x && b.y < hay.y + hay.h && b.y + b.h > hay.y;
  }
}
