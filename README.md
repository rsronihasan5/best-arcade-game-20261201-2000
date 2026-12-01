[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/rsronihasan5/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/rsronihasan5/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/c/best-arcade-game-20261201-2000)

# STARFALL SALVAGE — a three-lane arcade game

An original arcade game in vanilla JS + Canvas 2D. No libraries, no network:
every script is a file under `game/` (sounds are WebAudio tones, made at run
time). Built for the make.fun best arcade game bounty.

## How to play

You pilot a salvage skiff across three lanes of a falling-debris field.

- **Catch** the falling star-shards (cyan diamonds) for points. **Dodge**
  the meteors — pebbles (small, fast, grey), boulders (big, slow, cracked
  red), comets (orange fireballs that zigzag between lanes).
- **RUSTJAW**, the rival salvage drone, never ambushes: it marks its lane
  with flashing chevrons and hovers above it for 1.4 seconds, then dives
  straight down that lane. Leave the lane and it misses you.
- **Combo + overdrive:** every 3 shards caught in a row charges one
  overdrive cell (max 3). Press SPACE with a charged cell to fire a blast
  that clears every meteor on screen. Missing a shard breaks the combo; a
  hit breaks the combo and empties the cells.
- **Waves:** each wave lasts 30 seconds, then pays a clear bonus. Falls get
  faster, spawns denser, meteors more common, and RUSTJAW dives twice from
  wave 3. You have 3 hull lives; the game ends at zero.

## Scoring

- Shard: **10 × combo multiplier**; golden shard: **50 × multiplier**
- Multiplier: **1 + floor(combo / 4)**, up to **×5**
- Risky catch (a meteor within 150 px): **+25**
- Overdrive blast clears a meteor: **+15** each; blasting RUSTJAW
  mid-dive: **+100**
- Wave clear: **+100 × wave**
- Game over shows the final score, the best combo and the wave reached.

## Controls

- **← →** or **A / D** — switch lanes (same-frame); **click a lane** to move
  there
- **SPACE** — overdrive blast (or click the ◉ BLAST button, bottom right)
- **R** — instant restart, any time; **P / Esc** — pause; **M** — mute

## Play it

```sh
node serve.ts   # http://localhost:8080
```

## What was verified

- Play-tested in headless Chromium with real keyboard input: started a run,
  switched lanes, caught shards, fired the overdrive, took a hit, reached
  game over and restarted with R.
- Loaded with the network blocked: zero failed requests, zero console errors.
- `main.ts` run twice via `MAKEFUN_OUTPUT_DIR` produces byte-identical
  output, and run as uid 65534 on both a fresh and a populated output
  directory.
- `dossier.json` is byte-for-byte what `buildDossier` writes; game/ is
  within its file and size caps; all 4 screenshots are real renders of the
  game's own code, ≤256 KiB each, 1280×800.
- Repository created after the competition opened (Dec 1, 2026 20:00 UTC).
