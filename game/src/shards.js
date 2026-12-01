// shards.js — star-shards, the thing you catch. Cyan diamonds are worth
// points; rare golden shards are worth five times as much and always spawn
// where the field is busy, so they are a risk to chase.
import { CONFIG } from './config.js';
import { awardCatch, breakCombo } from './scoring.js';
import { addFloatText, spawnBurst } from './fx.js';

export function spawnShard(state, lane, kind = 'shard') {
  state.shards.push({
    kind,
    lane,
    x: CONFIG.lanes[lane],
    y: CONFIG.spawnY,
    vy: 0, // set by the caller from the wave's fall speed
    spin: state.rng.range(0, Math.PI * 2),
    spinSpeed: state.rng.range(1.5, 3.5),
    size: kind === 'golden' ? 26 : 20,
  });
}

function meteorIsNear(state, y) {
  for (const m of state.meteors) {
    if (Math.abs(m.y - y) < CONFIG.riskyCatchRange) return true;
  }
  return false;
}

export function updateShards(state, dt, sound) {
  const skiff = state.skiff;
  for (let i = state.shards.length - 1; i >= 0; i--) {
    const s = state.shards[i];
    s.y += s.vy * dt;
    s.spin += s.spinSpeed * dt;
    // Caught: same lane, at skiff height.
    if (s.lane === skiff.lane && Math.abs(s.y - CONFIG.skiffY) < 52) {
      const risky = meteorIsNear(state, s.y);
      const result = awardCatch(state, s.kind, risky);
      const label = s.kind === 'golden' ? `+${result.gained} GOLD` : `+${result.gained}`;
      addFloatText(state, s.x, s.y - 30, label, s.kind === 'golden' ? '#ffd640' : '#4de8ff');
      if (risky) addFloatText(state, s.x, s.y - 56, 'RISKY!', '#ff9d5c');
      spawnBurst(state, s.x, s.y, s.kind === 'golden' ? '#ffd640' : '#4de8ff', s.kind === 'golden' ? 16 : 10);
      if (s.kind === 'golden') sound.catchGolden();
      else sound.catchShard();
      if (result.charged) {
        addFloatText(state, CONFIG.width / 2, 150, 'OVERDRIVE READY — SPACE!', '#7dffb0');
        sound.overdriveReady();
      }
      state.shards.splice(i, 1);
      continue;
    }
    // Missed: hit the deck. The streak breaks — that is the cost.
    if (s.y > CONFIG.groundY + 12) {
      if (state.combo > 0) {
        addFloatText(state, s.x, CONFIG.groundY - 24, 'MISS', '#9fb0dd');
        breakCombo(state);
      }
      spawnBurst(state, s.x, CONFIG.groundY, '#5a6aa0', 5);
      state.shards.splice(i, 1);
    }
  }
}
