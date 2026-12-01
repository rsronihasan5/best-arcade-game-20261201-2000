// main.js — the game loop and the wiring. Fixed 60 Hz updates, render every
// animation frame, one input queue, one state object. Also fires the overdrive
// blast and exposes a small read-only debug handle for play-testing.
import { CONFIG } from './config.js';
import { createState, startGame, advanceWave, endGame } from './state.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { updateSkiff, moveSkiffToLane, nudgeSkiff } from './skiff.js';
import { updateShards } from './shards.js';
import { updateMeteors } from './meteors.js';
import { updateRival, blastHitsRival } from './rival.js';
import { updateWaveScheduler } from './waves.js';
import { awardBlastClear, awardDroneDown } from './scoring.js';
import { updateFx, spawnRing, spawnBurst, addFloatText } from './fx.js';
import { render, initStars } from './render.js';
import { shotName, stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CONFIG.width;
canvas.height = CONFIG.height;

const state = createState();
const sound = new SoundBank();
const input = new Input(canvas);
initStars(state);

function fireOverdrive() {
  if (state.mode !== 'playing' || state.overdriveCells <= 0) return;
  state.overdriveCells -= 1;
  const cleared = state.meteors.length;
  for (const m of state.meteors) spawnBurst(state, m.x, m.y, '#ffd640', 10);
  state.meteors.length = 0;
  if (cleared > 0) {
    const gained = awardBlastClear(state, cleared);
    addFloatText(state, CONFIG.width / 2, 240, `BLAST! +${gained}`, '#7dffb0');
  }
  if (blastHitsRival(state, sound)) awardDroneDown(state);
  spawnRing(state, state.skiff.x, CONFIG.skiffY, '#7dffb0');
  state.blastFlash = 1;
  state.shake = 10;
  sound.blast();
}

function update(dt) {
  state.time += dt;
  // The starfield always drifts, even on the title screen.
  for (const s of state.stars) {
    s.y += s.speed * dt;
    s.twinkle += dt;
    if (s.y > CONFIG.height) {
      s.y = -2;
      s.x = state.rng.range(0, CONFIG.width);
    }
  }
  updateFx(state, dt);

  if (input.consumeMute()) {
    state.muted = !state.muted;
    sound.setMuted(state.muted);
  }

  if (state.mode === 'title') {
    state.skiff.bob += dt;
    if (input.consumeStart()) {
      sound.ensure();
      sound.click();
      startGame(state);
    }
    return;
  }

  if (state.mode === 'gameover') {
    if (input.consumeRestart() || input.consumeStart()) {
      sound.ensure();
      sound.click();
      startGame(state);
    }
    return;
  }

  if (state.mode === 'paused') {
    if (input.consumePause() || input.consumeStart()) {
      state.mode = 'playing';
      sound.click();
    }
    if (input.consumeRestart()) {
      sound.click();
      startGame(state);
    }
    return;
  }

  if (state.mode === 'waveclear') {
    state.waveClearTime += dt;
    updateSkiff(state.skiff, dt);
    if (state.waveClearTime >= CONFIG.waveClearBannerSeconds) advanceWave(state);
    return;
  }

  // Playing.
  let move = input.consumeLaneMove();
  while (move !== 0) {
    nudgeSkiff(state.skiff, move);
    move = input.consumeLaneMove();
  }
  const clickedLane = input.consumeClickedLane();
  if (clickedLane >= 0) moveSkiffToLane(state.skiff, clickedLane);
  if (input.consumeBlast()) fireOverdrive();
  if (input.consumePause()) {
    state.mode = 'paused';
    return;
  }
  if (input.consumeRestart()) {
    startGame(state);
    return;
  }

  updateSkiff(state.skiff, dt);
  updateWaveScheduler(state, dt, sound);
  if (state.mode !== 'playing') return; // the wave may just have cleared
  updateShards(state, dt, sound);
  updateMeteors(state, dt, sound);
  updateRival(state, dt, sound);
}

// Fixed-timestep loop: the same update, 60 times a second, whatever the
// display's refresh rate.
let last = performance.now();
let acc = 0;
const STEP = 1 / 60;
function frame(now) {
  const elapsed = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += elapsed;
  while (acc >= STEP) {
    update(STEP);
    acc -= STEP;
  }
  render(state, ctx);
  requestAnimationFrame(frame);
}

// A staged screenshot renders one frozen frame and never starts the loop.
// Only the title scene gets settle-updates (drifting starfield, bobbing
// skiff); staged play/blast/over scenes render exactly as placed.
const shot = shotName();
if (shot) {
  stageShot(state, shot);
  if (shot === 'title') {
    for (let i = 0; i < 90; i++) update(STEP);
  }
  render(state, ctx);
} else {
  requestAnimationFrame(frame);
}

// Read-only handle for play-testing (score, mode, entity counts).
window.__starfall = {
  get mode() {
    return state.mode;
  },
  get score() {
    return state.score;
  },
  get combo() {
    return state.combo;
  },
  get hull() {
    return state.hull;
  },
  get wave() {
    return state.wave;
  },
  get overdriveCells() {
    return state.overdriveCells;
  },
  get shards() {
    return state.shards.length;
  },
  get meteors() {
    return state.meteors.length;
  },
  get rival() {
    return state.rival.state;
  },
  get skiffLane() {
    return state.skiff.lane;
  },
  get shardLanes() {
    return state.shards.map((s) => ({ lane: s.lane, y: Math.round(s.y), kind: s.kind }));
  },
  get meteorLanes() {
    return state.meteors.map((m) => ({ lane: m.lane, y: Math.round(m.y), kind: m.kind }));
  },
  get rivalLane() {
    return state.rival.state === 'idle' || state.rival.state === 'gone' ? -1 : state.rival.lane;
  },
};
