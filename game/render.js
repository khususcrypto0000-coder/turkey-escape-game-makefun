// render.js — all art is drawn on canvas: turkey, farmer, farm, barn, kitchen.
// Autumn palette: burnt orange, harvest gold, deep brown, cranberry red.
export const W = 960;
export const H = 540;
export const GROUND_Y = 452;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawBackground(ctx, stage, scrollX, distance) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, stage.sky[0]);
  grad.addColorStop(0.75, stage.sky[1]);
  grad.addColorStop(1, '#7a2d12');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  // Sun / oven glow moon
  ctx.fillStyle = 'rgba(255, 236, 170, 0.95)';
  ctx.beginPath(); ctx.arc(820, 78, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255, 236, 170, 0.35)';
  ctx.beginPath(); ctx.arc(820, 78, 52, 0, Math.PI * 2); ctx.fill();
  // Drifting clouds
  ctx.fillStyle = 'rgba(255, 244, 220, 0.85)';
  for (let i = 0; i < 3; i++) {
    const cx = ((i * 340 - scrollX * 0.2) % (W + 240) + W + 240) % (W + 240) - 120;
    const cy = 56 + i * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 6, 38, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Distant hills / rooftops, parallax
  ctx.fillStyle = 'rgba(122, 62, 22, 0.55)';
  for (let i = 0; i < 5; i++) {
    const hx = ((i * 260 - scrollX * 0.35) % (W + 300) + W + 300) % (W + 300) - 150;
    ctx.beginPath();
    ctx.moveTo(hx - 130, GROUND_Y);
    ctx.quadraticCurveTo(hx, GROUND_Y - 120, hx + 130, GROUND_Y);
    ctx.closePath(); ctx.fill();
  }
  // Falling leaves
  ctx.fillStyle = '#e8862e';
  for (let i = 0; i < 12; i++) {
    const lx = (i * 97 + scrollX * 0.7) % W;
    const ly = (i * 61 + scrollX * 0.3) % 300 + 40;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(Math.sin((scrollX + i * 40) * 0.02) * 0.6);
    ctx.beginPath(); ctx.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Ground
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, W, 12);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  for (let i = 0; i < 24; i++) {
    const gx = (i * 83 - scrollX) % (W + 80);
    ctx.fillRect(gx < 0 ? gx + W + 80 : gx, GROUND_Y + 22 + (i % 4) * 12, 26, 4);
  }
}

// --- Turkey, farmer, obstacles, HUD and screens (appended to render.js) ---
export function drawTurkey(ctx, t, time) {
  ctx.save();
  if (t.invuln > 0 && Math.floor(time / 90) % 2 === 0) ctx.globalAlpha = 0.45;
  if (t.hidden) { ctx.globalAlpha = 0.25; }
  const x = t.x, y = t.y;
  const bob = t.onGround ? Math.sin(t.runPhase) * 2 : 0;
  const flap = t.onGround ? 0 : Math.sin(t.flapPhase) * 0.9;
  // Tail feathers (fan)
  ctx.fillStyle = '#8a4b1f';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(x + 14, y + 22 + bob);
    ctx.rotate(i * 0.42 - 0.15);
    ctx.beginPath(); ctx.ellipse(0, -26, 8, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i % 2 === 0 ? '#c96a2e' : '#8a4b1f';
    ctx.restore();
  }
  // Wing (flaps when jumping)
  ctx.save();
  ctx.translate(x + 26, y + 30 + bob);
  ctx.rotate(-0.5 - flap);
  ctx.fillStyle = '#a85f28';
  ctx.beginPath(); ctx.ellipse(-8, 0, 20, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Body
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath(); ctx.ellipse(x + 28, y + 36 + bob, 24, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#9c6a33';
  ctx.beginPath(); ctx.ellipse(x + 28, y + 40 + bob, 18, 13, 0, 0, Math.PI * 2); ctx.fill();
  // Legs
  ctx.strokeStyle = '#e8a33c'; ctx.lineWidth = 4;
  const step = t.onGround ? Math.sin(t.runPhase) * 6 : 4;
  ctx.beginPath(); ctx.moveTo(x + 22, y + 52); ctx.lineTo(x + 20 + step, y + 58); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 34, y + 52); ctx.lineTo(x + 36 - step, y + 58); ctx.stroke();
  // Neck + head
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(x + 40, y + 6 + bob, 10, 22);
  ctx.fillStyle = '#8a5a28';
  ctx.beginPath(); ctx.arc(x + 46, y + 8 + bob, 11, 0, Math.PI * 2); ctx.fill();
  // Beak + wattle (the red dangly bit — our hero's namesake)
  ctx.fillStyle = '#ff9e2e';
  ctx.beginPath(); ctx.moveTo(x + 55, y + 6 + bob); ctx.lineTo(x + 66, y + 10 + bob); ctx.lineTo(x + 55, y + 13 + bob); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e83a2e';
  ctx.beginPath(); ctx.ellipse(x + 52, y + 16 + bob, 4, 7, 0.2, 0, Math.PI * 2); ctx.fill();
  // Eye
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(x + 48, y + 5 + bob, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath(); ctx.arc(x + 49, y + 5 + bob, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawFarmer(ctx, f, time) {
  ctx.save();
  const x = f.x, y = f.y;
  const step = Math.sin(f.walkPhase) * 7;
  const urgent = f.state === 'chase' || f.state === 'corner';
  // Legs (overalls)
  ctx.strokeStyle = '#2e4a7a'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(x + 20, y + 62); ctx.lineTo(x + 16 + step, y + 94); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 32, y + 62); ctx.lineTo(x + 36 - step, y + 94); ctx.stroke();
  // Body: red plaid shirt
  ctx.fillStyle = '#c0392b';
  rr(ctx, x + 8, y + 34, 36, 34, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 8, y + 46); ctx.lineTo(x + 44, y + 46); ctx.moveTo(x + 8, y + 58); ctx.lineTo(x + 44, y + 58); ctx.stroke();
  // Arms reaching forward
  ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(x + 40, y + 42); ctx.lineTo(x + 56, y + 50 + (urgent ? -6 : 0)); ctx.stroke();
  // Head + straw hat
  ctx.fillStyle = '#f2c48d';
  ctx.beginPath(); ctx.arc(x + 26, y + 22, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b93c';
  ctx.beginPath(); ctx.ellipse(x + 26, y + 12, 24, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x + 14, y + 0, 24, 12);
  // Beard + angry eyes
  ctx.fillStyle = '#8a5a28';
  ctx.beginPath(); ctx.ellipse(x + 28, y + 32, 9, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(x + 32, y + 19, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath(); ctx.arc(x + 33, y + 19, 1.6, 0, Math.PI * 2); ctx.fill();
  // Shout bubble when cornering
  if (f.state === 'corner' || f.state === 'chase') {
    ctx.fillStyle = '#fff';
    rr(ctx, x + 30, y - 34, 92, 28, 10); ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(f.state === 'corner' ? 'GOTCHA!' : 'COME BACK!', x + 76, y - 14);
  }
  ctx.restore();
}

export function drawObstacle(ctx, o, time) {
  const x = o.x, y = o.y;
  if (o.kind === 'fence') {
    ctx.fillStyle = '#8a5a28';
    ctx.fillRect(x, y, 6, o.h); ctx.fillRect(x + o.w - 6, y, 6, o.h);
    ctx.fillRect(x - 4, y + 8, o.w + 8, 7); ctx.fillRect(x - 4, y + 28, o.w + 8, 7);
  } else if (o.kind === 'crate') {
    ctx.fillStyle = '#a06a2c'; ctx.fillRect(x, y, o.w, o.h);
    ctx.strokeStyle = '#6e4517'; ctx.lineWidth = 3;
    ctx.strokeRect(x + 2, y + 2, o.w - 4, o.h - 4);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + o.w, y + o.h); ctx.moveTo(x + o.w, y); ctx.lineTo(x, y + o.h); ctx.stroke();
  } else if (o.kind === 'hay') {
    ctx.fillStyle = '#e8b93c';
    ctx.beginPath(); ctx.ellipse(x + o.w / 2, y + o.h - 8, o.w / 2, o.h - 8, 0, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = '#c98a1e'; ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.moveTo(x + 8 + i * 12, y + 12); ctx.lineTo(x + 4 + i * 12, y + o.h - 6); ctx.stroke();
    }
    ctx.fillStyle = '#7a4a21';
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('HAY — HIDE!', x + o.w / 2, y - 6);
  } else if (o.kind === 'puddle') {
    ctx.fillStyle = '#5a8fc7';
    ctx.beginPath(); ctx.ellipse(x + o.w / 2, y + 6, o.w / 2, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.ellipse(x + o.w / 2 - 10, y + 4, 12, 3, 0, 0, Math.PI * 2); ctx.fill();
  } else if (o.kind === 'oven') {
    ctx.fillStyle = '#3a3a3a'; rr(ctx, x, y, o.w, o.h, 8); ctx.fill();
    ctx.fillStyle = '#ff7a1a';
    ctx.beginPath(); ctx.arc(x + o.w / 2, y + o.h - 22, 16 + Math.sin(time / 120) * 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath(); ctx.arc(x + o.w / 2, y + o.h - 22, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d8dee6'; ctx.fillRect(x + 8, y + 8, o.w - 16, 10);
    ctx.fillStyle = '#c0392b'; ctx.font = 'bold 12px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('HOT OVEN!', x + o.w / 2, y - 6);
  } else if (o.kind === 'knife') {
    const bobY = Math.sin(time / 90 + o.x) * 3;
    ctx.save(); ctx.translate(x + 8, y + 22 + bobY); ctx.rotate(0.7);
    ctx.fillStyle = '#d8dee6'; ctx.fillRect(-4, -20, 8, 34);
    ctx.beginPath(); ctx.moveTo(-4, -20); ctx.lineTo(4, -20); ctx.lineTo(0, -30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5a2f1a'; ctx.fillRect(-4, 14, 8, 12);
    ctx.restore();
    ctx.fillStyle = '#c0392b'; ctx.font = 'bold 11px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('KNIFE!', x + 8, y - 6);
  } else if (o.kind === 'corn' || o.kind === 'goldcorn') {
    const gold = o.kind === 'goldcorn';
    const bobY = Math.sin(time / 150 + o.x * 0.1) * 4;
    ctx.fillStyle = gold ? '#ffb700' : '#ffd23e';
    ctx.beginPath(); ctx.ellipse(x + 13, y + 12 + bobY, 10, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = gold ? '#fff3b0' : '#ffe98a';
    for (let i = 0; i < 3; i++) { ctx.fillRect(x + 7 + i * 5, y + 2 + bobY, 3, 20); }
    ctx.fillStyle = '#4d8f2e';
    ctx.beginPath(); ctx.ellipse(x + 4, y + 8 + bobY, 5, 9, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 22, y + 8 + bobY, 5, 9, 0.5, 0, Math.PI * 2); ctx.fill();
  } else if (o.kind === 'feather') {
    const bobY = Math.sin(time / 150 + o.x * 0.1) * 4;
    ctx.fillStyle = '#fff3e0';
    ctx.beginPath(); ctx.ellipse(x + 13, y + 10 + bobY, 7, 12, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + 13, y + bobY); ctx.lineTo(x + 13, y + 22 + bobY); ctx.stroke();
  }
}

export function drawHUD(ctx, s) {
  // Top bar
  ctx.fillStyle = 'rgba(43, 26, 18, 0.72)';
  rr(ctx, 10, 8, W - 20, 52, 12); ctx.fill();
  ctx.fillStyle = '#ffc94d'; ctx.font = 'bold 19px "Trebuchet MS", sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('SCORE  ' + s.score, 24, 30);
  ctx.fillStyle = '#fff3e0'; ctx.font = 'bold 17px "Trebuchet MS", sans-serif';
  ctx.fillText('DIST  ' + Math.floor(s.distance) + ' / ' + s.total + ' m', 24, 52);
  ctx.fillStyle = '#ffd9a0'; ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.fillText(s.stageName, 300, 30);
  ctx.fillText('BEST ' + s.best, 300, 52);
  // Hearts
  for (let i = 0; i < 3; i++) {
    const hx = 560 + i * 34, hy = 30;
    ctx.fillStyle = i < s.lives ? '#ff4d6d' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(hx, hy - 3, 9, 0, Math.PI * 2); ctx.arc(hx + 12, hy - 3, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath(); ctx.moveTo(hx - 7, hy); ctx.lineTo(hx + 19, hy); ctx.lineTo(hx + 6, hy + 14); ctx.closePath(); ctx.fill();
  }
  // Progress bar to the forest gate
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; rr(ctx, 660, 22, 220, 12, 6); ctx.fill();
  ctx.fillStyle = '#7fae3f'; rr(ctx, 660, 22, 220 * Math.min(1, s.distance / s.total), 12, 6); ctx.fill();
  ctx.fillStyle = '#fff3e0'; ctx.font = 'bold 12px "Trebuchet MS", sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('FOREST GATE', 660, 52);
  // Farmer alert meter
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; rr(ctx, 660, 60, 220, 0, 0); ctx.fill();
  // Alert banner
  if (s.farmerState === 'chase' || s.farmerState === 'corner') {
    ctx.fillStyle = s.farmerState === 'corner' ? '#c0392b' : '#e8862e';
    rr(ctx, W / 2 - 110, 70, 220, 30, 10); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 17px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(s.farmerState === 'corner' ? '!! HE IS RIGHT BEHIND YOU !!' : '! SPOTTED — RUN !', W / 2, 91);
  }
  if (s.hint) {
    ctx.fillStyle = 'rgba(43,26,18,0.8)'; rr(ctx, W / 2 - 200, H - 44, 400, 30, 10); ctx.fill();
    ctx.fillStyle = '#ffe9c4'; ctx.font = 'bold 15px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(s.hint, W / 2, H - 24);
  }
}

export function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(43, 26, 18, 0.88)';
  rr(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = '#ffc94d'; ctx.lineWidth = 3;
  rr(ctx, x, y, w, h, 18); ctx.stroke();
}
export function button(ctx, b, hover) {
  ctx.fillStyle = hover ? '#ffb700' : '#e8862e';
  rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
  ctx.strokeStyle = '#fff3e0'; ctx.lineWidth = 2;
  rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.stroke();
  ctx.fillStyle = '#3a1c08'; ctx.font = 'bold 20px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 7);
}
export function drawTitle(ctx, best, hoverStart, hoverHow) {
  ctx.fillStyle = 'rgba(43, 26, 18, 0.45)'; ctx.fillRect(0, 0, W, H);
  panel(ctx, 150, 60, 660, 400);
  ctx.fillStyle = '#ffc94d'; ctx.font = 'bold 44px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText("WATTLE'S GREAT", 480, 128);
  ctx.fillStyle = '#ff5a4e'; ctx.font = 'bold 52px "Trebuchet MS", sans-serif';
  ctx.fillText('ESCAPE', 480, 184);
  ctx.fillStyle = '#fff3e0'; ctx.font = '18px "Trebuchet MS", sans-serif';
  ctx.fillText('Thanksgiving is coming. Farmer Bram has the oven on', 480, 222);
  ctx.fillText('and the carving knife out. Wattle the turkey says: NO.', 480, 248);
  ctx.fillStyle = '#ffd9a0'; ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
  ctx.fillText('Run the farmyard, sneak through the barn, dodge the kitchen —', 480, 282);
  ctx.fillText('reach the forest gate 1800 m away and you are FREE.', 480, 306);
  ctx.fillStyle = '#ffe9c4'; ctx.font = '15px "Trebuchet MS", sans-serif';
  ctx.fillText('Arrows / WASD move · SPACE jump · SHIFT dash · H hide in hay', 480, 340);
  ctx.fillText('Click also jumps · Grab corn for points · Feathers heal', 480, 362);
  if (best > 0) { ctx.fillStyle = '#ffc94d'; ctx.font = 'bold 16px "Trebuchet MS", sans-serif'; ctx.fillText('BEST SCORE: ' + best, 480, 388); }
  button(ctx, { x: 330, y: 398, w: 300, h: 48, label: '▶  START THE ESCAPE' }, hoverStart);
  return { start: { x: 330, y: 398, w: 300, h: 48 } };
}
export function drawCaught(ctx, s, hoverAgain) {
  ctx.fillStyle = 'rgba(60, 10, 10, 0.55)'; ctx.fillRect(0, 0, W, H);
  panel(ctx, 180, 90, 600, 330);
  ctx.fillStyle = '#ff5a4e'; ctx.font = 'bold 46px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('CAUGHT!', 480, 160);
  ctx.fillStyle = '#fff3e0'; ctx.font = '19px "Trebuchet MS", sans-serif';
  ctx.fillText('Farmer Bram got you ' + Math.floor(s.distance) + ' m from the coop…', 480, 200);
  ctx.fillText('The oven was already warm. So close, little turkey!', 480, 228);
  ctx.fillStyle = '#ffc94d'; ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.fillText('SCORE ' + s.score + '   ·   BEST ' + s.best, 480, 268);
  ctx.fillStyle = '#ffd9a0'; ctx.font = '16px "Trebuchet MS", sans-serif';
  ctx.fillText(s.tip, 480, 296);
  button(ctx, { x: 330, y: 330, w: 300, h: 48, label: '↻  TRY AGAIN' }, hoverAgain);
  return { again: { x: 330, y: 330, w: 300, h: 48 } };
}
export function drawEscaped(ctx, s, hoverAgain) {
  ctx.fillStyle = 'rgba(20, 60, 20, 0.45)'; ctx.fillRect(0, 0, W, H);
  panel(ctx, 180, 70, 600, 360);
  ctx.fillStyle = '#7fe07f'; ctx.font = 'bold 44px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('ESCAPED!', 480, 140);
  ctx.fillStyle = '#fff3e0'; ctx.font = '19px "Trebuchet MS", sans-serif';
  ctx.fillText('Wattle burst through the forest gate — free at last!', 480, 180);
  ctx.fillText('Farmer Bram is still looking in the haystacks.', 480, 208);
  ctx.fillStyle = '#ffc94d'; ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
  ctx.fillText('FINAL SCORE ' + s.score + '   ·   BEST ' + s.best, 480, 252);
  ctx.fillStyle = '#ffd9a0'; ctx.font = '16px "Trebuchet MS", sans-serif';
  ctx.fillText('Corn eaten: ' + s.corn + '   ·   Dashes: ' + s.dashes + '   ·   Hides: ' + s.hides, 480, 284);
  ctx.fillText('Thanksgiving is cancelled. Gobble gobble!', 480, 312);
  button(ctx, { x: 330, y: 340, w: 300, h: 48, label: '↻  RUN AGAIN' }, hoverAgain);
  return { again: { x: 330, y: 340, w: 300, h: 48 } };
}
