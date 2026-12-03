// The word-ladder brain: neighbours (words one letter apart), a breadth-first solver, and the
// puzzle picker. Because the solver runs on the same lists the game validates against, every
// puzzle it deals is guaranteed finishable, and par is always the true shortest climb.

import { wordList, wordSet } from './words.js';
import { nextInt } from './random.js';

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz';

/** Every valid word exactly one letter away from `word`. */
export function neighbours(word, set) {
  const found = [];
  for (let pos = 0; pos < word.length; pos += 1) {
    for (const letter of ALPHABET) {
      if (letter === word[pos]) continue;
      const next = word.slice(0, pos) + letter + word.slice(pos + 1);
      if (set.has(next)) found.push(next);
    }
  }
  return found;
}

/**
 * The shortest ladder from `start` to `target` as an array of words including both ends,
 * or null when no ladder connects them.
 */
export function shortestPath(start, target, set) {
  if (start === target) return [start];
  const prev = new Map([[start, null]]);
  const queue = [start];
  for (let head = 0; head < queue.length; head += 1) {
    const word = queue[head];
    for (const next of neighbours(word, set)) {
      if (prev.has(next)) continue;
      prev.set(next, word);
      if (next === target) {
        const path = [target];
        let cursor = word;
        while (cursor !== null) {
          path.unshift(cursor);
          cursor = prev.get(cursor);
        }
        return path;
      }
      queue.push(next);
    }
  }
  return null;
}

/** How many letters of `word` already match `target` in the same position (the gold count). */
export function goldCount(word, target) {
  let count = 0;
  for (let pos = 0; pos < word.length; pos += 1) if (word[pos] === target[pos]) count += 1;
  return count;
}

/**
 * Deal one puzzle: a start and target word of `length` whose shortest ladder is between
 * minPar and maxPar moves, sharing at most one letter in place (so the climb is a real one).
 * Returns { start, target, par, solution } or null if no such pair turns up.
 */
export function pickPuzzle(random, length, minPar, maxPar) {
  const set = wordSet(length);
  const words = wordList(length);
  for (let attempt = 0; attempt < 400; attempt += 1) {
    const start = words[nextInt(random, words.length)];
    const target = words[nextInt(random, words.length)];
    if (start === target || goldCount(start, target) > 1) continue;
    const solution = shortestPath(start, target, set);
    if (solution === null) continue;
    const par = solution.length - 1;
    if (par >= minPar && par <= maxPar) return { start, target, par, solution };
  }
  return null;
}
