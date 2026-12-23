import { useCallback, useEffect, useMemo, useState } from 'react';
import Grid, { REVEAL_TOTAL_MS } from '../components/Grid.jsx';
import Header from '../components/Header.jsx';
import Keyboard from '../components/Keyboard.jsx';
import {
  evaluateGuess,
  generateBotGuess,
  getHintByType,
  getKeyboardStates,
  getNextDuelTurn,
  isValidWord,
  MAX_ATTEMPTS,
  pickRandomWord,
  resolveDuelOutcome,
  resolveSequentialDuelOutcome,
  WORD_LENGTH,
} from '../utils/gameLogic.js';

export default function DuelGameScreen({
  config, // { roomCode, p1Name, p2Name, isBot, privacyCurtain, modeLabel }
  onMatchComplete,
  onBack,
  onOpenHelp,
  showToast,
}) {
  const [targetWord] = useState(() => pickRandomWord());

  const [p1Guesses, setP1Guesses] = useState([]);
  const [p2Guesses, setP2Guesses] = useState([]);
  const [p1Hints, setP1Hints] = useState({ vowel: null, consonant: null });
  const [p2Hints, setP2Hints] = useState({ vowel: null, consonant: null });
  const [currentGuess, setCurrentGuess] = useState('');
  const [activePlayer, setActivePlayer] = useState(1); // 1 | 2
  const [handoffPending, setHandoffPending] = useState(false);

  const [shakeRow, setShakeRow] = useState(false);
  const [revealingRow, setRevealingRow] = useState(-1);
  const [isAnimating, setIsAnimating] = useState(false);
  const isBotThinking = Boolean(config.isBot && activePlayer === 2 && !isAnimating);

  const p1Evaluations = useMemo(
    () => p1Guesses.map((g) => evaluateGuess(g, targetWord)),
    [p1Guesses, targetWord]
  );
  const p2Evaluations = useMemo(
    () => p2Guesses.map((g) => evaluateGuess(g, targetWord)),
    [p2Guesses, targetWord]
  );

  const p1Solved = p1Guesses.includes(targetWord);
  const p2Solved = p2Guesses.includes(targetWord);

  const activeGuesses = activePlayer === 1 ? p1Guesses : p2Guesses;
  const activeEvaluations = activePlayer === 1 ? p1Evaluations : p2Evaluations;
  const activeHints = activePlayer === 1 ? p1Hints : p2Hints;
  const activeKeyStates = useMemo(
    () => getKeyboardStates(activeGuesses, activeEvaluations),
    [activeGuesses, activeEvaluations]
  );

  const handleRevealHint = useCallback(
    (type) => {
      if (isAnimating || handoffPending || isBotThinking) return;
      if (config.isBot && activePlayer === 2) return;
      if (activeHints[type]) return;

      const letter = getHintByType(targetWord, activeKeyStates, type);
      if (!letter) {
        showToast(`No ${type} in this word`);
        return;
      }

      const setter = activePlayer === 1 ? setP1Hints : setP2Hints;
      setter((prev) => ({ ...prev, [type]: letter }));
      showToast(`${type === 'vowel' ? 'Vowel' : 'Consonant'} hint: ${letter}`);
    },
    [
      isAnimating,
      handoffPending,
      isBotThinking,
      config.isBot,
      activePlayer,
      activeHints,
      targetWord,
      activeKeyStates,
      showToast,
    ]
  );

  const triggerShake = useCallback(() => {
    setShakeRow(true);
    setTimeout(() => setShakeRow(false), 450);
  }, []);

  const finalizeTurn = useCallback(
    (nextP1Guesses, nextP2Guesses) => {
      const p1State = {
        guesses: nextP1Guesses,
        solved: nextP1Guesses.includes(targetWord),
      };
      const p2State = {
        guesses: nextP2Guesses,
        solved: nextP2Guesses.includes(targetWord),
      };

      const isSequential = config.turnMode === 'sequential';
      const outcome = isSequential
        ? resolveSequentialDuelOutcome(p1State, p2State)
        : resolveDuelOutcome(p1State, p2State);

      if (outcome.status !== 'ongoing') {
        setTimeout(() => {
          onMatchComplete({
            targetWord,
            p1Name: config.p1Name,
            p2Name: config.p2Name,
            p1Guesses: nextP1Guesses,
            p2Guesses: nextP2Guesses,
            p1Evaluations: nextP1Guesses.map((g) => evaluateGuess(g, targetWord)),
            p2Evaluations: nextP2Guesses.map((g) => evaluateGuess(g, targetWord)),
            outcome,
            config,
          });
        }, 450);
        return;
      }

      const nextTurn = isSequential
        ? p1State.solved || p1State.guesses.length >= MAX_ATTEMPTS
          ? 2
          : 1
        : getNextDuelTurn(p1State, p2State);

      setActivePlayer(nextTurn);
      if (!config.isBot && config.privacyCurtain && nextTurn !== activePlayer) {
        setHandoffPending(true);
      }
    },
    [targetWord, onMatchComplete, config, activePlayer]
  );

  const submitGuess = useCallback(() => {
    if (isAnimating || handoffPending || isBotThinking) return;
    if (config.isBot && activePlayer === 2) return;

    if (currentGuess.length < WORD_LENGTH) {
      triggerShake();
      showToast('Not enough letters');
      return;
    }

    if (!isValidWord(currentGuess)) {
      triggerShake();
      showToast('Not in word list');
      return;
    }

    const rowIndex = activePlayer === 1 ? p1Guesses.length : p2Guesses.length;
    const nextP1 = activePlayer === 1 ? [...p1Guesses, currentGuess] : p1Guesses;
    const nextP2 = activePlayer === 2 ? [...p2Guesses, currentGuess] : p2Guesses;

    if (activePlayer === 1) {
      setP1Guesses(nextP1);
    } else {
      setP2Guesses(nextP2);
    }

    setCurrentGuess('');
    setRevealingRow(rowIndex);
    setIsAnimating(true);

    setTimeout(() => {
      setRevealingRow(-1);
      setIsAnimating(false);
      finalizeTurn(nextP1, nextP2);
    }, REVEAL_TOTAL_MS);
  }, [
    isAnimating,
    handoffPending,
    isBotThinking,
    config.isBot,
    activePlayer,
    currentGuess,
    triggerShake,
    showToast,
    p1Guesses,
    p2Guesses,
    finalizeTurn,
  ]);

  // Simulated Rival (Bot) turn handler
  useEffect(() => {
    if (!config.isBot || activePlayer !== 2 || isAnimating) return;

    const thinkTimer = setTimeout(() => {
      const botWord = generateBotGuess(targetWord, p2Guesses, p2Evaluations);
      const nextP2 = [...p2Guesses, botWord];
      setP2Guesses(nextP2);
      finalizeTurn(p1Guesses, nextP2);
    }, 850);

    return () => clearTimeout(thinkTimer);
  }, [
    config.isBot,
    activePlayer,
    isAnimating,
    targetWord,
    p1Guesses,
    p2Guesses,
    p2Evaluations,
    finalizeTurn,
  ]);

  const handleKey = useCallback(
    (key) => {
      if (isAnimating || handoffPending || isBotThinking) return;
      if (config.isBot && activePlayer === 2) return;

      if (key === 'ENTER') {
        submitGuess();
        return;
      }

      if (key === 'BACK' || key === 'BACKSPACE') {
        setCurrentGuess((prev) => prev.slice(0, -1));
        return;
      }

      if (/^[A-Z]$/.test(key) && currentGuess.length < WORD_LENGTH) {
        setCurrentGuess((prev) => prev + key);
      }
    },
    [
      isAnimating,
      handoffPending,
      isBotThinking,
      config.isBot,
      activePlayer,
      submitGuess,
      currentGuess.length,
    ]
  );

  // Physical keyboard support
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        handleKey('ENTER');
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleKey('BACK');
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        handleKey(e.key.toUpperCase());
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleKey]);

  const activeName = activePlayer === 1 ? config.p1Name : config.p2Name;

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#0b1120] text-slate-100">
      <Header
        title="WORD DUEL"
        subtitle={`${config.modeLabel || `Room ${config.roomCode}`} · ${
          config.turnMode === 'sequential' ? 'Full Round' : 'Alternating'
        }`}
        onBack={onBack}
        onOpenHelp={onOpenHelp}
      />

      {/* Two-Player Duel HUD (Private — never exposes opponent letters) */}
      <div className="mx-auto w-full max-w-xl shrink-0 px-3 pt-2">
        <div className="grid grid-cols-2 gap-2">
          {/* Player 1 Card */}
          <div
            className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 transition ${
              activePlayer === 1
                ? 'border-emerald-500/70 bg-emerald-500/10 shadow-md shadow-emerald-950/40'
                : 'border-slate-800 bg-slate-900/70 opacity-80'
            }`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                {activePlayer === 1 && (
                  <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-emerald-400" />
                )}
                <span className="truncate font-display text-xs font-bold text-white sm:text-sm">
                  {config.p1Name}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {p1Solved ? 'Solved!' : `${p1Guesses.length}/${MAX_ATTEMPTS} guesses`}
              </p>
            </div>
            <span
              className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                activePlayer === 1
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {activePlayer === 1 ? 'Turn' : 'Wait'}
            </span>
          </div>

          {/* Player 2 Card */}
          <div
            className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 transition ${
              activePlayer === 2
                ? 'border-amber-500/70 bg-amber-500/10 shadow-md shadow-amber-950/40'
                : 'border-slate-800 bg-slate-900/70 opacity-80'
            }`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                {activePlayer === 2 && (
                  <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-amber-400" />
                )}
                <span className="truncate font-display text-xs font-bold text-white sm:text-sm">
                  {config.p2Name}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {p2Solved
                  ? 'Solved!'
                  : isBotThinking
                  ? 'Thinking...'
                  : `${p2Guesses.length}/${MAX_ATTEMPTS} guesses`}
              </p>
            </div>
            <span
              className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                activePlayer === 2
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {activePlayer === 2 ? 'Turn' : 'Wait'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Board Area */}
      <main className="relative flex min-h-0 flex-1 flex-col items-center justify-center px-2 py-1.5">
        {handoffPending ? (
          <div className="flex w-full max-w-sm flex-col items-center gap-4 rounded-2xl border border-slate-800 bg-slate-900/95 p-6 text-center shadow-2xl animate-fade-up">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-800 text-2xl">
              🔒
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Privacy Screen
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-white">
                Pass to {activeName}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Boards are kept private so neither player sees the other&apos;s guesses.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setHandoffPending(false)}
              className="touch-key w-full rounded-xl bg-emerald-600 py-3 font-display text-sm font-bold text-white transition hover:bg-emerald-500 active:scale-[0.98]"
            >
              Ready, Reveal My Board
            </button>
          </div>
        ) : config.isBot && activePlayer === 2 ? (
          /* Keep Player 1's board visible while bot thinks, never showing bot's letters */
          <div className="flex flex-col items-center gap-2">
            <Grid
              guesses={p1Guesses}
              evaluations={p1Evaluations}
              currentGuess=""
              shakeRow={false}
              revealingRow={-1}
            />
            <div className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold text-amber-300 animate-pulse">
              {config.p2Name} is making a guess...
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <div className="mb-1.5 flex flex-wrap items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={() => handleRevealHint('vowel')}
                disabled={Boolean(activeHints.vowel)}
                className={`touch-key rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                  activeHints.vowel
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                    : 'border-slate-700 bg-slate-900/80 text-slate-300 hover:border-emerald-500/40 hover:text-emerald-300 disabled:opacity-45'
                }`}
              >
                {activeHints.vowel ? `Vowel: ${activeHints.vowel}` : '💡 Reveal Vowel'}
              </button>
              <button
                type="button"
                onClick={() => handleRevealHint('consonant')}
                disabled={Boolean(activeHints.consonant)}
                className={`touch-key rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                  activeHints.consonant
                    ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                    : 'border-slate-700 bg-slate-900/80 text-slate-300 hover:border-amber-500/40 hover:text-amber-300 disabled:opacity-45'
                }`}
              >
                {activeHints.consonant
                  ? `Consonant: ${activeHints.consonant}`
                  : '💡 Reveal Consonant'}
              </button>
            </div>
            <Grid
              guesses={activeGuesses}
              evaluations={activeEvaluations}
              currentGuess={currentGuess}
              shakeRow={shakeRow}
              revealingRow={revealingRow}
            />
          </div>
        )}
      </main>

      <Keyboard
        keyStates={activeKeyStates}
        onKey={handleKey}
        disabled={handoffPending || isBotThinking || (config.isBot && activePlayer === 2)}
      />
    </div>
  );
}
