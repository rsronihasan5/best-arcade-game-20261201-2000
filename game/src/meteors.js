// meteors.js — the hazards. Three kinds, told apart by colour AND shape:
// pebbles are small fast grey wedges, boulders are big slow cracked red
// rocks, comets are orange fireballs that zigzag between lanes.
import { CONFIG } from './config.js';
import { breakComboAndCells } from './scoring.js';
import { addFloatText, spawnBurst } from './fx.js';
import { endGame } from './state.js';

export function spawnMeteor(state, lane, kind = 'pebble') {
  const base = {
    kind,
    lane,
    x: CONFIG.lanes[lane],
    y: CONFIG.spawnY,
    vy: 0, // set by the caller from the wave's fall speed
    spin: state.rng.range(0, Math.PI * 2),
    spinSpeed: state.rng.range(0.8, 2.2),
    drift: 0,
    driftPhase: state.rng.range(0, Math.PI * 2),
    size: kind === 'boulder' ? 34 : kind === 'comet' ? 26 : 20,
  };
  if (kind === 'comet') base.drift = state.rng.range(60, 110);
  state.meteors.push(base);
}

export function updateMeteors(state, dt, sound) {
  const skiff = state.skiff;
  for (let i = state.meteors.length - 1; i >= 0; i--) {
    const m = state.meteors[i];
    m.y += m.vy * dt;
    m.spin += m.spinSpeed * dt;
    if (m.kind === 'comet') {
      // Comets weave across lanes as they fall — never trust a straight line.
      m.driftPhase += dt * 2.2;
      m.x = CONFIG.lanes[m.lane] + Math.sin(m.driftPhase) * m.drift * 0.5;
    }
    // Hit: same lane (or, for a weaving comet, close in x), at skiff height.
    const xClose = Math.abs(m.x - skiff.x) < 58;
    if (xClose && Math.abs(m.y - CONFIG.skiffY) < 56 && skiff.invulnerable <= 0) {
      state.meteors.splice(i, 1);
      applyMeteorHit(state, m, sound);
      continue;
    }
    if (m.y > CONFIG.groundY + 20) {
      spawnBurst(state, m.x, CONFIG.groundY, '#7a5a3a', 6);
      state.meteors.splice(i, 1);
    }
  }
}

export function applyMeteorHit(state, meteor, sound) {
  const skiff = state.skiff;
  state.hull -= 1;
  breakComboAndCells(state);
  skiff.invulnerable = CONFIG.invulnerableSeconds;
  state.shake = 14;
  state.flash = 1;
  spawnBurst(state, skiff.x, CONFIG.skiffY, '#ff4d5e', 22);
  spawnBurst(state, skiff.x, CONFIG.skiffY, '#ffb14d', 12);
  sound.hit();
  if (state.hull <= 0) {
    addFloatText(state, CONFIG.width / 2, 300, 'HULL BREACH', '#ff4d5e');
    spawnBurst(state, skiff.x, CONFIG.skiffY, '#e8f1ff', 40);
    sound.gameOver();
    endGame(state, `A ${meteor.kind} smashed the skiff on wave ${state.wave}.`);
  } else {
    addFloatText(state, skiff.x, CONFIG.skiffY - 60, 'HULL HIT!', '#ff4d5e');
  }
}
