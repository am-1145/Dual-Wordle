import { FULL_WORD_BANK, TARGET_WORDS, VALID_WORDS } from '../data/words.js';

export const WORD_LENGTH = 5;
export const MAX_ATTEMPTS = 6;

/**
 * Evaluates a 5-letter guess against the target word using standard Wordle rules.
 * Handles duplicate letters accurately: greens are matched first, then yellows
 * up to the remaining frequency of each letter in the target.
 *
 * @param {string} guess
 * @param {string} target
 * @returns {Array<'correct'|'present'|'absent'>}
 */
export function evaluateGuess(guess, target) {
  const result = Array(WORD_LENGTH).fill('absent');
  const targetChars = target.split('');
  const guessChars = guess.split('');
  const remainingCounts = {};

  // First pass: exact matches
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (guessChars[i] === targetChars[i]) {
      result[i] = 'correct';
    } else {
      const ch = targetChars[i];
      remainingCounts[ch] = (remainingCounts[ch] || 0) + 1;
    }
  }

  // Second pass: misplaced letters
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (result[i] === 'correct') continue;
    const ch = guessChars[i];
    if (remainingCounts[ch] > 0) {
      result[i] = 'present';
      remainingCounts[ch] -= 1;
    }
  }

  return result;
}

const STATUS_PRIORITY = {
  absent: 1,
  present: 2,
  correct: 3,
};

/**
 * Computes the best known status for each letter on the keyboard.
 *
 * @param {string[]} guesses
 * @param {Array<Array<'correct'|'present'|'absent'>>} evaluations
 * @returns {Record<string, 'correct'|'present'|'absent'>}
 */
export function getKeyboardStates(guesses, evaluations) {
  const map = {};
  for (let r = 0; r < guesses.length; r++) {
    const word = guesses[r];
    const evalRow = evaluations[r];
    if (!word || !evalRow) continue;
    for (let c = 0; c < word.length; c++) {
      const letter = word[c];
      const status = evalRow[c];
      const existing = map[letter];
      if (!existing || STATUS_PRIORITY[status] > STATUS_PRIORITY[existing]) {
        map[letter] = status;
      }
    }
  }
  return map;
}

export function isValidWord(word) {
  return typeof word === 'string' && word.length === WORD_LENGTH && VALID_WORDS.has(word.toUpperCase());
}

export function pickRandomWord(excludeWord = '') {
  const upperExclude = excludeWord.toUpperCase();
  const pool = FULL_WORD_BANK.length > 0 ? FULL_WORD_BANK : TARGET_WORDS;
  let candidate = pool[Math.floor(Math.random() * pool.length)];
  if (pool.length > 1 && candidate === upperExclude) {
    candidate = pool[(pool.indexOf(candidate) + 1) % pool.length];
  }
  return candidate;
}

export function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

/**
 * Generates a realistic simulated opponent guess that respects prior feedback.
 * Used when playing against a simulated rival in Duel mode.
 */
export function generateBotGuess(target, previousGuesses, previousEvaluations) {
  const used = new Set(previousGuesses);

  // First guess: pick a strong vowel-rich starter
  if (previousGuesses.length === 0) {
    const starters = ['CRANE', 'SLATE', 'TRACE', 'AUDIO', 'STARE', 'ARISE', 'ROATE'];
    const validStarters = starters.filter((w) => TARGET_WORDS.includes(w) || VALID_WORDS.has(w));
    return validStarters[Math.floor(Math.random() * validStarters.length)] || 'CRANE';
  }

  // Filter TARGET_WORDS that satisfy all previous evaluations
  const candidates = TARGET_WORDS.filter((word) => {
    if (used.has(word)) return false;
    for (let r = 0; r < previousGuesses.length; r++) {
      const prev = previousGuesses[r];
      const expectedEval = previousEvaluations[r];
      const simEval = evaluateGuess(prev, word);
      for (let i = 0; i < WORD_LENGTH; i++) {
        if (simEval[i] !== expectedEval[i]) return false;
      }
    }
    return true;
  });

  if (candidates.length > 0) {
    // Slight realism: if only 1 candidate left, pick it; otherwise pick randomly from top candidates
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  // Fallback to any unused target word
  const fallback = TARGET_WORDS.find((w) => !used.has(w));
  return fallback || target;
}

/**
 * Determines Duel outcome based on fewest attempts with fair alternating turns.
 *
 * @param {{ guesses: string[], solved: boolean }} p1
 * @param {{ guesses: string[], solved: boolean }} p2
 * @returns {{ status: 'ongoing'|'p1_win'|'p2_win'|'draw', reason: string }}
 */
export function resolveDuelOutcome(p1, p2) {
  const p1Count = p1.guesses.length;
  const p2Count = p2.guesses.length;

  // Both solved
  if (p1.solved && p2.solved) {
    if (p1Count < p2Count) {
      return { status: 'p1_win', reason: `Solved in ${p1Count} vs ${p2Count} attempts` };
    }
    if (p2Count < p1Count) {
      return { status: 'p2_win', reason: `Solved in ${p2Count} vs ${p1Count} attempts` };
    }
    return { status: 'draw', reason: `Both solved in ${p1Count} ${p1Count === 1 ? 'attempt' : 'attempts'}` };
  }

  // Player 1 solved, Player 2 has not
  if (p1.solved && !p2.solved) {
    if (p2Count >= p1Count || p2Count >= MAX_ATTEMPTS) {
      return { status: 'p1_win', reason: `Solved in ${p1Count} ${p1Count === 1 ? 'attempt' : 'attempts'}` };
    }
    // P2 still has their matching turn to tie
    return { status: 'ongoing', reason: 'Opponent has one turn to tie' };
  }

  // Player 2 solved, Player 1 has not
  if (p2.solved && !p1.solved) {
    if (p1Count >= p2Count || p1Count >= MAX_ATTEMPTS) {
      return { status: 'p2_win', reason: `Solved in ${p2Count} ${p2Count === 1 ? 'attempt' : 'attempts'}` };
    }
    return { status: 'ongoing', reason: 'Player 1 has one turn to tie' };
  }

  // Neither solved yet
  if (p1Count >= MAX_ATTEMPTS && p2Count >= MAX_ATTEMPTS) {
    return { status: 'draw', reason: 'Neither player solved the word' };
  }

  return { status: 'ongoing', reason: '' };
}

/**
 * Determines whose turn it is next in Alternating Duel mode.
 * @returns {1 | 2}
 */
export function getNextDuelTurn(p1, p2) {
  if (p1.solved || p1.guesses.length >= MAX_ATTEMPTS) return 2;
  if (p2.solved || p2.guesses.length >= MAX_ATTEMPTS) return 1;
  return p1.guesses.length <= p2.guesses.length ? 1 : 2;
}

/**
 * Determines Duel outcome in Sequential (Full Round) mode:
 * Player 1 completes their entire round first, then Player 2 plays.
 */
export function resolveSequentialDuelOutcome(p1, p2) {
  const p1Done = p1.solved || p1.guesses.length >= MAX_ATTEMPTS;
  if (!p1Done) {
    return { status: 'ongoing', reason: '' };
  }

  const p1Count = p1.guesses.length;
  const p2Count = p2.guesses.length;

  // If P2 solved
  if (p2.solved) {
    if (!p1.solved) {
      return { status: 'p2_win', reason: `Solved in ${p2Count} ${p2Count === 1 ? 'attempt' : 'attempts'}` };
    }
    if (p2Count < p1Count) {
      return { status: 'p2_win', reason: `Solved in ${p2Count} vs ${p1Count} attempts` };
    }
    if (p1Count < p2Count) {
      return { status: 'p1_win', reason: `Solved in ${p1Count} vs ${p2Count} attempts` };
    }
    return { status: 'draw', reason: `Both solved in ${p1Count} ${p1Count === 1 ? 'attempt' : 'attempts'}` };
  }

  // P2 has not solved yet
  if (p1.solved && p2Count >= p1Count) {
    return { status: 'p1_win', reason: `Solved in ${p1Count} ${p1Count === 1 ? 'attempt' : 'attempts'}` };
  }

  if (p2Count >= MAX_ATTEMPTS) {
    return { status: 'draw', reason: 'Neither player solved the word' };
  }

  return { status: 'ongoing', reason: '' };
}

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

/**
 * Returns a single letter hint of the requested type ('vowel' | 'consonant')
 * from targetWord without exposing its position.
 *
 * @param {string} targetWord
 * @param {Record<string, 'correct'|'present'|'absent'>} keyStates
 * @param {'vowel'|'consonant'} type
 * @returns {string | null}
 */
export function getHintByType(targetWord, keyStates, type) {
  const wantVowel = type === 'vowel';
  const uniqueLetters = [...new Set(targetWord.split(''))].filter(
    (ch) => VOWELS.has(ch) === wantVowel
  );
  if (uniqueLetters.length === 0) return null;

  const unrevealed = uniqueLetters.filter((ch) => keyStates[ch] !== 'correct');
  const pool = unrevealed.length > 0 ? unrevealed : uniqueLetters;
  return pool[Math.floor(Math.random() * pool.length)];
}
