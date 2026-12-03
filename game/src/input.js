// Keyboard and pointer input: translates clicks and keys into state actions and reports each
// action's event name to the caller (which plays the sound). Hit zones come from the renderer,
// filtered to the ones the current screen uses, so a dimmed screen behind a card is inert.

import { hitZones } from './render.js';
import {
  SCREEN_PLAY,
  SCREEN_ROUND_END,
  SCREEN_SUMMIT,
  SCREEN_TITLE,
  nextRound,
  resetDraft,
  selectTile,
  startGame,
  submitDraft,
  toggleSwap,
  typeLetter,
  useHint,
} from './state.js';

const ZONES_BY_SCREEN = {
  [SCREEN_TITLE]: ['start'],
  [SCREEN_PLAY]: ['tile', 'key', 'step', 'undo', 'hint', 'swap'],
  [SCREEN_ROUND_END]: ['next'],
  [SCREEN_SUMMIT]: ['again'],
};

function zoneAt(state, x, y) {
  const allowed = ZONES_BY_SCREEN[state.screen] ?? [];
  for (let i = hitZones.length - 1; i >= 0; i -= 1) {
    const zone = hitZones[i];
    if (!allowed.includes(zone.id)) continue;
    if (x >= zone.x && x <= zone.x + zone.w && y >= zone.y && y <= zone.y + zone.h) return zone;
  }
  return null;
}

/**
 * Wire input on `canvas`. `toLogical(clientX, clientY)` converts pointer coordinates into the
 * 1280x720 field; `onEvent(name)` is told every action's event (for sounds and the status line).
 */
export function attachInput(canvas, state, toLogical, onEvent) {
  canvas.addEventListener('pointerdown', (event) => {
    const { x, y } = toLogical(event.clientX, event.clientY);
    const zone = zoneAt(state, x, y);
    if (zone === null) return;
    const now = performance.now() / 1000;
    if (zone.id === 'start' || zone.id === 'again') onEvent(startGame(state));
    else if (zone.id === 'next') onEvent(nextRound(state));
    else if (zone.id === 'tile') onEvent(selectTile(state, zone.pos, now));
    else if (zone.id === 'key') onEvent(typeLetter(state, zone.letter));
    else if (zone.id === 'step') onEvent(submitDraft(state, now));
    else if (zone.id === 'undo') onEvent(resetDraft(state));
    else if (zone.id === 'hint') onEvent(useHint(state));
    else if (zone.id === 'swap') onEvent(toggleSwap(state));
  });

  window.addEventListener('keydown', (event) => {
    const now = performance.now() / 1000;
    if (state.screen === SCREEN_TITLE) {
      if (event.key === 'Enter') onEvent(startGame(state));
      return;
    }
    if (state.screen === SCREEN_ROUND_END) {
      if (event.key === 'Enter') onEvent(nextRound(state));
      return;
    }
    if (state.screen === SCREEN_SUMMIT) {
      if (event.key === 'Enter') onEvent(startGame(state));
      return;
    }
    if (state.screen !== SCREEN_PLAY) return;
    if (event.key === 'Enter') {
      onEvent(submitDraft(state, now));
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      onEvent(resetDraft(state));
    } else if (event.key === 'Escape') {
      onEvent(state.climb !== null && state.climb.mode === 'swap' ? toggleSwap(state) : resetDraft(state));
    } else if (/^[a-zA-Z]$/.test(event.key)) {
      onEvent(typeLetter(state, event.key.toLowerCase()));
    }
  });
}
