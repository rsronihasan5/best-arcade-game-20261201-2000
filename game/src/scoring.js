// scoring.js — the whole points economy. One rule: catching pays, risk pays
// more, and a broken combo is the real cost of a mistake.
import { CONFIG } from './config.js';

export function multiplierFor(combo) {
  return 1 + Math.min(CONFIG.maxMultiplier - 1, Math.floor(combo / CONFIG.comboPerMultiplierStep));
}

export function refreshMultiplier(state) {
  state.multiplier = multiplierFor(state.combo);
  if (state.combo > state.bestCombo) state.bestCombo = state.combo;
}

// A shard caught. `risky` is true when a meteor is close by: danger pays.
export function awardCatch(state, kind, risky) {
  state.combo += 1;
  refreshMultiplier(state);
  const base = kind === 'golden' ? CONFIG.goldenShardPoints : CONFIG.shardPoints;
  let gained = base * state.multiplier;
  if (risky) gained += CONFIG.riskyCatchBonus;
  state.score += gained;
  // Every N catches in a row charges one overdrive cell.
  if (state.combo % CONFIG.comboPerOverdriveCell === 0 && state.overdriveCells < CONFIG.maxOverdriveCells) {
    state.overdriveCells += 1;
    return { gained, charged: true };
  }
  return { gained, charged: false };
}

// A missed shard or a hit breaks the streak. Cells survive a miss.
export function breakCombo(state) {
  state.combo = 0;
  refreshMultiplier(state);
}

// A hit also empties the overdrive cells: the blast is earned, not kept.
export function breakComboAndCells(state) {
  state.combo = 0;
  state.overdriveCells = 0;
  refreshMultiplier(state);
}

export function awardBlastClear(state, meteorCount) {
  const gained = meteorCount * CONFIG.blastMeteorPoints;
  state.score += gained;
  return gained;
}

export function awardDroneDown(state) {
  state.score += CONFIG.droneDownPoints;
  return CONFIG.droneDownPoints;
}

export function awardWaveClear(state) {
  const gained = CONFIG.waveClearPointsPerWave * state.wave;
  state.score += gained;
  return gained;
}
