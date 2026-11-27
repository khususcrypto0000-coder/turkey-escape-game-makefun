// main.js — Wattle's Great Escape: game loop, states, spawning, collisions.
// States: title -> play -> caught | escaped. Restart any time with Enter.
import { SoundEngine } from './audio.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { Input } from './input.js';
import { STAGES, TOTAL_DISTANCE, stageFor, OBSTACLE_DEFS, randomSpawnKind, spawnGapFor } from './levels.js';
import {
  W, H, GROUND_Y,
  drawBackground, drawTurkey, drawFarmer, drawObstacle, drawHUD,
  drawTitle, drawCaught, drawEscaped,
} from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const sound = new SoundEngine();
const input = new Input(canvas);

const TIPS = [
  'Tip: dash (SHIFT) right through a knife — you are briefly invincible.',
  'Tip: hide in a haystack (H) when the farmer is searching.',
  'Tip: jumping a fence cleanly makes the farmer fall behind.',
  'Tip: golden corn is worth 150 — grab it, but mind the oven.',
  'Tip: a feather restores a heart. They float just above the ground.',
];

const state = {
  mode: 'title', // title | play | caught | escaped
  score: 0,
  distance: 0,
  lives: 3,
  best: 0,
  corn: 0,
  dashes: 0,
  hides: 0,
  scrollX: 0,
  speed: 0,
  spawnIn: 500,
  obstacles: [],
  knives: [],
  particles: [],
  shake: 0,
  hint: '',
  hintTimer: 0,
  tip: TIPS[0],
  time: 0,
  hover: { x: -1, y: -1 },
  buttons: {},
};
try { state.best = Number(localStorage.getItem('wattle-best') || 0) || 0; } catch (e) { state.best = 0; }

const turkey = new Turkey(GROUND_Y);
const farmer = new Farmer(GROUND_Y);

function saveBest() {
  if (state.score > state.best) {
    state.best = state.score;
    try { localStorage.setItem('wattle-best', String(state.best)); } catch (e) {}
  }
}
function setHint(text, frames) {
  state.hint = text;
  state.hintTimer = frames || 180;
}
function burst(x, y, color, n) {
  for (let i = 0; i < (n || 10); i++) {
    state.particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 6,
      vy: -Math.random() * 5 - 1,
      life: 30 + Math.random() * 20,
      color,
    });
  }
}
function startRun() {
  state.mode = 'play';
  state.score = 0;
  state.distance = 0;
  state.lives = 3;
  state.corn = 0;
  state.dashes = 0;
  state.hides = 0;
  state.scrollX = 0;
  state.obstacles = [];
  state.knives = [];
  state.particles = [];
  state.shake = 0;
  state.spawnIn = 420;
  turkey.reset();
  farmer.reset();
  farmer.x = -80;
  setHint('RUN! The farmer is coming!', 200);
  sound.ensure();
  sound.startMusic();
  sound.gobble();
}
function endCaught() {
  state.mode = 'caught';
  state.tip = TIPS[Math.floor(Math.random() * TIPS.length)];
  saveBest();
  sound.stopMusic();
  sound.caught();
}
function endEscaped() {
  state.mode = 'escaped';
  saveBest();
  sound.stopMusic();
  sound.escaped();
}

// --- spawning, collisions and the frame loop (appended to main.js) ---
function spawnObstacle() {
  const info = stageFor(state.distance);
  const kind = randomSpawnKind(info.stage, Math.random);
  const def = OBSTACLE_DEFS[kind];
  const y = kind === 'puddle' ? GROUND_Y - def.h : GROUND_Y - def.h;
  state.obstacles.push({ kind, x: W + 40, y, w: def.w, h: def.h, passed: false, hit: false });
  state.spawnIn = spawnGapFor(info.stage, Math.random);
}
function spawnKnife() {
  state.knives.push({ x: turkey.x + 120 + Math.random() * 200, y: -30, vy: 6 + Math.random() * 2, rot: Math.random() * 3 });
}
function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
function hurtTurkey(kind) {
  if (turkey.invuln > 0) return;
  state.lives -= 1;
  turkey.invuln = 90;
  state.shake = 12;
  sound.hurt();
  burst(turkey.x + 28, turkey.y + 20, '#ff5a4e', 14);
  farmer.spot(sound);
  if (state.lives <= 0) endCaught();
  else setHint(kind === 'oven' ? 'OUCH — the oven burns!' : 'OUCH — that hurt! ' + state.lives + ' heart(s) left', 150);
}
function updatePlay(dt) {
  const info = stageFor(state.distance);
  const stage = info.stage;
  state.speed = stage.speed + Math.min(1.2, state.distance / 1500);
  state.distance += (state.speed * dt) / 10;
  state.scrollX += state.speed * dt;
  state.score += Math.floor(state.speed * dt * 0.6);
  if (state.hintTimer > 0) { state.hintTimer -= dt; if (state.hintTimer <= 0) state.hint = ''; }
  if (state.shake > 0) state.shake -= dt * 0.5;
  // Stage change announcement
  if (state.distance > 0 && Math.floor(state.distance) % 600 === 0 && state.distance < TOTAL_DISTANCE) {
    // (announcement handled by stage name in HUD; keep it simple)
  }
  if (input.consumeJump()) turkey.jump(sound);
  if (input.consumeDash() && turkey.dash(sound)) state.dashes++;
  if (input.consumeHide()) {
    const hay = state.obstacles.find((o) => o.kind === 'hay' && turkey.overlapsHay(o));
    if (hay) { turkey.hide(); state.hides++; sound.flap(); setHint('Hidden in the hay… shhh!', 140); farmer.loseTrail(); }
    else setHint('No haystack here — find one to hide!', 120);
  }
  turkey.update(input, dt, state.speed);
  farmer.update(turkey, dt, state.speed, stage.farmerSpeed, turkey.hidden);
  // Spawn obstacles and kitchen knives
  state.spawnIn -= state.speed * dt;
  if (state.spawnIn <= 0) spawnObstacle();
  if (stage.knifeRate > 0 && Math.random() < stage.knifeRate * 0.012 * dt) spawnKnife();
  // Move + collide obstacles
  const tb = turkey.hitbox();
  for (let i = state.obstacles.length - 1; i >= 0; i--) {
    const o = state.obstacles[i];
    o.x -= state.speed * dt;
    if (o.x + o.w < -80) { state.obstacles.splice(i, 1); continue; }
    if (!o.passed && o.x + o.w < turkey.x) {
      o.passed = true;
      if (o.kind !== 'corn' && o.kind !== 'goldcorn' && o.kind !== 'feather') state.score += 10;
    }
    if (o.kind === 'corn' || o.kind === 'goldcorn' || o.kind === 'feather') {
      if (overlaps(tb, o)) {
        if (o.kind === 'corn') { state.score += 50; state.corn++; sound.coin(); burst(o.x, o.y, '#ffd23e', 8); }
        if (o.kind === 'goldcorn') { state.score += 150; state.corn++; sound.golden(); burst(o.x, o.y, '#ffb700', 12); }
        if (o.kind === 'feather') { state.lives = Math.min(3, state.lives + 1); sound.golden(); burst(o.x, o.y, '#fff3e0', 10); setHint('A feather! +1 heart', 120); }
        state.obstacles.splice(i, 1);
      }
      continue;
    }
    if (o.kind === 'hay') continue; // haystacks never hurt; they hide you
    if (overlaps(tb, o) && !o.hit) {
      if (o.kind === 'oven') { o.hit = true; hurtTurkey('oven'); }
      else if (o.kind === 'puddle') { o.hit = true; turkey.vy = Math.min(turkey.vy, 0); state.speed = Math.max(2, state.speed - 0.6); setHint('Splash! The puddle slows you down', 100); sound.noise(0.2, 0.15, 800); }
      else { o.hit = true; hurtTurkey(o.kind); }
    }
  }
  // Falling knives (kitchen stage)
  for (let i = state.knives.length - 1; i >= 0; i--) {
    const k = state.knives[i];
    k.y += k.vy * dt;
    k.rot += 0.1 * dt;
    if (k.y > GROUND_Y) { burst(k.x, GROUND_Y, '#d8dee6', 6); sound.knife(); state.knives.splice(i, 1); continue; }
    if (overlaps(tb, { x: k.x - 8, y: k.y - 10, w: 16, h: 30 })) { state.knives.splice(i, 1); hurtTurkey('knife'); }
  }
  // Particles
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.x += p.vx; p.y += p.vy; p.vy += 0.25; p.life -= dt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }
  // Caught?
  if (farmer.catches(turkey)) { endCaught(); return; }
  // Escaped?
  if (state.distance >= TOTAL_DISTANCE) { endEscaped(); return; }
}

function draw() {
  ctx.save();
  if (state.shake > 0) ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  const info = stageFor(Math.min(state.distance, TOTAL_DISTANCE - 1));
  drawBackground(ctx, info.stage, state.scrollX, state.distance);
  for (const o of state.obstacles) drawObstacle(ctx, o, state.time);
  for (const k of state.knives) {
    ctx.save(); ctx.translate(k.x, k.y); ctx.rotate(k.rot);
    ctx.fillStyle = '#d8dee6'; ctx.fillRect(-4, -16, 8, 28);
    ctx.beginPath(); ctx.moveTo(-4, -16); ctx.lineTo(4, -16); ctx.lineTo(0, -26); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5a2f1a'; ctx.fillRect(-4, 12, 8, 10);
    ctx.restore();
  }
  for (const p of state.particles) {
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, 5, 5);
  }
  if (state.mode !== 'title') drawFarmer(ctx, farmer, state.time);
  if (state.mode !== 'title') drawTurkey(ctx, turkey, state.time);
  if (state.mode === 'play') {
    drawHUD(ctx, {
      score: state.score,
      distance: state.distance,
      total: TOTAL_DISTANCE,
      lives: state.lives,
      best: state.best,
      stageName: info.stage.name,
      farmerState: farmer.state,
      hint: state.hint,
    });
  }
  ctx.restore();
  // Screens on top
  if (state.mode === 'title') {
    state.buttons = drawTitle(ctx, state.best, inButton(state.buttons.start));
  } else if (state.mode === 'caught') {
    state.buttons = drawCaught(ctx, { score: state.score, distance: state.distance, best: state.best, tip: state.tip }, inButton(state.buttons.again));
  } else if (state.mode === 'escaped') {
    state.buttons = drawEscaped(ctx, { score: state.score, best: state.best, corn: state.corn, dashes: state.dashes, hides: state.hides }, inButton(state.buttons.again));
  }
}
function inButton(b) {
  if (!b) return false;
  return state.hover.x >= b.x && state.hover.x <= b.x + b.w && state.hover.y >= b.y && state.hover.y <= b.y + b.h;
}
function frame(t) {
  state.time = t;
  const dt = 1; // fixed step: steady 60fps feel, fair tuning
  if (input.consumeMute()) {
    const muted = sound.toggleMute();
    document.getElementById('muteBtn').textContent = muted ? '🔇 Sound: OFF (M)' : '🔊 Sound: ON (M)';
  }
  if (state.mode === 'title') {
    if (input.consumeStart()) startRun();
  } else if (state.mode === 'play') {
    if (!state.frozen) updatePlay(dt);
    if (input.consumeStart()) { /* Enter does nothing mid-run */ }
  } else {
    if (input.consumeStart()) startRun();
  }
  draw();
  requestAnimationFrame(frame);
}

// Mouse: click buttons on menus, click anywhere in play to jump.
input.onCanvasTap = (e) => {
  const pos = input.canvasPos(e);
  state.hover = pos;
  sound.ensure();
  if (state.mode === 'title' && state.buttons.start && inButton(state.buttons.start)) { sound.click(); startRun(); return; }
  if ((state.mode === 'caught' || state.mode === 'escaped') && state.buttons.again && inButton(state.buttons.again)) { sound.click(); startRun(); return; }
  if (state.mode === 'play') turkey.jump(sound);
};
canvas.addEventListener('mousemove', (e) => { state.hover = input.canvasPos(e); });
document.getElementById('muteBtn').addEventListener('click', () => {
  const muted = sound.toggleMute();
  document.getElementById('muteBtn').textContent = muted ? '🔇 Sound: OFF (M)' : '🔊 Sound: ON (M)';
  sound.ensure();
});

// Dev-only screenshot hooks: ?shot=title|play|caught|escaped.
// Default load (no param) is the title screen.
(function applyShot() {
  const shot = new URLSearchParams(location.search).get('shot');
  if (!shot) return;
  if (shot === 'title') { state.mode = 'title'; return; }
  startRun();
  if (shot === 'play') {
    state.frozen = true; // hold the pose for the screenshot
    state.distance = 720;
    state.score = 2450;
    state.lives = 2;
    state.corn = 9;
    farmer.x = 20;
    farmer.state = 'chase';
    turkey.y = GROUND_Y - 58 - 60;
    turkey.onGround = false;
    state.obstacles = [
      { kind: 'fence', x: 560, y: GROUND_Y - 52, w: 26, h: 52, passed: false, hit: false },
      { kind: 'hay', x: 700, y: GROUND_Y - 44, w: 64, h: 44, passed: false, hit: false },
      { kind: 'corn', x: 470, y: GROUND_Y - 30, w: 26, h: 30, passed: false, hit: false },
      { kind: 'goldcorn', x: 830, y: GROUND_Y - 34, w: 30, h: 34, passed: false, hit: false },
    ];
    state.hint = 'Jump the fence — grab the corn!';
    state.hintTimer = 99999;
    return;
  }
  if (shot === 'caught') {
    state.distance = 843;
    state.score = 3120;
    state.lives = 0;
    farmer.x = turkey.x - 10;
    farmer.state = 'corner';
    state.tip = TIPS[1];
    state.mode = 'caught';
    return;
  }
  if (shot === 'escaped') {
    state.distance = TOTAL_DISTANCE;
    state.score = 9840;
    state.corn = 31;
    state.dashes = 12;
    state.hides = 4;
    state.mode = 'escaped';
  }
})();
requestAnimationFrame(frame);
