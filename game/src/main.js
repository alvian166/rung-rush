// Boot: size the canvas to the window (the 1280x720 field is letterboxed, never stretched),
// create the game, wire input and sound, and run the draw loop. With ?shot=<name> the game is
// staged into a screenshot scene and time is frozen, so captures are reproducible.

import { BEST_KEY, FIELD } from './config.js';
import { attachInput } from './input.js';
import { draw } from './render.js';
import { stageShot } from './shots.js';
import { playEvent } from './sound.js';
import { createGame } from './state.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const state = createGame(shot !== null ? 20261203 : (Date.now() % 2147483647) | 0);
try {
  state.best = Number(localStorage.getItem(BEST_KEY) ?? 0) || 0;
} catch {
  state.best = 0;
}
if (shot !== null) stageShot(shot, state);
window.__game = state; // the live game state, handy for automated playtests

let view = { scale: 1, ox: 0, oy: 0, dpr: 1 };

function resize() {
  view.dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * view.dpr);
  canvas.height = Math.round(window.innerHeight * view.dpr);
  view.scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  view.ox = (window.innerWidth - FIELD.width * view.scale) / 2;
  view.oy = (window.innerHeight - FIELD.height * view.scale) / 2;
}
window.addEventListener('resize', resize);
resize();

function toLogical(clientX, clientY) {
  return {
    x: (clientX - view.ox) / view.scale,
    y: (clientY - view.oy) / view.scale,
  };
}

let lastMessage = null;
let lastBest = state.best;
function onEvent(event) {
  if (event !== 'none') playEvent(event);
  if (state.message !== lastMessage) {
    lastMessage = state.message;
    if (state.message) status.textContent = state.message.text;
  }
  if (state.best !== lastBest) {
    lastBest = state.best;
    try {
      localStorage.setItem(BEST_KEY, String(state.best));
    } catch {
      // Private mode: the best score simply does not persist.
    }
  }
}
attachInput(canvas, state, toLogical, onEvent);

function frame() {
  const now = shot !== null ? 10 : performance.now() / 1000;
  state.popups = state.popups.filter((popup) => now - popup.t0 <= 1.2);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#1d1440';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.scale * view.dpr, 0, 0, view.scale * view.dpr, view.ox * view.dpr, view.oy * view.dpr);
  draw(ctx, state, now);
  window.__ready = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
