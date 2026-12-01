// render.js — everything drawn on the canvas: the starfield, the lanes, the
// skiff, the shards, the meteors, the rival drone, the particles and the HUD.
// All art is procedural canvas drawing; there are no image assets at all.
import { CONFIG, COLORS } from './config.js';
import { drawHud, drawTitle, drawPause, drawGameOver, drawWaveBanner } from './ui.js';

export function initStars(state) {
  state.stars = [];
  for (let i = 0; i < 130; i++) {
    state.stars.push({
      x: state.rng.range(0, CONFIG.width),
      y: state.rng.range(0, CONFIG.height),
      size: state.rng.range(0.6, 2.4),
      twinkle: state.rng.range(0, Math.PI * 2),
      speed: state.rng.range(6, 26),
    });
  }
}

function drawBackground(state, ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, CONFIG.height);
  g.addColorStop(0, COLORS.spaceTop);
  g.addColorStop(1, COLORS.spaceBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

  for (const s of state.stars) {
    const a = 0.35 + 0.65 * Math.abs(Math.sin(s.twinkle + state.time * 1.5));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#cfe0ff';
    ctx.fillRect(s.x, s.y, s.size, s.size);
  }
  ctx.globalAlpha = 1;

  // A faint planet on the horizon, for depth.
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#2a3a6e';
  ctx.beginPath();
  ctx.arc(1120, 60, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d2a55';
  ctx.beginPath();
  ctx.arc(1095, 45, 70, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLanes(state, ctx) {
  // Lane guides.
  ctx.strokeStyle = COLORS.laneLine;
  ctx.lineWidth = 2;
  ctx.setLineDash([14, 18]);
  for (let i = 0; i < 3; i++) {
    const x = CONFIG.lanes[i];
    ctx.beginPath();
    ctx.moveTo(x - CONFIG.laneWidth / 2, 70);
    ctx.lineTo(x - CONFIG.laneWidth / 2, CONFIG.groundY);
    ctx.moveTo(x + CONFIG.laneWidth / 2, 70);
    ctx.lineTo(x + CONFIG.laneWidth / 2, CONFIG.groundY);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Rival telegraph: the marked lane flashes red-gold before the dive.
  const rival = state.rival;
  if (rival.state === 'telegraph') {
    const on = Math.floor(state.time * 8) % 2 === 0;
    const x = CONFIG.lanes[rival.lane];
    ctx.fillStyle = on ? 'rgba(255, 46, 99, 0.20)' : 'rgba(255, 214, 64, 0.14)';
    ctx.fillRect(x - CONFIG.laneWidth / 2, 70, CONFIG.laneWidth, CONFIG.groundY - 70);
    ctx.fillStyle = on ? '#ff2e63' : '#ffd640';
    ctx.font = 'bold 26px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('! RUSTJAW !', x, 225);
    ctx.beginPath();
    ctx.moveTo(x, 240);
    ctx.lineTo(x - 18, 268);
    ctx.lineTo(x + 18, 268);
    ctx.closePath();
    ctx.fill();
  }

  // The deck.
  ctx.fillStyle = COLORS.ground;
  ctx.fillRect(0, CONFIG.groundY, CONFIG.width, CONFIG.height - CONFIG.groundY);
  ctx.fillStyle = COLORS.groundEdge;
  ctx.fillRect(0, CONFIG.groundY, CONFIG.width, 4);
}

function drawShard(ctx, s) {
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(s.spin * 0.4);
  const size = s.size;
  const isGold = s.kind === 'golden';
  ctx.fillStyle = isGold ? COLORS.golden : COLORS.shard;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.lineTo(size * 0.7, 0);
  ctx.lineTo(0, size);
  ctx.lineTo(-size * 0.7, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = isGold ? COLORS.goldenCore : COLORS.shardCore;
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.45);
  ctx.lineTo(size * 0.32, 0);
  ctx.lineTo(0, size * 0.45);
  ctx.lineTo(-size * 0.32, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMeteor(ctx, m) {
  ctx.save();
  ctx.translate(m.x, m.y);
  ctx.rotate(m.spin * 0.3);
  const size = m.size;
  const color =
    m.kind === 'boulder' ? COLORS.meteorBoulder : m.kind === 'comet' ? COLORS.meteorComet : COLORS.meteorPebble;
  if (m.kind === 'comet') {
    // Flame tail, pointing up the way it came.
    const tail = ctx.createLinearGradient(0, -size, 0, -size - 46);
    tail.addColorStop(0, 'rgba(255, 122, 26, 0.9)');
    tail.addColorStop(1, 'rgba(255, 122, 26, 0)');
    ctx.fillStyle = tail;
    ctx.beginPath();
    ctx.moveTo(-size * 0.5, -size * 0.6);
    ctx.lineTo(0, -size - 46);
    ctx.lineTo(size * 0.5, -size * 0.6);
    ctx.closePath();
    ctx.fill();
  }
  // Jagged rock: an 8-point polygon, spikes alternating in and out.
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const r = size * (i % 2 === 0 ? 1 : 0.72);
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  // Cracks and a hot core, so every meteor reads as a hazard at a glance.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-size * 0.5, -size * 0.2);
  ctx.lineTo(0, 0);
  ctx.lineTo(size * 0.4, size * 0.45);
  ctx.stroke();
  ctx.fillStyle = m.kind === 'pebble' ? '#ffd9a0' : '#ff5a3c';
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRival(state, ctx) {
  const rival = state.rival;
  if (rival.state === 'idle' || rival.state === 'gone') return;
  ctx.save();
  ctx.translate(rival.x, rival.y);
  // Drone body: a wide magenta hull with a yellow eye and twin prongs.
  ctx.fillStyle = COLORS.rivalBody;
  ctx.beginPath();
  ctx.moveTo(-34, -12);
  ctx.lineTo(34, -12);
  ctx.lineTo(22, 12);
  ctx.lineTo(-22, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a0f2b';
  ctx.fillRect(-34, -16, 10, 26);
  ctx.fillRect(24, -16, 10, 26);
  ctx.fillStyle = COLORS.rivalEye;
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a0a14';
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('RUSTJAW', 0, -24);
  ctx.restore();
}

function drawSkiff(state, ctx) {
  const skiff = state.skiff;
  const blink = skiff.invulnerable > 0 && Math.floor(state.time * 12) % 2 === 0;
  ctx.save();
  ctx.translate(skiff.x, CONFIG.skiffY + Math.sin(skiff.bob * 2) * 2);
  if (blink) ctx.globalAlpha = 0.35;
  // Thruster flame.
  const flame = 14 + Math.sin(skiff.bob * 9) * 5;
  const fg = ctx.createLinearGradient(0, 24, 0, 24 + flame);
  fg.addColorStop(0, 'rgba(55, 224, 255, 0.95)');
  fg.addColorStop(1, 'rgba(55, 224, 255, 0)');
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.moveTo(-12, 24);
  ctx.lineTo(0, 24 + flame);
  ctx.lineTo(12, 24);
  ctx.closePath();
  ctx.fill();
  // Hull: a swept salvage skiff with a claw scoop at the front.
  ctx.fillStyle = COLORS.skiffHull;
  ctx.beginPath();
  ctx.moveTo(-CONFIG.skiffWidth / 2, 10);
  ctx.lineTo(-28, -14);
  ctx.lineTo(28, -14);
  ctx.lineTo(CONFIG.skiffWidth / 2, 10);
  ctx.lineTo(20, 24);
  ctx.lineTo(-20, 24);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.skiffAccent;
  ctx.fillRect(-28, -14, 56, 6);
  // Cockpit.
  ctx.fillStyle = '#123a6e';
  ctx.beginPath();
  ctx.arc(0, -6, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9fdcff';
  ctx.beginPath();
  ctx.arc(-3, -9, 4, 0, Math.PI * 2);
  ctx.fill();
  // Claw scoop, open to catch shards.
  ctx.strokeStyle = COLORS.skiffGlow;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-34, -18);
  ctx.lineTo(-44, -30);
  ctx.moveTo(34, -18);
  ctx.lineTo(44, -30);
  ctx.stroke();
  ctx.restore();
}

function drawFx(state, ctx) {
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;
  for (const r of state.rings) {
    ctx.globalAlpha = Math.max(0, r.life / r.maxLife);
    ctx.strokeStyle = r.color;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  for (const t of state.texts) {
    ctx.globalAlpha = Math.max(0, t.life / t.maxLife);
    ctx.fillStyle = t.color;
    ctx.font = 'bold 24px monospace';
    ctx.fillText(t.text, t.x, t.y);
  }
  ctx.globalAlpha = 1;
}

export function render(state, ctx) {
  ctx.save();
  if (state.shake > 0) {
    ctx.translate(
      (state.rng.next() - 0.5) * state.shake,
      (state.rng.next() - 0.5) * state.shake,
    );
  }
  drawBackground(state, ctx);
  drawLanes(state, ctx);
  for (const s of state.shards) drawShard(ctx, s);
  for (const m of state.meteors) drawMeteor(ctx, m);
  drawRival(state, ctx);
  // The skiff is wreckage on the game-over screen: it is not drawn there.
  if (state.mode !== 'gameover') drawSkiff(state, ctx);
  drawFx(state, ctx);
  ctx.restore();

  // Full-screen flashes sit above the world, below the HUD.
  if (state.flash > 0) {
    ctx.fillStyle = `rgba(255, 40, 60, ${state.flash * 0.28})`;
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  }
  if (state.blastFlash > 0) {
    ctx.fillStyle = `rgba(190, 240, 255, ${state.blastFlash * 0.35})`;
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  }

  if (state.mode === 'title') drawTitle(state, ctx);
  else drawHud(state, ctx);
  if (state.mode === 'waveclear') drawWaveBanner(state, ctx);
  if (state.mode === 'paused') drawPause(state, ctx);
  if (state.mode === 'gameover') drawGameOver(state, ctx);
}
