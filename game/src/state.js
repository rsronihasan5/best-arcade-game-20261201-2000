// state.js — the single game-state object and the transitions between modes.
// Every system reads and writes this one object; nothing keeps a second copy.
import { CONFIG } from './config.js';
import { makeRng } from './rng.js';

export function createState() {
  return {
    mode: 'title', // title | playing | paused | waveclear | gameover
    score: 0,
    combo: 0,
    bestCombo: 0,
    multiplier: 1,
    hull: CONFIG.hullLives,
    wave: 1,
    overdriveCells: 0,
    time: 0,
    waveTime: 0,
    waveClearTime: 0,
    shake: 0,
    flash: 0, // red hit flash, 0..1
    blastFlash: 0, // white blast flash, 0..1
    muted: false,
    // Entities.
    skiff: { lane: 1, x: CONFIG.lanes[1], targetX: CONFIG.lanes[1], invulnerable: 0, bob: 0 },
    shards: [],
    meteors: [],
    particles: [],
    rings: [],
    texts: [],
    rival: {
      state: 'idle', // idle | telegraph | dive | gone
      lane: 1,
      x: 0,
      y: -80,
      timer: 6,
      telegraph: 0,
      side: 1,
    },
    stars: [],
    rng: makeRng(20261201),
    spawnTimer: 0.6,
    patternStep: 0,
    finalScore: 0,
    finalWave: 1,
    finalBestCombo: 0,
    reason: '', // why the run ended, shown on the game-over screen
  };
}

export function resetRun(state) {
  state.score = 0;
  state.combo = 0;
  state.bestCombo = 0;
  state.multiplier = 1;
  state.hull = CONFIG.hullLives;
  state.wave = 1;
  state.overdriveCells = 0;
  state.time = 0;
  state.waveTime = 0;
  state.shake = 0;
  state.flash = 0;
  state.blastFlash = 0;
  state.skiff.lane = 1;
  state.skiff.x = CONFIG.lanes[1];
  state.skiff.targetX = CONFIG.lanes[1];
  state.skiff.invulnerable = 0;
  state.shards.length = 0;
  state.meteors.length = 0;
  state.particles.length = 0;
  state.rings.length = 0;
  state.texts.length = 0;
  state.rival.state = 'idle';
  state.rival.timer = 6;
  state.rival.y = -80;
  state.rng = makeRng(20261201 + state.wave);
  state.spawnTimer = 0.6;
  state.patternStep = 0;
  state.reason = '';
}

export function startGame(state) {
  resetRun(state);
  state.mode = 'playing';
}

export function beginWaveClear(state) {
  state.mode = 'waveclear';
  state.waveClearTime = 0;
}

export function advanceWave(state) {
  state.wave += 1;
  state.waveTime = 0;
  state.spawnTimer = 0.5;
  state.rival.state = 'idle';
  state.rival.timer = Math.max(4, 8 - state.wave * 0.5);
  state.mode = 'playing';
}

export function endGame(state, reason) {
  state.mode = 'gameover';
  state.finalScore = state.score;
  state.finalWave = state.wave;
  state.finalBestCombo = state.bestCombo;
  state.reason = reason;
}
