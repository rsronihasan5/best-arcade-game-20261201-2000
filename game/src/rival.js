// rival.js — RUSTJAW, the rival salvage drone. It never ambushes: it picks a
// lane, flashes the lane and hovers above it for a full telegraph, then dives
// straight down that lane. If you are still in the lane when it passes skiff
// height, it rams you. From wave 3 it sometimes dives twice in a row.
import { CONFIG, RIVAL_NAME } from './config.js';
import { applyMeteorHit } from './meteors.js';
import { addFloatText, spawnBurst } from './fx.js';

export function rivalIntervalForWave(wave) {
  return Math.max(
    CONFIG.rivalIntervalMin,
    CONFIG.rivalIntervalBase - wave * CONFIG.rivalIntervalPerWave,
  );
}

export function updateRival(state, dt, sound) {
  const rival = state.rival;
  if (rival.state === 'idle') {
    rival.timer -= dt;
    if (rival.timer <= 0) {
      rival.lane = state.rng.int(0, 2);
      rival.x = CONFIG.lanes[rival.lane];
      rival.y = 170;
      rival.state = 'telegraph';
      rival.telegraph = CONFIG.rivalTelegraphSeconds;
      sound.warn();
    }
    return;
  }
  if (rival.state === 'telegraph') {
    rival.telegraph -= dt;
    rival.y = 170 + Math.sin(state.time * 6) * 6;
    if (rival.telegraph <= 0) {
      rival.state = 'dive';
      rival.y = 190;
    }
    return;
  }
  if (rival.state === 'dive') {
    rival.y += CONFIG.rivalDiveSpeed * dt;
    // Ram: same lane, at skiff height, and the skiff is not invulnerable.
    if (
      rival.lane === state.skiff.lane &&
      Math.abs(rival.y - CONFIG.skiffY) < 60 &&
      state.skiff.invulnerable <= 0
    ) {
      applyMeteorHit(state, { kind: RIVAL_NAME }, sound);
      rival.state = 'gone';
      return;
    }
    if (rival.y > CONFIG.height + 60) {
      rival.state = 'gone';
    }
    return;
  }
  if (rival.state === 'gone') {
    rival.timer = rivalIntervalForWave(state.wave);
    // From wave 3, a second dive sometimes follows the first.
    if (state.wave >= 3 && state.rng.chance(0.45)) {
      rival.timer = 1.2;
    }
    rival.state = 'idle';
  }
}

// The overdrive blast can shoot the drone down mid-dive: worth 100 points.
export function blastHitsRival(state, sound) {
  const rival = state.rival;
  if (rival.state !== 'dive' && rival.state !== 'telegraph') return false;
  spawnBurst(state, rival.x, rival.y, '#ff2e63', 30);
  spawnBurst(state, rival.x, rival.y, '#ffe600', 14);
  addFloatText(state, rival.x, rival.y - 40, `${RIVAL_NAME} DOWN! +100`, '#ffe600');
  rival.state = 'gone';
  return true;
}
