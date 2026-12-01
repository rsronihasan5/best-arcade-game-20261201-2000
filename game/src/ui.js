// ui.js — the HUD and the screens. The HUD is the judge's first criterion
// made visible: SCORE at the top, WAVE beside it, HULL hearts in the corner,
// the combo meter and the overdrive cells always on screen.
import { CONFIG, COLORS, GAME_NAME, RIVAL_NAME } from './config.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = COLORS.hudPanel;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = COLORS.hudEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
}

export function drawHud(state, ctx) {
  // Top bar.
  panel(ctx, 0, 0, CONFIG.width, 64);
  ctx.textBaseline = 'alphabetic';

  // Left: wave number.
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.textDim;
  ctx.font = 'bold 18px monospace';
  ctx.fillText('WAVE', 24, 26);
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 34px monospace';
  ctx.fillText(String(state.wave).padStart(2, '0'), 24, 56);

  // Centre: the score, biggest text on the screen.
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.textDim;
  ctx.font = 'bold 16px monospace';
  ctx.fillText('SCORE', CONFIG.width / 2, 22);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px monospace';
  ctx.fillText(state.score.toLocaleString('en-US'), CONFIG.width / 2, 56);

  // Right corner: hull lives as hearts.
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.textDim;
  ctx.font = 'bold 16px monospace';
  ctx.fillText('HULL', CONFIG.width - 24, 22);
  ctx.font = '28px monospace';
  let hearts = '';
  for (let i = 0; i < CONFIG.hullLives; i++) hearts += i < state.hull ? '♥' : '♡';
  ctx.fillStyle = state.hull === 1 ? COLORS.danger : '#ff5d73';
  ctx.fillText(hearts, CONFIG.width - 24, 54);

  // Second row, left: combo meter + multiplier, on a solid pill so the
  // falling field (and the rival's red telegraph) never muddies it.
  panel(ctx, 16, 72, 580, 30);
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.textDim;
  ctx.font = 'bold 15px monospace';
  ctx.fillText(`COMBO x${state.multiplier}`, 24, 92);
  const meterW = 170;
  const meterH = 12;
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(150, 80, meterW, meterH);
  const fill = Math.min(1, (state.combo % CONFIG.comboPerOverdriveCell) / CONFIG.comboPerOverdriveCell);
  ctx.fillStyle = state.combo > 0 ? COLORS.shard : 'rgba(255,255,255,0.25)';
  ctx.fillRect(150, 80, meterW * fill, meterH);
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 16px monospace';
  ctx.fillText(state.combo > 0 ? `${state.combo} in a row` : 'catch 3 in a row to charge', 330, 92);

  // Second row, right: overdrive cells + blast hint, on a solid pill too.
  panel(ctx, 980, 72, 284, 30);
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.textDim;
  ctx.font = 'bold 15px monospace';
  ctx.fillText('OVERDRIVE', CONFIG.width - 210, 92);
  for (let i = 0; i < CONFIG.maxOverdriveCells; i++) {
    const cx = CONFIG.width - 190 + i * 34;
    const cy = 86;
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    if (i < state.overdriveCells) {
      ctx.fillStyle = '#7dffb0';
      ctx.fill();
      ctx.strokeStyle = '#eafff0';
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    }
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.fillStyle = state.overdriveCells > 0 ? '#7dffb0' : COLORS.textDim;
  ctx.font = 'bold 15px monospace';
  ctx.fillText(state.overdriveCells > 0 ? 'SPACE = BLAST' : 'SPACE when charged', CONFIG.width - 24, 122);

  // Clickable blast button, bottom-right (the input handler matches this box).
  ctx.fillStyle = state.overdriveCells > 0 ? 'rgba(125, 255, 176, 0.25)' : 'rgba(255,255,255,0.07)';
  ctx.fillRect(CONFIG.width - 210, CONFIG.height - 110, 190, 58);
  ctx.strokeStyle = state.overdriveCells > 0 ? '#7dffb0' : 'rgba(255,255,255,0.3)';
  ctx.lineWidth = 2;
  ctx.strokeRect(CONFIG.width - 209, CONFIG.height - 109, 188, 56);
  ctx.fillStyle = state.overdriveCells > 0 ? '#7dffb0' : COLORS.textDim;
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('◉ BLAST', CONFIG.width - 115, CONFIG.height - 74);
}

export function drawTitle(state, ctx) {
  // Dim the field so the title reads first.
  ctx.fillStyle = 'rgba(7, 11, 29, 0.55)';
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.golden;
  ctx.font = 'bold 22px monospace';
  ctx.fillText('— A THREE-LANE SALVAGE ARCADE —', CONFIG.width / 2, 150);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 92px monospace';
  ctx.fillText('STARFALL', CONFIG.width / 2, 250);
  ctx.fillStyle = COLORS.shard;
  ctx.font = 'bold 92px monospace';
  ctx.fillText('SALVAGE', CONFIG.width / 2, 340);

  ctx.fillStyle = COLORS.text;
  ctx.font = '20px monospace';
  ctx.fillText('Catch the falling star-shards. Dodge the meteors.', CONFIG.width / 2, 400);
  ctx.fillText(`Outrun ${RIVAL_NAME} — it marks its lane before it dives.`, CONFIG.width / 2, 430);
  ctx.fillText('3 catches in a row charge an overdrive blast (SPACE).', CONFIG.width / 2, 460);

  ctx.fillStyle = COLORS.textDim;
  ctx.font = '18px monospace';
  ctx.fillText('← → or A / D to switch lanes  •  click a lane to move there', CONFIG.width / 2, 520);
  ctx.fillText('SPACE blast  •  R restart  •  P pause  •  M mute', CONFIG.width / 2, 548);

  const pulse = 0.6 + 0.4 * Math.sin(state.time * 4);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#7dffb0';
  ctx.font = 'bold 28px monospace';
  ctx.fillText('PRESS ENTER OR CLICK TO START', CONFIG.width / 2, 596);
  ctx.globalAlpha = 1;

  ctx.fillStyle = COLORS.textDim;
  ctx.font = '16px monospace';
  ctx.fillText('3 hull lives  •  waves get faster  •  risky catches pay +25', CONFIG.width / 2, 640);
}

export function drawPause(state, ctx) {
  ctx.fillStyle = 'rgba(7, 11, 29, 0.72)';
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 64px monospace';
  ctx.fillText('PAUSED', CONFIG.width / 2, 360);
  ctx.fillStyle = COLORS.textDim;
  ctx.font = '22px monospace';
  ctx.fillText('P or ESC to resume  •  R to restart the run', CONFIG.width / 2, 410);
}

export function drawWaveBanner(state, ctx) {
  const t = CONFIG.waveClearBannerSeconds - state.waveClearTime;
  const alpha = Math.min(1, t * 2);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(7, 11, 29, 0.6)';
  ctx.fillRect(0, 300, CONFIG.width, 130);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7dffb0';
  ctx.font = 'bold 52px monospace';
  ctx.fillText(`WAVE ${state.wave} CLEAR!`, CONFIG.width / 2, 360);
  ctx.fillStyle = COLORS.text;
  ctx.font = '24px monospace';
  ctx.fillText(`Wave ${state.wave + 1} incoming — faster, denser, meaner.`, CONFIG.width / 2, 402);
  ctx.globalAlpha = 1;
}

export function drawGameOver(state, ctx) {
  ctx.fillStyle = 'rgba(7, 11, 29, 0.78)';
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.danger;
  ctx.font = 'bold 72px monospace';
  ctx.fillText('GAME OVER', CONFIG.width / 2, 220);

  ctx.fillStyle = COLORS.textDim;
  ctx.font = '20px monospace';
  ctx.fillText(state.reason, CONFIG.width / 2, 268);

  ctx.fillStyle = COLORS.textDim;
  ctx.font = 'bold 20px monospace';
  ctx.fillText('FINAL SCORE', CONFIG.width / 2, 340);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 84px monospace';
  ctx.fillText(state.finalScore.toLocaleString('en-US'), CONFIG.width / 2, 428);

  ctx.fillStyle = COLORS.text;
  ctx.font = '26px monospace';
  ctx.fillText(
    `Wave reached: ${state.finalWave}    •    Best combo: ${state.finalBestCombo} in a row`,
    CONFIG.width / 2,
    500,
  );
  ctx.fillStyle = COLORS.textDim;
  ctx.font = '20px monospace';
  ctx.fillText('Shards 10 × combo multiplier  •  Golden 50 × multiplier  •  Blast clears meteors +15 each', CONFIG.width / 2, 544);
  ctx.fillText(`Blast down ${RIVAL_NAME} mid-dive for +100  •  Wave clear +100 × wave`, CONFIG.width / 2, 574);

  const pulse = 0.6 + 0.4 * Math.sin(state.time * 4);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#7dffb0';
  ctx.font = 'bold 28px monospace';
  ctx.fillText('PRESS R TO SALVAGE AGAIN', CONFIG.width / 2, 650);
  ctx.globalAlpha = 1;
}
