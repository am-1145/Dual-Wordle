import Grid from '../components/Grid.jsx';
import Header from '../components/Header.jsx';

export default function MatchResultsScreen({
  result,
  onRematch,
  onNewDuel,
  onHome,
  onOpenStats,
}) {
  if (!result) return null;

  const {
    targetWord,
    p1Name,
    p2Name,
    p1Guesses,
    p2Guesses,
    p1Evaluations,
    p2Evaluations,
    outcome,
  } = result;

  const p1Solved = p1Guesses.includes(targetWord);
  const p2Solved = p2Guesses.includes(targetWord);

  const isDraw = outcome.status === 'draw';
  const winnerName =
    outcome.status === 'p1_win' ? p1Name : outcome.status === 'p2_win' ? p2Name : null;

  return (
    <div className="flex min-h-dvh flex-col bg-[#0b1120] text-slate-100">
      <Header
        title="Match Results"
        subtitle="Duel Complete"
        onBack={onHome}
        onOpenStats={onOpenStats}
      />

      <main className="safe-bottom mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 px-4 py-4 sm:py-6">
        {/* Outcome Banner */}
        <section
          className={`relative overflow-hidden rounded-2xl border p-5 text-center shadow-xl animate-fade-up ${
            isDraw
              ? 'border-amber-500/35 bg-gradient-to-br from-amber-500/15 via-slate-900 to-slate-900'
              : outcome.status === 'p1_win'
              ? 'border-emerald-500/40 bg-gradient-to-br from-emerald-500/15 via-slate-900 to-slate-900'
              : 'border-indigo-500/40 bg-gradient-to-br from-indigo-500/15 via-slate-900 to-slate-900'
          }`}
        >
          <div className="text-3xl">{isDraw ? '🤝' : '🏆'}</div>
          <h2 className="mt-1 font-display text-2xl font-bold text-white">
            {isDraw ? "It's a Draw!" : `${winnerName} Wins!`}
          </h2>
          <p className="mt-1 text-xs font-medium text-slate-300 sm:text-sm">
            {outcome.reason}
          </p>

          {/* Secret Word Reveal */}
          <div className="mt-4 flex flex-col items-center gap-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              Secret Word
            </span>
            <div className="flex gap-1.5">
              {targetWord.split('').map((ch, idx) => (
                <span
                  key={idx}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-400/50 bg-emerald-600 font-display text-base font-bold text-white shadow-sm"
                >
                  {ch}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Side-by-Side Board Reveal */}
        <section className="grid grid-cols-2 gap-2.5 sm:gap-4">
          {/* Player 1 */}
          <div
            className={`flex flex-col items-center rounded-2xl border p-3 sm:p-4 ${
              outcome.status === 'p1_win'
                ? 'border-emerald-500/50 bg-slate-900/90'
                : 'border-slate-800 bg-slate-900/70'
            }`}
          >
            <div className="mb-2.5 flex w-full items-center justify-between gap-1">
              <span className="truncate font-display text-xs font-bold text-white sm:text-sm">
                {p1Name}
              </span>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  p1Solved
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-rose-500/20 text-rose-300'
                }`}
              >
                {p1Solved ? `${p1Guesses.length}/6` : 'X/6'}
              </span>
            </div>
            <Grid guesses={p1Guesses} evaluations={p1Evaluations} compact />
          </div>

          {/* Player 2 */}
          <div
            className={`flex flex-col items-center rounded-2xl border p-3 sm:p-4 ${
              outcome.status === 'p2_win'
                ? 'border-emerald-500/50 bg-slate-900/90'
                : 'border-slate-800 bg-slate-900/70'
            }`}
          >
            <div className="mb-2.5 flex w-full items-center justify-between gap-1">
              <span className="truncate font-display text-xs font-bold text-white sm:text-sm">
                {p2Name}
              </span>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  p2Solved
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-rose-500/20 text-rose-300'
                }`}
              >
                {p2Solved ? `${p2Guesses.length}/6` : 'X/6'}
              </span>
            </div>
            <Grid guesses={p2Guesses} evaluations={p2Evaluations} compact />
          </div>
        </section>

        {/* Actions */}
        <section className="flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={onRematch}
            className="touch-key flex-1 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3.5 font-display text-sm font-bold text-white shadow-lg transition hover:from-emerald-500 hover:to-teal-500 active:scale-[0.98]"
          >
            Rematch
          </button>
          <button
            type="button"
            onClick={onNewDuel}
            className="touch-key flex-1 rounded-xl border border-slate-700 bg-slate-800 py-3.5 font-display text-sm font-bold text-slate-200 transition hover:bg-slate-700 active:scale-[0.98]"
          >
            Duel Lobby
          </button>
          <button
            type="button"
            onClick={onHome}
            className="touch-key flex-1 rounded-xl border border-slate-800 bg-slate-900 py-3.5 font-display text-sm font-semibold text-slate-400 transition hover:bg-slate-800 hover:text-white active:scale-[0.98]"
          >
            Home
          </button>
        </section>
      </main>
    </div>
  );
}
