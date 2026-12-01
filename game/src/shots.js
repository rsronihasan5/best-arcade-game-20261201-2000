// shots.js — deterministic screenshot staging. `?shot=title|play|blast|over`
// sets the game to one fixed, staged scene and renders a single frozen frame,
// so a screenshot is a real render of the game's own code at a known moment.
// With no ?shot= parameter the game plays normally.
import { CONFIG } from './config.js';
import { startGame, endGame } from './state.js';
import { spawnShard } from './shards.js';
import { spawnMeteor } from './meteors.js';
import { spawnRing, addFloatText, spawnBurst } from './fx.js';

function place(state, list) {
  for (const item of list) {
    if (item.kind === 'shard' || item.kind === 'golden') {
      spawnShard(state, item.lane, item.kind);
      const s = state.shards[state.shards.length - 1];
      s.y = item.y;
      s.vy = 280;
    } else {
      spawnMeteor(state, item.lane, item.kind);
      const m = state.meteors[state.meteors.length - 1];
      m.y = item.y;
      m.vy = 300;
    }
  }
}

function stagePlay(state) {
  startGame(state);
  state.score = 1240;
  state.combo = 7;
  state.multiplier = 2;
  state.wave = 3;
  state.overdriveCells = 2;
  state.time = 42.5;
  // A busy mid-wave moment: shards to catch, meteors to dodge, the rival
  // telegraphing its next dive in lane 0.
  place(state, [
    { kind: 'shard', lane: 1, y: 300 },
    { kind: 'shard', lane: 2, y: 210 },
    { kind: 'golden', lane: 0, y: 290 },
    { kind: 'shard', lane: 1, y: 470 },
    { kind: 'pebble', lane: 2, y: 330 },
    { kind: 'boulder', lane: 0, y: 480 },
    { kind: 'comet', lane: 1, y: 120 },
    { kind: 'pebble', lane: 2, y: 560 },
  ]);
  state.rival.state = 'telegraph';
  state.rival.lane = 0;
  state.rival.x = CONFIG.lanes[0];
  state.rival.y = 170;
  state.rival.telegraph = 1.0;
  state.skiff.lane = 1;
  state.skiff.x = CONFIG.lanes[1];
  state.skiff.targetX = CONFIG.lanes[1];
  addFloatText(state, 640, 260, '+20', '#4de8ff');
}

function stageBlast(state) {
  startGame(state);
  state.score = 1980;
  state.combo = 11;
  state.bestCombo = 11;
  state.multiplier = 3;
  state.wave = 4;
  state.overdriveCells = 1;
  state.time = 96.0;
  place(state, [
    { kind: 'shard', lane: 0, y: 180 },
    { kind: 'shard', lane: 2, y: 240 },
    { kind: 'golden', lane: 1, y: 150 },
    { kind: 'pebble', lane: 0, y: 380 },
    { kind: 'boulder', lane: 2, y: 330 },
    { kind: 'comet', lane: 1, y: 420 },
  ]);
  // The blast itself: a shockwave ring mid-expansion, flash, meteors bursting.
  spawnRing(state, CONFIG.lanes[1], CONFIG.skiffY, '#7dffb0');
  const ring = state.rings[0];
  ring.radius = 320;
  ring.life = 0.3;
  state.blastFlash = 0.5;
  state.shake = 6;
  spawnBurst(state, CONFIG.lanes[0], 380, '#b0703a', 14);
  spawnBurst(state, CONFIG.lanes[2], 330, '#c23b2e', 14);
  addFloatText(state, 640, 300, '+15  +15  +15', '#7dffb0');
  addFloatText(state, 640, 340, 'OVERDRIVE BLAST!', '#7dffb0');
  state.skiff.lane = 1;
  state.skiff.x = CONFIG.lanes[1];
  state.skiff.targetX = CONFIG.lanes[1];
}

function stageOver(state) {
  startGame(state);
  state.score = 2480;
  state.combo = 0;
  state.bestCombo = 12;
  state.wave = 4;
  state.hull = 0;
  state.overdriveCells = 0;
  state.time = 130.0;
  endGame(state, 'A boulder smashed the skiff on wave 4.');
}

export function shotName() {
  const params = new URLSearchParams(window.location.search);
  return params.get('shot');
}

export function stageShot(state, name) {
  if (name === 'play') stagePlay(state);
  else if (name === 'blast') stageBlast(state);
  else if (name === 'over') stageOver(state);
  // 'title' and anything else: the plain title scene, untouched.
}
