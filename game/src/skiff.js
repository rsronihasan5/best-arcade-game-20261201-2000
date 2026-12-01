// skiff.js — the player's salvage skiff: one lane at a time, gliding fast
// between lanes, briefly invulnerable after a hit.
import { CONFIG } from './config.js';

export function createSkiff() {
  return {
    lane: 1,
    x: CONFIG.lanes[1],
    targetX: CONFIG.lanes[1],
    invulnerable: 0,
    bob: 0,
  };
}

export function moveSkiffToLane(skiff, lane) {
  const clamped = Math.max(0, Math.min(2, lane));
  skiff.lane = clamped;
  skiff.targetX = CONFIG.lanes[clamped];
}

export function nudgeSkiff(skiff, dir) {
  moveSkiffToLane(skiff, skiff.lane + dir);
}

export function updateSkiff(skiff, dt) {
  // Glide toward the target lane. The lane itself changes in the same frame
  // as the press; the glide is only the visible travel, ~a tenth of a second.
  const diff = skiff.targetX - skiff.x;
  const factor = Math.min(1, CONFIG.skiffGlideRate * dt);
  skiff.x += diff * factor;
  if (skiff.invulnerable > 0) skiff.invulnerable -= dt;
  skiff.bob += dt;
}

export function skiffIsInvulnerable(skiff) {
  return skiff.invulnerable > 0;
}
