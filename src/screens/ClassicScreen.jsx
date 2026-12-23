import { useCallback, useEffect, useMemo, useState } from 'react';
import Grid, { REVEAL_TOTAL_MS } from '../components/Grid.jsx';
import Header from '../components/Header.jsx';
import Keyboard from '../components/Keyboard.jsx';
import { getDailyNumber, getDailyWord, getTodayKey } from '../data/words.js';
import { fetchGeminiWord, prefetchGeminiWord } from '../utils/gemini.js';
import {
  evaluateGuess,
  getHintByType,
  getKeyboardStates,
  isValidWord,
  MAX_ATTEMPTS,
  pickRandomWord,
  WORD_LENGTH,
} from '../utils/gameLogic.js';

export default function ClassicScreen({
  mode = 'classic', // 'classic' | 'daily'
  store,
  onRecordClassic,
  onRecordDaily,
  onSaveDailyProgress,
  onBack,
  onOpenStats,
  onOpenHelp,
  showToast,
}) {
  const isDaily = mode === 'daily';
  const todayKey = useMemo(() => getTodayKey(), []);
  const dailyNumber = useMemo(() => getDailyNumber(), []);

  const initialDaily = useMemo(() => {
    if (!isDaily) return null;
    const saved = store.daily.todayProgress;
    if (saved && saved.dateKey === todayKey) {
      return saved;
    }
    return null;
  }, [isDaily, store.daily.todayProgress, todayKey]);

  const [targetWord, setTargetWord] = useState(() =>
    isDaily ? getDailyWord() : pickRandomWord()
  );
  const [guesses, setGuesses] = useState(() => initialDaily?.guesses || []);
  const [currentGuess, setCurrentGuess] = useState('');
  const [status, setStatus] = useState(() => initialDaily?.status || 'playing'); // 'playing' | 'won' | 'lost'
  const [shakeRow, setShakeRow] = useState(false);
  const [revealingRow, setRevealingRow] = useState(-1);
  const [bounceRow, setBounceRow] = useState(-1);
  const [isAnimating, setIsAnimating] = useState(false);
  const [hints, setHints] = useState({ vowel: null, consonant: null });
  const [aiWordInfo, setAiWordInfo] = useState(null); // { clue, theme } | null
  const [aiLoading, setAiLoading] = useState(false);

  // Prefetch a Gemini word in the background for Classic mode so clicking AI Word is instant
  useEffect(() => {
    if (isDaily) return;
    prefetchGeminiWord(store.preferences?.aiTheme || 'Random', [targetWord]);
  }, [isDaily, store.preferences?.aiTheme, targetWord]);

  const evaluations = useMemo(
    () => guesses.map((g) => evaluateGuess(g, targetWord)),
    [guesses, targetWord]
  );

  const keyStates = useMemo(
    () => getKeyboardStates(guesses, evaluations),
    [guesses, evaluations]
  );

  const triggerShake = useCallback(() => {
    setShakeRow(true);
    setTimeout(() => setShakeRow(false), 450);
  }, []);

  const handleNewClassicGame = useCallback(() => {
    if (isDaily) return;
    setTargetWord((prev) => pickRandomWord(prev));
    setGuesses([]);
    setCurrentGuess('');
    setStatus('playing');
    setRevealingRow(-1);
    setBounceRow(-1);
    setIsAnimating(false);
    setHints({ vowel: null, consonant: null });
    setAiWordInfo(null);
  }, [isDaily]);

  const handleNewAIWord = useCallback(async () => {
    if (isDaily) return;
    const activeTheme = store.preferences?.aiTheme || 'Random';
    setAiLoading(true);
    try {
      const res = await fetchGeminiWord(activeTheme, [targetWord]);
      setTargetWord(res.word);
      setAiWordInfo({ clue: res.clue, theme: activeTheme });
      setGuesses([]);
      setCurrentGuess('');
      setStatus('playing');
      setRevealingRow(-1);
      setBounceRow(-1);
      setIsAnimating(false);
      setHints({ vowel: null, consonant: null });
      showToast(`✨ Gemini word generated (${activeTheme})!`);
    } catch {
      showToast('AI endpoint unavailable — using local dictionary');
    } finally {
      setAiLoading(false);
    }
  }, [isDaily, store.preferences, targetWord, showToast]);

  const handleRevealHint = useCallback(
    (type) => {
      if (status !== 'playing' || isAnimating || hints[type]) return;
      const letter = getHintByType(targetWord, keyStates, type);
      if (!letter) {
        showToast(`No ${type} in this word`);
        return;
      }
      setHints((prev) => ({ ...prev, [type]: letter }));
      showToast(`${type === 'vowel' ? 'Vowel' : 'Consonant'} hint: ${letter}`);
    },
    [status, isAnimating, hints, targetWord, keyStates, showToast]
  );

  const submitGuess = useCallback(() => {
    if (status !== 'playing' || isAnimating) return;

    if (currentGuess.length < WORD_LENGTH) {
      triggerShake();
      showToast('Not enough letters');
      return;
    }

    if (!isValidWord(currentGuess) && currentGuess !== targetWord) {
      triggerShake();
      showToast('Not in word list');
      return;
    }

    const rowIndex = guesses.length;
    const nextGuesses = [...guesses, currentGuess];
    const isWin = currentGuess === targetWord;
    const isLoss = !isWin && nextGuesses.length >= MAX_ATTEMPTS;

    setGuesses(nextGuesses);
    setCurrentGuess('');
    setRevealingRow(rowIndex);
    setIsAnimating(true);

    if (isDaily && !isWin && !isLoss) {
      onSaveDailyProgress(todayKey, nextGuesses);
    }

    // Wait for staggered tile flip to complete
    setTimeout(() => {
      setRevealingRow(-1);
      setIsAnimating(false);

      if (isWin) {
        setStatus('won');
        setBounceRow(rowIndex);
        if (isDaily) {
          onRecordDaily(todayKey, true, nextGuesses.length, nextGuesses);
        } else {
          onRecordClassic(true, nextGuesses.length);
        }
        const praises = ['Genius!', 'Magnificent!', 'Impressive!', 'Splendid!', 'Great!', 'Phew!'];
        showToast(praises[rowIndex] || 'Solved!');
      } else if (isLoss) {
        setStatus('lost');
        if (isDaily) {
          onRecordDaily(todayKey, false, MAX_ATTEMPTS, nextGuesses);
        } else {
          onRecordClassic(false, MAX_ATTEMPTS);
        }
        showToast(`The word was ${targetWord}`);
      }
    }, REVEAL_TOTAL_MS);
  }, [
    status,
    isAnimating,
    currentGuess,
    guesses,
    targetWord,
    triggerShake,
    showToast,
    isDaily,
    todayKey,
    onSaveDailyProgress,
    onRecordDaily,
    onRecordClassic,
  ]);

  const handleKey = useCallback(
    (key) => {
      if (status !== 'playing' || isAnimating) return;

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
    [status, isAnimating, submitGuess, currentGuess.length]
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

  const handleShare = useCallback(async () => {
    const emojiRows = evaluations
      .map((row) =>
        row
          .map((s) => (s === 'correct' ? '🟩' : s === 'present' ? '🟨' : '⬛'))
          .join('')
      )
      .join('\n');
    const header = isDaily
      ? `WORD DUEL Daily #${dailyNumber} ${status === 'won' ? guesses.length : 'X'}/6`
      : `WORD DUEL Classic ${status === 'won' ? guesses.length : 'X'}/6`;
    const text = `${header}\n\n${emojiRows}`;

    try {
      await navigator.clipboard.writeText(text);
      showToast('Result copied to clipboard!');
    } catch {
      showToast('Could not copy result');
    }
  }, [evaluations, isDaily, dailyNumber, status, guesses.length, showToast]);

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#0b1120] text-slate-100">
      <Header
        title={isDaily ? `Daily #${dailyNumber}` : 'Classic Wordle'}
        subtitle={
          status === 'playing'
            ? `Attempt ${Math.min(guesses.length + 1, MAX_ATTEMPTS)} of ${MAX_ATTEMPTS}`
            : status === 'won'
            ? `Solved in ${guesses.length}/6`
            : `Word: ${targetWord}`
        }
        onBack={onBack}
        onOpenStats={onOpenStats}
        onOpenHelp={onOpenHelp}
      />

      {/* Main Board Area */}
      <main className="flex min-h-0 flex-1 flex-col items-center justify-center px-2 py-2">
        {/* AI Word Status / Generator Bar */}
        {!isDaily && status === 'playing' && (
          <div className="mb-1.5 flex flex-wrap items-center justify-center gap-1.5">
            {aiWordInfo ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-indigo-500/40 bg-indigo-500/15 px-3 py-1 text-[11px] font-semibold text-indigo-300 animate-fade-up">
                ✨ AI Word Generated ({aiWordInfo.theme})
              </span>
            ) : guesses.length === 0 ? (
              <button
                type="button"
                onClick={handleNewAIWord}
                disabled={aiLoading}
                className="touch-key rounded-full border border-indigo-500/40 bg-indigo-500/15 px-3 py-1 text-[11px] font-semibold text-indigo-300 transition hover:bg-indigo-500/25 disabled:opacity-50"
              >
                {aiLoading
                  ? 'Generating Gemini word...'
                  : `✨ Generate ${store.preferences?.aiTheme || 'Random'} AI Word`}
              </button>
            ) : null}
          </div>
        )}

        {/* Two Hint Options: Reveal Vowel & Reveal Consonant (no position shown) */}
        <div className="mb-2 flex flex-wrap items-center justify-center gap-1.5">
          <button
            type="button"
            onClick={() => handleRevealHint('vowel')}
            disabled={status !== 'playing' || Boolean(hints.vowel)}
            className={`touch-key rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
              hints.vowel
                ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                : 'border-slate-700 bg-slate-900/80 text-slate-300 hover:border-emerald-500/40 hover:text-emerald-300 disabled:opacity-45'
            }`}
          >
            {hints.vowel ? `Vowel: ${hints.vowel}` : '💡 Reveal Vowel'}
          </button>
          <button
            type="button"
            onClick={() => handleRevealHint('consonant')}
            disabled={status !== 'playing' || Boolean(hints.consonant)}
            className={`touch-key rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
              hints.consonant
                ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                : 'border-slate-700 bg-slate-900/80 text-slate-300 hover:border-amber-500/40 hover:text-amber-300 disabled:opacity-45'
            }`}
          >
            {hints.consonant ? `Consonant: ${hints.consonant}` : '💡 Reveal Consonant'}
          </button>
        </div>

        <Grid
          guesses={guesses}
          evaluations={evaluations}
          currentGuess={currentGuess}
          shakeRow={shakeRow}
          revealingRow={revealingRow}
          bounceRow={bounceRow}
        />

        {/* End-of-game Action Strip */}
        {status !== 'playing' && (
          <div className="mt-3 flex w-full max-w-sm flex-col items-center gap-2 rounded-2xl border border-slate-800 bg-slate-900/90 px-4 py-3 text-center shadow-xl animate-fade-up">
            <div className="flex items-center gap-2">
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                  status === 'won'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-rose-500/20 text-rose-300'
                }`}
              >
                {status === 'won' ? 'Victory' : 'Out of Tries'}
              </span>
              <span className="font-display text-sm font-bold tracking-wider text-white">
                {targetWord}
              </span>
            </div>

            {aiWordInfo && (
              <div className="space-y-0.5">
                <p className="text-[11px] font-semibold text-indigo-300">
                  ✨ Generated by Gemini ({aiWordInfo.theme})
                </p>
                {aiWordInfo.clue && (
                  <p className="text-[11px] italic text-slate-300">
                    &ldquo;{aiWordInfo.clue}&rdquo;
                  </p>
                )}
              </div>
            )}

            <div className="flex w-full gap-2">
              <button
                type="button"
                onClick={handleShare}
                className="touch-key flex-1 rounded-xl border border-slate-700 bg-slate-800 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-700 active:scale-95"
              >
                Share Grid
              </button>
              {isDaily ? (
                <button
                  type="button"
                  onClick={onOpenStats}
                  className="touch-key flex-1 rounded-xl bg-amber-500 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-400 active:scale-95"
                >
                  View Stats
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleNewClassicGame}
                    className="touch-key flex-1 rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white transition hover:bg-emerald-500 active:scale-95"
                  >
                    Play Again
                  </button>
                  <button
                    type="button"
                    onClick={handleNewAIWord}
                    disabled={aiLoading}
                    className="touch-key flex-1 rounded-xl bg-indigo-600 py-2 text-xs font-bold text-white transition hover:bg-indigo-500 disabled:opacity-50 active:scale-95"
                  >
                    {aiLoading ? '...' : '✨ AI Word'}
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Keyboard */}
      <Keyboard
        keyStates={keyStates}
        onKey={handleKey}
        disabled={status !== 'playing'}
      />
    </div>
  );
}
