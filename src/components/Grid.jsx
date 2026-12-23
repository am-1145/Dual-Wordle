import { useEffect, useState } from 'react';
import { MAX_ATTEMPTS, WORD_LENGTH } from '../utils/gameLogic.js';

const STATUS_STYLES = {
  correct: 'border-emerald-500 bg-emerald-600 text-white shadow-sm shadow-emerald-950/50',
  present: 'border-amber-500 bg-amber-500 text-slate-950 shadow-sm shadow-amber-950/50',
  absent: 'border-slate-700/80 bg-slate-800/95 text-slate-300',
  typing: 'border-slate-500 bg-slate-900/90 text-white',
  empty: 'border-slate-800/90 bg-slate-900/40 text-transparent',
};

export const REVEAL_STEP_MS = 220;
export const REVEAL_TOTAL_MS = WORD_LENGTH * REVEAL_STEP_MS + 260;

export default function Grid({
  guesses = [],
  evaluations = [],
  currentGuess = '',
  shakeRow = false,
  revealingRow = -1,
  bounceRow = -1,
  compact = false,
  hideLetters = false,
}) {
  const [revealState, setRevealState] = useState({ row: -1, count: 0 });

  useEffect(() => {
    if (revealingRow < 0) return;

    const timers = [];
    for (let i = 0; i < WORD_LENGTH; i++) {
      const t = setTimeout(() => {
        setRevealState({ row: revealingRow, count: i + 1 });
      }, i * REVEAL_STEP_MS + 180);
      timers.push(t);
    }

    return () => timers.forEach(clearTimeout);
  }, [revealingRow]);

  const revealedCols =
    revealingRow < 0
      ? WORD_LENGTH
      : revealState.row === revealingRow
      ? revealState.count
      : 0;

  const rows = Array.from({ length: MAX_ATTEMPTS });

  return (
    <div
      className={
        compact
          ? 'grid gap-1'
          : 'word-grid-container grid gap-1.5 sm:gap-2'
      }
      role="grid"
      aria-label="Word grid"
    >
      {rows.map((_, rowIndex) => {
        const isSubmitted = rowIndex < guesses.length;
        const isCurrent = rowIndex === guesses.length;
        const word = isSubmitted ? guesses[rowIndex] : isCurrent ? currentGuess : '';
        const evalRow = isSubmitted ? evaluations[rowIndex] : null;
        const isShaking = isCurrent && shakeRow;
        const isRevealing = rowIndex === revealingRow;
        const isBouncing = rowIndex === bounceRow;

        return (
          <div
            key={rowIndex}
            className={`grid grid-cols-5 ${compact ? 'gap-1' : 'gap-1.5 sm:gap-2'} ${
              isShaking ? 'animate-row-shake' : ''
            }`}
            role="row"
          >
            {Array.from({ length: WORD_LENGTH }).map((__, colIndex) => {
              const letter = word[colIndex] || '';
              let status = 'empty';
              if (isSubmitted && evalRow) {
                if (isRevealing && colIndex >= revealedCols) {
                  status = 'typing';
                } else {
                  status = evalRow[colIndex] || 'absent';
                }
              } else if (letter) {
                status = 'typing';
              }

              const animStyle = isRevealing
                ? { animationDelay: `${colIndex * REVEAL_STEP_MS}ms` }
                : isBouncing
                ? { animationDelay: `${colIndex * 70}ms` }
                : undefined;

              const animClass = isRevealing
                ? 'animate-tile-flip'
                : isBouncing
                ? 'animate-tile-bounce'
                : letter && isCurrent
                ? 'animate-tile-pop'
                : '';

              return (
                <div
                  key={colIndex}
                  style={{
                    ...(compact
                      ? {}
                      : { width: 'var(--tile-size)', height: 'var(--tile-size)' }),
                    ...animStyle,
                  }}
                  className={`flex items-center justify-center rounded-lg border-2 font-display font-bold uppercase select-none transition-colors duration-150 ${
                    compact
                      ? 'h-8 w-8 rounded-md text-xs sm:h-9 sm:w-9 sm:text-sm'
                      : 'text-xl sm:text-2xl'
                  } ${STATUS_STYLES[status]} ${animClass}`}
                  role="gridcell"
                >
                  {hideLetters ? (isSubmitted ? '•' : '') : letter}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
