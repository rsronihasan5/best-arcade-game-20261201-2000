// config.js — every tunable number for STARFALL SALVAGE lives here, in one place.
// The playfield is a fixed 1280x800 stage; the page scales it to the window.
export const CONFIG = {
  width: 1280,
  height: 800,

  // Three salvage lanes. The skiff snaps between them.
  lanes: [320, 640, 960],
  laneWidth: 220,
  skiffY: 700,
  groundY: 772,
  spawnY: -48,

  // The skiff.
  skiffWidth: 96,
  skiffHeight: 54,
  skiffGlideRate: 22, // per second; lane changes feel instant but smooth
  invulnerableSeconds: 1.6,

  // Falling things.
  baseFallSpeed: 250, // px/s at wave 1
  fallSpeedPerWave: 30,
  baseSpawnInterval: 0.9, // seconds between spawns at wave 1
  spawnIntervalPerWave: 0.055,
  minSpawnInterval: 0.34,
  meteorChanceBase: 0.18,
  meteorChancePerWave: 0.04,
  meteorChanceMax: 0.55,
  goldenChance: 0.07, // of shard spawns, from wave 2 on

  // Waves.
  waveDurationSeconds: 30,
  waveClearBannerSeconds: 2.5,

  // The rival drone.
  rivalIntervalBase: 11, // seconds between sweeps at wave 1
  rivalIntervalPerWave: 0.7,
  rivalIntervalMin: 6,
  rivalTelegraphSeconds: 1.4,
  rivalDiveSpeed: 1500,

  // Combo + overdrive economy.
  comboPerOverdriveCell: 3, // catches in a row that charge one cell
  maxOverdriveCells: 3,
  comboPerMultiplierStep: 4, // every 4 combo adds +1x
  maxMultiplier: 5,

  // Scoring.
  shardPoints: 10,
  goldenShardPoints: 50,
  blastMeteorPoints: 15,
  riskyCatchBonus: 25,
  riskyCatchRange: 150, // a meteor this close (px) makes a catch risky
  droneDownPoints: 100,
  waveClearPointsPerWave: 100,

  hullLives: 3,
};

export const COLORS = {
  spaceTop: '#070b1d',
  spaceBottom: '#131a3a',
  laneLine: 'rgba(120, 170, 255, 0.16)',
  laneHot: 'rgba(255, 214, 64, 0.22)',
  ground: '#1c2450',
  groundEdge: '#3b4a8f',
  skiffHull: '#e8f1ff',
  skiffAccent: '#37e0ff',
  skiffGlow: '#1b8cff',
  shard: '#4de8ff',
  shardCore: '#d8fbff',
  golden: '#ffd640',
  goldenCore: '#fff3c4',
  meteorPebble: '#b0703a',
  meteorBoulder: '#c23b2e',
  meteorComet: '#ff7a1a',
  rivalBody: '#ff2e63',
  rivalEye: '#ffe600',
  text: '#eef3ff',
  textDim: '#9fb0dd',
  danger: '#ff4d5e',
  ok: '#58e6a0',
  hudPanel: 'rgba(7, 11, 29, 0.72)',
  hudEdge: 'rgba(120, 170, 255, 0.35)',
};

export const GAME_NAME = 'STARFALL SALVAGE';
export const RIVAL_NAME = 'RUSTJAW';
