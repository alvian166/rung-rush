// The whole game as a state machine with no DOM in it: screens, rounds, the draft rung the
// player is editing, cracks, swaps, hints and scoring. Input handlers call these actions;
// the renderer only reads. Every action returns an event name the caller turns into a sound.

import { MAX_CRACKS, ROUNDS, SCORE } from './config.js';
import { goldCount, pickPuzzle, shortestPath } from './ladder.js';
import { createRandom } from './random.js';
import { wordSet } from './words.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ROUND_END = 'roundEnd';
export const SCREEN_SUMMIT = 'summit';

export function createGame(seed) {
  return {
    screen: SCREEN_TITLE,
    random: createRandom(seed),
    score: 0,
    best: 0,
    roundIndex: 0,
    roundResults: [],
    climb: null,
    message: null,
    popups: [],
    shakeT0: -10,
    hopT0: -10,
  };
}

/** Deal the climb for the current round and reset the player's draft. */
export function dealRound(state) {
  const round = ROUNDS[state.roundIndex];
  let puzzle = pickPuzzle(state.random, round.length, round.minPar, round.maxPar);
  if (puzzle === null) puzzle = pickPuzzle(state.random, round.length, 2, 12);
  state.climb = {
    start: puzzle.start,
    target: puzzle.target,
    par: puzzle.par,
    solution: puzzle.solution,
    path: [puzzle.start],
    draft: [...puzzle.start],
    selected: 0,
    mode: 'change',
    swapFirst: null,
    swapsLeft: round.swaps,
    cracks: 0,
    steps: 0,
    roundScore: 0,
    hint: null,
  };
  state.message = {
    kind: 'info',
    text: `Climb ${state.roundIndex + 1} of ${ROUNDS.length}: turn ${puzzle.start.toUpperCase()} into ${puzzle.target.toUpperCase()} — one letter per rung. Par is ${puzzle.par}.`,
  };
}

export function startGame(state) {
  state.score = 0;
  state.roundResults = [];
  state.roundIndex = 0;
  state.screen = SCREEN_PLAY;
  dealRound(state);
  return 'start';
}

function currentWord(state) {
  return state.climb.path[state.climb.path.length - 1];
}

function say(state, kind, text) {
  state.message = { kind, text };
}

/** A valid word was played: climb onto it, score it, and end the round if it is the target. */
function climbTo(state, word, now) {
  const climb = state.climb;
  const before = goldCount(currentWord(state), climb.target);
  climb.path.push(word);
  climb.steps += 1;
  climb.roundScore += SCORE.rung;
  state.score += SCORE.rung;
  state.hopT0 = now;
  state.popups.push({ text: `+${SCORE.rung}`, t0: now });
  climb.draft = [...word];
  climb.selected = 0;
  climb.hint = null;
  climb.mode = 'change';
  climb.swapFirst = null;
  if (word === climb.target) {
    endRound(state, true);
    return 'win';
  }
  const gold = goldCount(word, climb.target);
  if (gold > before) say(state, 'good', `${word.toUpperCase()} — a GOLD letter locked in! ${gold} of ${word.length} match the target.`);
  else say(state, 'info', `You climb to ${word.toUpperCase()}. ${climb.par - climb.steps > 0 ? `${climb.par - climb.steps} step${climb.par - climb.steps === 1 ? '' : 's'} to par.` : 'Past par — every rung still counts.'}`);
  return 'step';
}

/** Finish the round: stars for beating par cleanly, the summit bonus, and the summary screen. */
function endRound(state, summited) {
  const climb = state.climb;
  let stars = 0;
  if (summited) {
    if (climb.steps <= climb.par && climb.cracks === 0) stars = 3;
    else if (climb.steps <= climb.par + 2) stars = 2;
    else stars = 1;
    const bonus = SCORE.summit + Math.max(0, climb.par - climb.steps) * SCORE.underParPerStep + stars * SCORE.star;
    climb.roundScore += bonus;
    state.score += bonus;
    say(state, 'good', `SUMMIT! ${climb.target.toUpperCase()} reached in ${climb.steps} steps (par ${climb.par}) — ${stars} star${stars === 1 ? '' : 's'}, +${bonus} bonus.`);
  } else {
    say(state, 'bad', `The ladder broke under ${currentWord(state).toUpperCase()} — three cracked rungs. The next climb awaits.`);
  }
  state.roundResults.push({
    stars,
    points: climb.roundScore,
    steps: climb.steps,
    par: climb.par,
    summited,
    start: climb.start,
    target: climb.target,
  });
  state.screen = SCREEN_ROUND_END;
}

/** Clicking (or tapping) a letter tile of the draft rung. */
export function selectTile(state, pos, now) {
  const climb = state.climb;
  if (state.screen !== SCREEN_PLAY || climb === null) return 'none';
  if (climb.mode === 'swap') {
    if (climb.swapFirst === null) {
      climb.swapFirst = pos;
      say(state, 'info', 'Swap: now pick the letter to trade places with.');
      return 'click';
    }
    if (climb.swapFirst === pos) {
      climb.swapFirst = null;
      return 'click';
    }
    const letters = [...currentWord(state)];
    const a = climb.swapFirst;
    [letters[a], letters[pos]] = [letters[pos], letters[a]];
    const word = letters.join('');
    climb.swapFirst = null;
    if (word === currentWord(state)) {
      say(state, 'bad', 'Those two letters are the same — the swap needs two different letters.');
      return 'error';
    }
    if (!wordSet(word.length).has(word)) {
      say(state, 'bad', `Swapping makes ${word.toUpperCase()} — not a word. Your swap is kept.`);
      return 'error';
    }
    climb.swapsLeft -= 1;
    return climbTo(state, word, now) === 'win' ? 'win' : 'swap';
  }
  climb.selected = pos;
  return 'click';
}

/** Typing a letter writes it into the selected tile and moves the selection on. */
export function typeLetter(state, letter) {
  const climb = state.climb;
  if (state.screen !== SCREEN_PLAY || climb === null || climb.mode !== 'change') return 'none';
  climb.draft[climb.selected] = letter;
  climb.hint = null;
  if (climb.selected < climb.draft.length - 1) climb.selected += 1;
  return 'type';
}

/** Undo: the draft goes back to the word you are standing on. */
export function resetDraft(state) {
  const climb = state.climb;
  if (state.screen !== SCREEN_PLAY || climb === null) return 'none';
  climb.draft = [...currentWord(state)];
  climb.selected = 0;
  climb.hint = null;
  climb.swapFirst = null;
  say(state, 'info', 'Draft cleared — change one letter of ' + currentWord(state).toUpperCase() + '.');
  return 'click';
}

/** The STEP button / Enter key: try to climb onto the draft word. */
export function submitDraft(state, now) {
  const climb = state.climb;
  if (state.screen !== SCREEN_PLAY || climb === null || climb.mode !== 'change') return 'none';
  const from = currentWord(state);
  const word = climb.draft.join('');
  let diffs = 0;
  for (let pos = 0; pos < word.length; pos += 1) if (word[pos] !== from[pos]) diffs += 1;
  if (diffs === 0) {
    say(state, 'bad', 'That is the word you are standing on — change one letter first.');
    return 'error';
  }
  if (diffs > 1) {
    say(state, 'bad', `One letter per rung — you changed ${diffs}. The ladder only takes one at a time.`);
    return 'error';
  }
  if (!wordSet(word.length).has(word)) {
    climb.cracks += 1;
    state.shakeT0 = now;
    climb.draft = [...from];
    climb.selected = 0;
    climb.hint = null;
    if (climb.cracks >= MAX_CRACKS) {
      endRound(state, false);
      return 'lose';
    }
    say(state, 'bad', `${word.toUpperCase()} is not a word in the list — the rung cracks! (${climb.cracks} of ${MAX_CRACKS})`);
    return 'crack';
  }
  return climbTo(state, word, now);
}

/** Toggle swap mode (one swap per climb): trade two letters of the word you stand on. */
export function toggleSwap(state) {
  const climb = state.climb;
  if (state.screen !== SCREEN_PLAY || climb === null) return 'none';
  if (climb.mode === 'swap') {
    climb.mode = 'change';
    climb.swapFirst = null;
    say(state, 'info', 'Swap cancelled.');
    return 'click';
  }
  if (climb.swapsLeft <= 0) {
    say(state, 'bad', 'No swaps left on this climb — one letter at a time from here.');
    return 'error';
  }
  climb.mode = 'swap';
  climb.swapFirst = null;
  say(state, 'info', 'SWAP mode: pick two letters of your word to trade places. The result must be a word.');
  return 'click';
}

/** A hint names one letter of the solver's next word, for a few points. */
export function useHint(state) {
  const climb = state.climb;
  if (state.screen !== SCREEN_PLAY || climb === null) return 'none';
  if (climb.hint !== null) {
    say(state, 'info', 'The hint is already on the rung — follow the glowing letter.');
    return 'click';
  }
  const path = shortestPath(currentWord(state), climb.target, wordSet(climb.target.length));
  if (path === null || path.length < 2) return 'none';
  const next = path[1];
  let pos = 0;
  while (next[pos] === currentWord(state)[pos]) pos += 1;
  climb.hint = { pos, letter: next[pos] };
  state.score = Math.max(0, state.score - SCORE.hintCost);
  climb.roundScore = Math.max(0, climb.roundScore - SCORE.hintCost);
  say(state, 'info', `Hint (−${SCORE.hintCost}): position ${pos + 1} wants ${next[pos].toUpperCase()} — toward ${next.toUpperCase()}.`);
  return 'hint';
}

/** From the round summary: the next climb, or the summit screen after the last one. */
export function nextRound(state) {
  if (state.screen !== SCREEN_ROUND_END) return 'none';
  if (state.roundIndex >= ROUNDS.length - 1) {
    state.screen = SCREEN_SUMMIT;
    if (state.score > state.best) state.best = state.score;
    return 'win';
  }
  state.roundIndex += 1;
  state.screen = SCREEN_PLAY;
  dealRound(state);
  return 'start';
}

export function totalStars(state) {
  return state.roundResults.reduce((sum, r) => sum + r.stars, 0);
}
