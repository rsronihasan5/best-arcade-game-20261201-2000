// waves.js — the escalation. Each wave lasts 30 seconds; the spawn patterns
// get faster, denser and meaner, and every wave ends with a clear bonus.
// Patterns are the readable part of the difficulty: a wall always leaves one
// safe lane, a trail always arcs across the lanes in order.
import { CONFIG } from './config.js';
import { spawnShard } from './shards.js';
import { spawnMeteor } from './meteors.js';
import { awardWaveClear } from './scoring.js';
import { beginWaveClear } from './state.js';
import { addFloatText } from './fx.js';

export function fallSpeedForWave(wave) {
  return CONFIG.baseFallSpeed + (wave - 1) * CONFIG.fallSpeedPerWave;
}

export function spawnIntervalForWave(wave) {
  return Math.max(
    CONFIG.minSpawnInterval,
    CONFIG.baseSpawnInterval - (wave - 1) * CONFIG.spawnIntervalPerWave,
  );
}

export function meteorChanceForWave(wave) {
  return Math.min(CONFIG.meteorChanceMax, CONFIG.meteorChanceBase + (wave - 1) * CONFIG.meteorChancePerWave);
}

function dropShard(state, lane, speed) {
  const golden = state.wave >= 2 && state.rng.chance(CONFIG.goldenChance);
  spawnShard(state, lane, golden ? 'golden' : 'shard');
  const s = state.shards[state.shards.length - 1];
  s.vy = speed * state.rng.range(0.9, 1.15);
}

function dropMeteor(state, lane, speed, kind) {
  spawnMeteor(state, lane, kind);
  const m = state.meteors[state.meteors.length - 1];
  const mult = kind === 'boulder' ? 0.72 : kind === 'comet' ? 1.35 : 1.1;
  m.vy = speed * mult * state.rng.range(0.95, 1.1);
}

function runPattern(state, speed) {
  const wave = state.wave;
  const step = state.patternStep;
  state.patternStep += 1;
  const roll = state.rng.next();
  const r = state.rng;

  // Wave 1 teaches one pattern at a time. Later waves mix them.
  if (wave === 1) {
    if (step % 4 === 3) {
      const safe = r.int(0, 2);
      [0, 1, 2].forEach((lane) => {
        if (lane === safe) dropShard(state, lane, speed);
        else dropMeteor(state, lane, speed, 'pebble');
      });
      return;
    }
    dropShard(state, r.int(0, 2), speed);
    return;
  }

  if (roll < 0.24) {
    // Trail: three shards arcing across the lanes, left to right or reverse.
    const dir = r.chance(0.5) ? 1 : -1;
    const start = dir === 1 ? 0 : 2;
    for (let i = 0; i < 3; i++) {
      dropShard(state, start + dir * i, speed * (1 + i * 0.08));
    }
  } else if (roll < 0.44) {
    // Wall: meteors in two lanes, a shard in the one safe lane.
    const safe = r.int(0, 2);
    [0, 1, 2].forEach((lane) => {
      if (lane === safe) dropShard(state, lane, speed);
      else dropMeteor(state, lane, speed, r.chance(0.25) ? 'boulder' : 'pebble');
    });
  } else if (roll < 0.60) {
    // Rain: shards everywhere, one meteor to dodge.
    [0, 1, 2].forEach((lane) => dropShard(state, lane, speed));
    dropMeteor(state, r.int(0, 2), speed, 'pebble');
  } else if (roll < 0.76) {
    // Zigzag: a weaving comet plus two shards.
    dropMeteor(state, r.int(0, 2), speed, 'comet');
    dropShard(state, r.int(0, 2), speed);
    dropShard(state, r.int(0, 2), speed);
  } else if (roll < 0.88) {
    // Gauntlet: boulder, pebble, and a golden shard in the gap.
    const lanes = [0, 1, 2];
    const goldenLane = lanes.splice(r.int(0, 2), 1)[0];
    dropMeteor(state, lanes[0], speed, 'boulder');
    dropMeteor(state, lanes[1], speed, 'pebble');
    spawnShard(state, goldenLane, 'golden');
    const s = state.shards[state.shards.length - 1];
    s.vy = speed;
  } else {
    // Pair: two shards, sometimes with a meteor between them.
    const a = r.int(0, 2);
    let b = r.int(0, 2);
    if (b === a) b = (a + 1) % 3;
    dropShard(state, a, speed);
    dropShard(state, b, speed);
    if (r.chance(meteorChanceForWave(wave))) dropMeteor(state, 3 - a - b, speed, 'pebble');
  }
}

export function updateWaveScheduler(state, dt, sound) {
  state.waveTime += dt;
  if (state.waveTime >= CONFIG.waveDurationSeconds) {
    const gained = awardWaveClear(state);
    addFloatText(state, CONFIG.width / 2, 260, `WAVE ${state.wave} CLEAR! +${gained}`, '#7dffb0');
    sound.waveClear();
    beginWaveClear(state);
    return;
  }
  state.spawnTimer -= dt;
  if (state.spawnTimer <= 0) {
    runPattern(state, fallSpeedForWave(state.wave));
    state.spawnTimer = spawnIntervalForWave(state.wave) * state.rng.range(0.85, 1.2);
  }
}
