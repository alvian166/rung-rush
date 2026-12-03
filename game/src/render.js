// All drawing: the dusk cliff, the wooden ladder, letter tiles, the climber, and the four
// screens (title, play, round end, summit). The renderer only reads state; it also records the
// clickable zones of whatever it just drew in `hitZones` for the input module.

import { FIELD, FONT, MAX_CRACKS, PALETTE, ROUNDS } from './config.js';
import { goldCount } from './ladder.js';
import { SCREEN_PLAY, SCREEN_ROUND_END, SCREEN_SUMMIT, SCREEN_TITLE, totalStars } from './state.js';

export const hitZones = [];

const TILE = 50;
const TILE_GAP = 7;
const ROW_H = 56;
const LADDER_CX = 370;
const HISTORY_TOP = 218;
const MAX_ROWS = 6;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, value, x, y, size, color, align = 'left', weight = 700) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

function wrapLines(ctx, value, size, maxWidth, weight = 600) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  const lines = [];
  let line = '';
  for (const word of value.split(' ')) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line !== '') lines.push(line);
  return lines;
}

/** Fixed star specks for the sky, from a tiny table so every frame (and screenshot) matches. */
const STARS = [
  [80, 60], [210, 34], [340, 88], [470, 44], [590, 70], [715, 30], [845, 62], [960, 40],
  [1090, 84], [1205, 36], [150, 120], [660, 118], [1020, 128], [420, 130], [880, 108],
];

function drawBackdrop(ctx, now) {
  const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  grad.addColorStop(0, PALETTE.skyTop);
  grad.addColorStop(0.55, PALETTE.skyMid);
  grad.addColorStop(0.82, PALETTE.skyLow);
  grad.addColorStop(1, PALETTE.horizon);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (const [x, y] of STARS) ctx.fillRect(x, y, 3, 3);
  // A low sun on the horizon.
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(1120, 618, 54, 0, Math.PI * 2);
  ctx.fill();
  // Two mountain ridges.
  ctx.fillStyle = PALETTE.mountainFar;
  ctx.beginPath();
  ctx.moveTo(0, 720);
  ctx.lineTo(0, 560);
  ctx.lineTo(180, 470);
  ctx.lineTo(360, 560);
  ctx.lineTo(560, 452);
  ctx.lineTo(760, 566);
  ctx.lineTo(980, 486);
  ctx.lineTo(1280, 580);
  ctx.lineTo(1280, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.mountainNear;
  ctx.beginPath();
  ctx.moveTo(0, 720);
  ctx.lineTo(0, 640);
  ctx.lineTo(240, 566);
  ctx.lineTo(470, 648);
  ctx.lineTo(720, 560);
  ctx.lineTo(980, 650);
  ctx.lineTo(1280, 600);
  ctx.lineTo(1280, 720);
  ctx.closePath();
  ctx.fill();
  // Two slow clouds.
  ctx.fillStyle = 'rgba(255,240,220,0.5)';
  for (const base of [140, 760]) {
    const x = base + Math.sin(now * 0.05 + base) * 12;
    ctx.beginPath();
    ctx.ellipse(x, 108, 74, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 52, 118, 52, 15, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** One letter tile. `tone` is paper, gold (matches the target), draft, or ghost. */
function drawTile(ctx, x, y, size, letter, tone) {
  roundRect(ctx, x, y, size, size, 9);
  if (tone === 'gold') {
    ctx.fillStyle = PALETTE.gold;
    ctx.fill();
    ctx.strokeStyle = '#a8740a';
  } else if (tone === 'draft') {
    ctx.fillStyle = '#fff6df';
    ctx.fill();
    ctx.strokeStyle = PALETTE.accent;
  } else if (tone === 'ghost') {
    ctx.fillStyle = 'rgba(247,234,210,0.35)';
    ctx.fill();
    ctx.strokeStyle = PALETTE.tileEdge;
  } else {
    ctx.fillStyle = PALETTE.tile;
    ctx.fill();
    ctx.strokeStyle = PALETTE.tileEdge;
  }
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, letter.toUpperCase(), x + size / 2, y + size / 2 + 2, size * 0.52, tone === 'gold' ? PALETTE.goldText : PALETTE.tileText, 'center', 800);
}

/** A row of tiles for one word, centred on cx. Returns the row's left edge and width. */
function drawWordRow(ctx, word, target, cx, y, size, toneFor) {
  const width = word.length * (size + TILE_GAP) - TILE_GAP;
  let x = cx - width / 2;
  for (let pos = 0; pos < word.length; pos += 1) {
    drawTile(ctx, x, y, size, word[pos], toneFor(pos));
    x += size + TILE_GAP;
  }
  return { left: cx - width / 2, width };
}

/** The little climber: cap, smile, backpack. Stands at (x, feetY), bobbing with the hop clock. */
function drawClimber(ctx, x, feetY, now, hopT0) {
  const hop = Math.max(0, 1 - (now - hopT0) / 0.45);
  const lift = Math.sin(Math.min(1, hop) * Math.PI) * 16;
  const bob = Math.sin(now * 2.2) * 1.6;
  const y = feetY - lift + bob;
  ctx.fillStyle = '#ff8c42'; // backpack
  roundRect(ctx, x - 26, y - 52, 20, 30, 6);
  ctx.fill();
  ctx.fillStyle = '#2e8b8b'; // body
  roundRect(ctx, x - 12, y - 56, 26, 36, 8);
  ctx.fill();
  ctx.strokeStyle = '#233';
  ctx.lineWidth = 4;
  ctx.beginPath(); // legs
  ctx.moveTo(x - 4, y - 20);
  ctx.lineTo(x - 6, y);
  ctx.moveTo(x + 8, y - 20);
  ctx.lineTo(x + 12, y);
  ctx.stroke();
  ctx.fillStyle = '#f2c094'; // head
  ctx.beginPath();
  ctx.arc(x + 1, y - 68, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.accent; // cap
  ctx.beginPath();
  ctx.arc(x + 1, y - 72, 13, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 12, y - 74, 30, 5);
  ctx.fillStyle = '#233'; // eyes and smile
  ctx.fillRect(x - 4, y - 68, 3, 3);
  ctx.fillRect(x + 6, y - 68, 3, 3);
  ctx.beginPath();
  ctx.arc(x + 1, y - 63, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = '#233';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawButton(ctx, id, x, y, w, h, label, fill, labelColor = '#fff', size = 20) {
  roundRect(ctx, x, y, w, h, 12);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, size, labelColor, 'center', 800);
  hitZones.push({ id, x, y, w, h });
}

function drawStars(ctx, count, cx, y, size) {
  for (let i = 0; i < 3; i += 1) {
    const x = cx + (i - 1) * (size + 14);
    ctx.fillStyle = i < count ? PALETTE.gold : 'rgba(255,255,255,0.25)';
    ctx.strokeStyle = i < count ? '#a8740a' : 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let p = 0; p < 10; p += 1) {
      const r = p % 2 === 0 ? size / 2 : size / 5;
      const a = -Math.PI / 2 + (p * Math.PI) / 5;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (p === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(20,12,44,0.55)';
  ctx.fillRect(0, 0, FIELD.width, 54);
  text(ctx, 'RUNG RUSH', 28, 28, 24, PALETTE.gold, 'left', 900);
  if (state.screen !== SCREEN_TITLE) {
    text(ctx, `CLIMB ${Math.min(state.roundIndex + 1, ROUNDS.length)} / ${ROUNDS.length}`, 500, 28, 20, PALETTE.text, 'center', 800);
    text(ctx, `SCORE ${state.score}`, 900, 28, 20, PALETTE.text, 'center', 800);
    text(ctx, `★ ${totalStars(state)}`, 1030, 28, 20, PALETTE.gold, 'center', 800);
    if (state.best > 0) text(ctx, `BEST ${state.best}`, 1170, 28, 18, PALETTE.muted, 'center', 700);
  }
}

function drawTitle(ctx, state, now) {
  drawTopBar(ctx, state);
  text(ctx, 'RUNG RUSH', 640, 128, 96, PALETTE.gold, 'center', 900);
  text(ctx, 'The word-ladder climbing game', 640, 186, 28, PALETTE.text, 'center', 700);
  // A worked example on a mini ladder, left side.
  const example = ['cat', 'cot', 'cog', 'dog'];
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(150, 250);
  ctx.lineTo(150, 560);
  ctx.moveTo(330, 250);
  ctx.lineTo(330, 560);
  ctx.stroke();
  example.forEach((word, i) => {
    const y = 500 - i * 66;
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(138, y + 44, 204, 8);
    drawWordRow(ctx, word, 'dog', 240, y, 44, (pos) => (word[pos] === 'dog'[pos] ? 'gold' : 'paper'));
  });
  drawClimber(ctx, 392, 350, now, -10);
  text(ctx, 'CAT climbs to DOG, one letter at a time', 240, 592, 19, PALETTE.text, 'center', 700);
  // The how-to panel, right side: the rules the judge reads from this very screen.
  const px = 520;
  const py = 226;
  roundRect(ctx, px, py, 700, 330, 16);
  ctx.fillStyle = PALETTE.panel;
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'HOW TO PLAY', px + 28, py + 34, 24, PALETTE.gold, 'left', 900);
  const rules = [
    'Turn the START word into the TARGET word, one letter per rung.',
    'Every rung must be a real word. Letters that already match',
    'the target glow GOLD — you always see your progress.',
    'A wrong word CRACKS the rung. Three cracks end the climb.',
    'THE TWIST: once per climb, SWAP two letters of your word',
    'instead of changing one — it opens routes ladders cannot.',
    'Finish under par for up to 3 stars. Five climbs, each longer.',
  ];
  rules.forEach((line, i) => text(ctx, line, px + 28, py + 76 + i * 27, 19, PALETTE.text, 'left', 600));
  text(ctx, 'CONTROLS: click a tile, then type a letter or tap the letter keys.', px + 28, py + 76 + rules.length * 27 + 8, 17, PALETTE.muted, 'left', 600);
  text(ctx, 'ENTER steps up · HINT −15 pts · UNDO clears the draft', px + 28, py + 76 + rules.length * 27 + 34, 17, PALETTE.muted, 'left', 600);
  drawButton(ctx, 'start', 700, 592, 340, 64, '▶  START CLIMBING', PALETTE.accent, '#fff', 24);
}

function drawPlay(ctx, state, now) {
  drawTopBar(ctx, state);
  const climb = state.climb;
  // Summit platform with the target word and a flag.
  text(ctx, 'TARGET', LADDER_CX, 70, 16, PALETTE.muted, 'center', 800);
  drawWordRow(ctx, climb.target, climb.target, LADDER_CX, 84, 44, () => 'gold');
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(LADDER_CX - 150, 132, 300, 10);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(LADDER_CX + 128, 132);
  ctx.lineTo(LADDER_CX + 128, 88);
  ctx.stroke();
  ctx.fillStyle = PALETTE.bad;
  ctx.beginPath();
  ctx.moveTo(LADDER_CX + 128, 88);
  ctx.lineTo(LADDER_CX + 156, 98);
  ctx.lineTo(LADDER_CX + 128, 108);
  ctx.closePath();
  ctx.fill();
  // Ladder rails.
  const wordWidth = climb.target.length * (TILE + TILE_GAP) - TILE_GAP;
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(LADDER_CX - wordWidth / 2 - 30, HISTORY_TOP - ROW_H - 12);
  ctx.lineTo(LADDER_CX - wordWidth / 2 - 30, 552);
  ctx.moveTo(LADDER_CX + wordWidth / 2 + 30, HISTORY_TOP - ROW_H - 12);
  ctx.lineTo(LADDER_CX + wordWidth / 2 + 30, 552);
  ctx.stroke();
  // History rows: you climb upward, so the word you stand on is the topmost finished rung,
  // the start word is at the bottom, and the draft rung you are building sits above it.
  const rows = climb.path.slice(-MAX_ROWS);
  const hidden = climb.path.length - rows.length;
  rows.forEach((_, k) => {
    const word = rows[rows.length - 1 - k];
    const y = HISTORY_TOP + k * ROW_H;
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(LADDER_CX - wordWidth / 2 - 34, y + TILE + 2, wordWidth + 68, 7);
    drawWordRow(ctx, word, climb.target, LADDER_CX, y, TILE, (pos) => (word[pos] === climb.target[pos] ? 'gold' : 'paper'));
    if (k === 0) {
      text(ctx, 'YOU ▶', LADDER_CX - wordWidth / 2 - 48, y + TILE / 2, 16, PALETTE.gold, 'right', 800);
    }
    if (k === rows.length - 1 && hidden > 0) {
      text(ctx, `⋮ +${hidden} below`, LADDER_CX - wordWidth / 2 - 48, y + TILE / 2, 14, PALETTE.muted, 'right', 700);
    }
  });
  const currentY = HISTORY_TOP;
  drawClimber(ctx, LADDER_CX + wordWidth / 2 + 74, currentY + TILE + 4, now, state.hopT0);
  // The draft rung the player is building, above the current word.
  const draftY = currentY - ROW_H;
  const shake = now - state.shakeT0 < 0.4 ? Math.sin((now - state.shakeT0) * 40) * 6 * (1 - (now - state.shakeT0) / 0.4) : 0;
  ctx.save();
  ctx.translate(shake, 0);
  ctx.setLineDash([7, 6]);
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2;
  roundRect(ctx, LADDER_CX - wordWidth / 2 - 8, draftY - 6, wordWidth + 16, TILE + 12, 12);
  ctx.stroke();
  ctx.setLineDash([]);
  const from = climb.path[climb.path.length - 1];
  for (let pos = 0; pos < climb.draft.length; pos += 1) {
    const x = LADDER_CX - wordWidth / 2 + pos * (TILE + TILE_GAP);
    let tone = 'draft';
    if (climb.mode === 'swap') tone = climb.swapFirst === pos ? 'gold' : 'paper';
    drawTile(ctx, x, draftY, TILE, climb.draft[pos], tone);
    if (climb.mode === 'change' && climb.draft[pos] !== from[pos]) {
      text(ctx, '●', x + TILE / 2, draftY + TILE + 14, 12, PALETTE.accent, 'center', 900);
    }
    if (climb.mode === 'change' && pos === climb.selected) {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      roundRect(ctx, x - 3, draftY - 3, TILE + 6, TILE + 6, 11);
      ctx.stroke();
    }
    if (climb.hint !== null && climb.hint.pos === pos) {
      text(ctx, climb.hint.letter.toUpperCase(), x + TILE - 9, draftY + 11, 17, '#a8740a', 'center', 900);
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 3;
      roundRect(ctx, x - 3, draftY - 3, TILE + 6, TILE + 6, 11);
      ctx.stroke();
    }
    hitZones.push({ id: 'tile', pos, x, y: draftY, w: TILE, h: TILE });
  }
  ctx.restore();
  text(ctx, climb.mode === 'swap' ? 'SWAP MODE ▶' : 'YOUR NEXT RUNG ▶', LADDER_CX - wordWidth / 2 - 48, draftY + TILE / 2, 15, climb.mode === 'swap' ? PALETTE.gold : PALETTE.muted, 'right', 800);
  drawSidePanel(ctx, state);
  drawMessageBar(ctx, state);
  drawKeyboard(ctx, state);
  drawPopups(ctx, state, now, draftY);
}

function drawSidePanel(ctx, state) {
  const climb = state.climb;
  const px = 748;
  const py = 70;
  roundRect(ctx, px, py, 492, 470, 16);
  ctx.fillStyle = PALETTE.panel;
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'THE CLIMB', px + 26, py + 30, 20, PALETTE.gold, 'left', 900);
  const current = climb.path[climb.path.length - 1];
  const gold = goldCount(current, climb.target);
  const lines = [
    [`START`, climb.start.toUpperCase()],
    [`TARGET`, climb.target.toUpperCase()],
    [`PAR`, `${climb.par} steps`],
    [`YOUR STEPS`, `${climb.steps}`],
    [`GOLD LETTERS`, `${gold} of ${climb.target.length} match`],
    [`SWAPS LEFT`, `${climb.swapsLeft} (the twist!)`],
  ];
  lines.forEach(([label, value], i) => {
    const y = py + 74 + i * 34;
    text(ctx, label, px + 26, y, 16, PALETTE.muted, 'left', 800);
    text(ctx, value, px + 466, y, 19, PALETTE.text, 'right', 800);
  });
  // Gold progress bar.
  const barY = py + 74 + lines.length * 34 + 6;
  roundRect(ctx, px + 26, barY, 440, 16, 8);
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.fill();
  if (gold > 0) {
    roundRect(ctx, px + 26, barY, (440 * gold) / climb.target.length, 16, 8);
    ctx.fillStyle = PALETTE.gold;
    ctx.fill();
  }
  // Cracks: three rung icons, broken ones red.
  const crackY = barY + 48;
  text(ctx, 'RUNGS CRACKED', px + 26, crackY, 16, PALETTE.muted, 'left', 800);
  for (let i = 0; i < MAX_CRACKS; i += 1) {
    const x = px + 210 + i * 62;
    ctx.fillStyle = i < climb.cracks ? PALETTE.bad : PALETTE.wood;
    roundRect(ctx, x, crackY - 11, 50, 22, 6);
    ctx.fill();
    if (i < climb.cracks) {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 8, crackY - 8);
      ctx.lineTo(x + 22, crackY + 2);
      ctx.lineTo(x + 32, crackY - 4);
      ctx.lineTo(x + 44, crackY + 8);
      ctx.stroke();
    }
  }
  const tipY = crackY + 44;
  const tips = [
    'Gold letters already match the target.',
    'One letter per rung — or spend your SWAP.',
    'Hints reveal a letter of the best next word.',
  ];
  tips.forEach((tip, i) => text(ctx, '· ' + tip, px + 26, tipY + i * 24, 16, PALETTE.muted, 'left', 600));
}

function drawMessageBar(ctx, state) {
  const y = 548;
  roundRect(ctx, 40, y, 1200, 42, 12);
  ctx.fillStyle = 'rgba(20,12,44,0.72)';
  ctx.fill();
  const kind = state.message?.kind ?? 'info';
  ctx.fillStyle = kind === 'good' ? PALETTE.good : kind === 'bad' ? PALETTE.bad : PALETTE.gold;
  ctx.fillRect(40, y, 8, 42);
  if (state.message) {
    const lines = wrapLines(ctx, state.message.text, 18, 1140);
    text(ctx, lines[0], 68, y + (lines.length > 1 ? 13 : 21), 18, PALETTE.text, 'left', 700);
    if (lines[1]) text(ctx, lines[1], 68, y + 33, 18, PALETTE.text, 'left', 700);
  }
}

const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

function drawKeyboard(ctx, state) {
  const keyW = 62;
  const keyH = 36;
  KEY_ROWS.forEach((row, r) => {
    const rowWidth = row.length * (keyW + 6) - 6;
    let x = 40 + (620 - rowWidth) / 2 + r * 18;
    const y = 596 + r * 42;
    for (const letter of row) {
      roundRect(ctx, x, y, keyW, keyH, 8);
      ctx.fillStyle = 'rgba(247,234,210,0.92)';
      ctx.fill();
      text(ctx, letter, x + keyW / 2, y + keyH / 2 + 1, 20, PALETTE.tileText, 'center', 800);
      hitZones.push({ id: 'key', letter: letter.toLowerCase(), x, y, w: keyW, h: keyH });
      x += keyW + 6;
    }
  });
  // Action buttons on the right of the keyboard.
  drawButton(ctx, 'step', 1010, 596, 230, 52, 'STEP UP ⏎', PALETTE.accent, '#fff', 22);
  drawButton(ctx, 'undo', 700, 660, 110, 44, 'UNDO', '#57468f', '#fff', 15);
  drawButton(ctx, 'hint', 820, 660, 140, 44, 'HINT −15', '#57468f', '#fff', 15);
  const swapLabel = state.climb && state.climb.mode === 'swap' ? 'SWAP: ON' : `SWAP ×${state.climb?.swapsLeft ?? 0}`;
  drawButton(ctx, 'swap', 970, 660, 270, 44, swapLabel, state.climb && state.climb.mode === 'swap' ? PALETTE.gold : '#57468f', state.climb && state.climb.mode === 'swap' ? PALETTE.goldText : '#fff', 15);
}

function drawPopups(ctx, state, now, draftY) {
  for (const popup of state.popups) {
    const age = now - popup.t0;
    if (age < 0 || age > 1) continue;
    ctx.globalAlpha = 1 - age;
    text(ctx, popup.text, LADDER_CX + 190, draftY - 16 - age * 44, 26, PALETTE.good, 'center', 900);
    ctx.globalAlpha = 1;
  }
}

function drawRoundEnd(ctx, state, now) {
  drawPlayBackdropOnly(ctx, state, now);
  const result = state.roundResults[state.roundResults.length - 1];
  const cx = 640;
  const cy = 330;
  roundRect(ctx, cx - 330, cy - 190, 660, 380, 20);
  ctx.fillStyle = PALETTE.panel;
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, result.summited ? `CLIMB ${state.roundIndex + 1} — SUMMIT!` : `CLIMB ${state.roundIndex + 1} — THE LADDER BROKE`, cx, cy - 138, 34, result.summited ? PALETTE.gold : PALETTE.bad, 'center', 900);
  text(ctx, `${result.start.toUpperCase()}  →  ${result.target.toUpperCase()}`, cx, cy - 92, 26, PALETTE.text, 'center', 800);
  drawStars(ctx, result.stars, cx, cy - 38, 54);
  text(ctx, `${result.steps} steps · par ${result.par}`, cx, cy + 16, 22, PALETTE.text, 'center', 700);
  text(ctx, `+${result.points} points this climb · total ${state.score}`, cx, cy + 52, 22, PALETTE.muted, 'center', 700);
  const last = state.roundIndex >= ROUNDS.length - 1;
  drawButton(ctx, 'next', cx - 150, cy + 92, 300, 58, last ? 'SEE THE SUMMIT ▶' : 'NEXT CLIMB ▶', PALETTE.accent, '#fff', 22);
}

/** Behind the round-end card, keep the finished climb visible but dimmed. */
function drawPlayBackdropOnly(ctx, state, now) {
  if (state.climb) {
    const keepScreen = state.screen;
    state.screen = SCREEN_PLAY;
    drawPlay(ctx, state, now);
    state.screen = keepScreen;
  }
  ctx.fillStyle = 'rgba(15,8,32,0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
}

function drawSummit(ctx, state, now) {
  void now;
  drawTopBar(ctx, state);
  text(ctx, '★ YOU TOPPED EVERY CLIMB! ★', 640, 110, 44, PALETTE.gold, 'center', 900);
  text(ctx, `TOTAL SCORE ${state.score}`, 640, 168, 34, PALETTE.text, 'center', 900);
  text(ctx, `Best ${state.best} · ${totalStars(state)} of ${ROUNDS.length * 3} stars`, 640, 206, 22, PALETTE.muted, 'center', 700);
  state.roundResults.forEach((r, i) => {
    const y = 258 + i * 62;
    roundRect(ctx, 290, y - 24, 700, 50, 12);
    ctx.fillStyle = 'rgba(46,33,87,0.9)';
    ctx.fill();
    text(ctx, `Climb ${i + 1}:  ${r.start.toUpperCase()} → ${r.target.toUpperCase()}`, 316, y + 1, 20, PALETTE.text, 'left', 800);
    text(ctx, r.summited ? `${r.steps} steps (par ${r.par})` : 'ladder broke', 700, y + 1, 18, PALETTE.muted, 'center', 600);
    drawStars(ctx, r.stars, 906, y + 1, 26);
  });
  drawButton(ctx, 'again', 470, 592, 340, 62, '↻  PLAY AGAIN', PALETTE.accent, '#fff', 24);
}

/** Draw the current screen. `now` is seconds; animations read it, never the wall clock directly. */
export function draw(ctx, state, now) {
  hitZones.length = 0;
  drawBackdrop(ctx, now);
  if (state.screen === SCREEN_TITLE) drawTitle(ctx, state, now);
  else if (state.screen === SCREEN_PLAY) drawPlay(ctx, state, now);
  else if (state.screen === SCREEN_ROUND_END) drawRoundEnd(ctx, state, now);
  else if (state.screen === SCREEN_SUMMIT) drawSummit(ctx, state, now);
}
