// fx.js — particles, shockwave rings, floating score text and screen shake.
// Pure presentation: nothing here changes the score or the rules.
import { CONFIG } from './config.js';

export function spawnBurst(state, x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const angle = state.rng.range(0, Math.PI * 2);
    const speed = state.rng.range(40, 260);
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      life: state.rng.range(0.3, 0.8),
      maxLife: 0.8,
      size: state.rng.range(2, 5),
      color,
    });
  }
}

export function spawnRing(state, x, y, color) {
  state.rings.push({ x, y, radius: 10, maxRadius: 620, life: 0.55, maxLife: 0.55, color });
}

export function addFloatText(state, x, y, text, color) {
  state.texts.push({ x, y, text, color, life: 1.1, maxLife: 1.1 });
}

export function updateFx(state, dt) {
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 320 * dt;
    p.life -= dt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }
  for (let i = state.rings.length - 1; i >= 0; i--) {
    const r = state.rings[i];
    r.life -= dt;
    const t = 1 - r.life / r.maxLife;
    r.radius = 10 + (r.maxRadius - 10) * t * t;
    if (r.life <= 0) state.rings.splice(i, 1);
  }
  for (let i = state.texts.length - 1; i >= 0; i--) {
    const t = state.texts[i];
    t.y -= 42 * dt;
    t.life -= dt;
    if (t.life <= 0) state.texts.splice(i, 1);
  }
  if (state.shake > 0) state.shake = Math.max(0, state.shake - 40 * dt);
  if (state.flash > 0) state.flash = Math.max(0, state.flash - 2.2 * dt);
  if (state.blastFlash > 0) state.blastFlash = Math.max(0, state.blastFlash - 3 * dt);
}
