// farmer.js — Farmer Bram: patrols, chases, searches and corners Wattle.
// States: 'patrol' (strolls behind), 'chase' (spotted you, closing in),
// 'search' (lost you — sniffs around the haystacks), 'corner' (closing fast).
export class Farmer {
  constructor(groundY) {
    this.groundY = groundY;
    this.reset();
  }
  reset() {
    this.x = -40;
    this.y = this.groundY - 96;
    this.w = 52;
    this.h = 96;
    this.state = 'patrol';
    this.alert = 0; // 0..100 — full means he sprints
    this.speed = 2.6;
    this.walkPhase = 0;
    this.searchTimer = 0;
    this.shoutTimer = 0;
    this.caughtFlash = 0;
  }
  get feetY() { return this.y + this.h; }

  // Distance behind the turkey; negative means he caught up.
  gapTo(turkey) { return turkey.x - (this.x + this.w); }

  spot(sound) {
    if (this.state !== 'chase') {
      this.state = 'chase';
      if (sound) sound.spotted();
    }
    this.alert = Math.min(100, this.alert + 45);
  }
  loseTrail() {
    this.state = 'search';
    this.searchTimer = 240;
    this.alert = Math.max(20, this.alert - 40);
  }

  update(turkey, dt, baseSpeed, stageSpeed, hiding) {
    this.walkPhase += dt * 0.16;
    if (this.shoutTimer > 0) this.shoutTimer -= dt;
    if (this.caughtFlash > 0) this.caughtFlash -= dt;
    const gap = this.gapTo(turkey);
    if (this.state === 'chase') {
      // He runs faster than the turkey's cruise speed, but the turkey
      // pulls away while dashing or jumping cleanly.
      this.speed = stageSpeed + 0.55 + this.alert * 0.006;
      this.x += this.speed * dt;
      this.alert = Math.max(30, this.alert - 0.06 * dt);
      if (hiding) { this.loseTrail(); }
      else if (gap > 520) { this.state = 'patrol'; this.alert = 25; }
    } else if (this.state === 'search') {
      this.speed = stageSpeed * 0.55;
      this.x += this.speed * dt;
      this.searchTimer -= dt;
      if (this.searchTimer <= 0) { this.state = 'patrol'; this.alert = 15; }
      // Sniffing near a haystack where the turkey hides? He keeps looking.
      if (!hiding && gap < 260) this.spot(null);
    } else if (this.state === 'corner') {
      this.speed = stageSpeed + 1.4;
      this.x += this.speed * dt;
    } else {
      // patrol: keeps a menacing distance, never quite giving up.
      this.speed = baseSpeed * 0.92;
      this.x += this.speed * dt;
      if (gap < 200) this.spot(null);
      if (gap > 700) this.x += 1.2 * dt; // catches up slowly if you dawdle
    }
    // If he is very close, he corners: last warning before the grab.
    if (gap < 90 && this.state !== 'corner' && !hiding) {
      this.state = 'corner';
      if (this.shoutTimer <= 0) { this.shoutTimer = 120; }
    }
    if (this.x > turkey.x + 400) this.x = turkey.x + 400;
  }
}

Farmer.prototype.hitbox = function () {
  return { x: this.x + 8, y: this.y + 10, w: this.w - 16, h: this.h - 14 };
};
Farmer.prototype.catches = function (turkey) {
  if (turkey.hidden) return false;
  const a = this.hitbox();
  const b = turkey.hitbox();
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
};
Farmer.prototype.alertLabel = function () {
  if (this.state === 'chase') return 'CHASING!';
  if (this.state === 'corner') return 'CORNERED!';
  if (this.state === 'search') return 'SEARCHING…';
  return 'PATROLLING';
};
