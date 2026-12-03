// The screenshot scenes behind ?shot=title|climb|swap|finish. Each one plays the real rules
// forward from a seeded game — climbing by the solver's own solution, with one deliberate
// cracked rung in the finish run — so the frame is what a real game looks like, and the same
// seed always gives the same frame.

import { wordSet } from './words.js';
import {
  SCREEN_SUMMIT,
  nextRound,
  selectTile,
  startGame,
  submitDraft,
  toggleSwap,
  typeLetter,
} from './state.js';

const NOW = 10;

/** Play one word through the real draft-and-submit path. */
function playWord(state, word) {
  state.climb.draft = [...word];
  state.climb.selected = 0;
  return submitDraft(state, NOW);
}

/** Climb the current round by its solver solution. */
function finishRound(state) {
  const solution = state.climb.solution;
  for (let i = 1; i < solution.length; i += 1) playWord(state, solution[i]);
}

/** Submit a one-letter change that is not a word, to crack a rung on purpose. */
function crackOnce(state) {
  const from = state.climb.path[state.climb.path.length - 1];
  const set = wordSet(from.length);
  for (let pos = 0; pos < from.length; pos += 1) {
    for (const letter of 'abcdefghijklmnopqrstuvwxyz') {
      if (letter === from[pos]) continue;
      const word = from.slice(0, pos) + letter + from.slice(pos + 1);
      if (!set.has(word)) {
        state.climb.draft = [...word];
        state.climb.selected = 0;
        submitDraft(state, NOW);
        return;
      }
    }
  }
}

/**
 * Set the game to the named scene. The caller creates the game with a fixed seed first
 * (20261203 for every scene), so each scene is reproducible frame for frame.
 */
export function stageShot(name, state) {
  if (name === 'climb') {
    startGame(state);
    finishRound(state); // climb 1 done
    nextRound(state); // climb 2
    const solution = state.climb.solution;
    for (let i = 1; i <= 3 && i < solution.length; i += 1) playWord(state, solution[i]);
    // Leave a half-built next rung on the draft: change one letter of the current word
    // toward the solver's next word, so the editor, marker and message all show.
    const next = state.climb.solution[state.climb.steps + 1];
    const from = state.climb.path[state.climb.path.length - 1];
    let pos = 0;
    while (next[pos] === from[pos]) pos += 1;
    state.climb.selected = pos;
    typeLetter(state, next[pos]);
    state.hopT0 = NOW - 0.18;
    state.popups.length = 0;
    state.popups.push({ text: '+40', t0: NOW - 0.35 });
    return;
  }
  if (name === 'swap') {
    startGame(state);
    finishRound(state);
    nextRound(state);
    finishRound(state);
    nextRound(state);
    finishRound(state);
    nextRound(state); // climb 4
    const solution = state.climb.solution;
    for (let i = 1; i <= 2 && i < solution.length; i += 1) playWord(state, solution[i]);
    state.popups.length = 0;
    toggleSwap(state);
    selectTile(state, 1, NOW);
    return;
  }
  if (name === 'finish') {
    startGame(state);
    for (let round = 0; round < 5; round += 1) {
      if (round === 2) crackOnce(state);
      finishRound(state);
      nextRound(state);
    }
    state.screen = SCREEN_SUMMIT;
    return;
  }
  // 'title' and anything else: the title screen as dealt.
}
