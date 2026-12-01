// input.js — keyboard + mouse, edge-triggered. The game loop consumes each
// press exactly once, so a held key never double-fires and a click that moves
// the skiff never also fires a blast by accident.
import { CONFIG } from './config.js';

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.laneMoves = []; // -1 / +1, in press order
    this.blastQueued = false;
    this.startQueued = false;
    this.restartQueued = false;
    this.pauseQueued = false;
    this.muteQueued = false;
    this.clickedLane = -1; // lane index from the last mouse click, -1 = none
    this.clickedBlastButton = false;
    this.keysDown = new Set();

    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      const k = e.key;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') this.laneMoves.push(-1);
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') this.laneMoves.push(1);
      else if (k === ' ' || k === 'Spacebar') this.blastQueued = true;
      else if (k === 'Enter') this.startQueued = true;
      else if (k === 'r' || k === 'R') this.restartQueued = true;
      else if (k === 'p' || k === 'P' || k === 'Escape') this.pauseQueued = true;
      else if (k === 'm' || k === 'M') this.muteQueued = true;
      if ([' ', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(k)) e.preventDefault();
      this.keysDown.add(k);
    });

    canvas.addEventListener('pointerdown', (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * CONFIG.width;
      const y = ((e.clientY - rect.top) / rect.height) * CONFIG.height;
      // The overdrive button lives bottom-right; a tap there fires a blast.
      if (x > CONFIG.width - 210 && y > CONFIG.height - 110) {
        this.clickedBlastButton = true;
        return;
      }
      let best = -1;
      let bestDist = Infinity;
      CONFIG.lanes.forEach((lx, i) => {
        const d = Math.abs(x - lx);
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      });
      this.clickedLane = best;
      this.startQueued = true; // a click also starts from the title screen
    });
  }

  consumeLaneMove() {
    if (this.laneMoves.length === 0) return 0;
    return this.laneMoves.shift();
  }

  consumeBlast() {
    const v = this.blastQueued || this.clickedBlastButton;
    this.blastQueued = false;
    this.clickedBlastButton = false;
    return v;
  }

  consumeStart() {
    const v = this.startQueued;
    this.startQueued = false;
    return v;
  }

  consumeRestart() {
    const v = this.restartQueued;
    this.restartQueued = false;
    return v;
  }

  consumePause() {
    const v = this.pauseQueued;
    this.pauseQueued = false;
    return v;
  }

  consumeMute() {
    const v = this.muteQueued;
    this.muteQueued = false;
    return v;
  }

  consumeClickedLane() {
    const v = this.clickedLane;
    this.clickedLane = -1;
    return v;
  }

  clearQueues() {
    this.laneMoves.length = 0;
    this.blastQueued = false;
    this.startQueued = false;
    this.restartQueued = false;
    this.pauseQueued = false;
    this.muteQueued = false;
    this.clickedLane = -1;
    this.clickedBlastButton = false;
  }
}
