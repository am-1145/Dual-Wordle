import Header from '../components/Header.jsx';
import { getDailyNumber, getTodayKey } from '../data/words.js';

export default function HomeScreen({ store, onNavigate, onOpenHelp }) {
  const todayKey = getTodayKey();
  const dailyNumber = getDailyNumber();
  const dailyProgress = store.daily.todayProgress;
  const isDailyDone =
    dailyProgress &&
    dailyProgress.dateKey === todayKey &&
    (dailyProgress.status === 'won' || dailyProgress.status === 'lost');

  const classicWinRate =
    store.classic.played > 0
      ? Math.round((store.classic.won / store.classic.played) * 100)
      : 0;

  return (
    <div className="flex min-h-dvh flex-col bg-[#0b1120] text-slate-100">
      <Header
        title="WORD DUEL"
        subtitle="Tactical 5-Letter Word Arena"
        onOpenStats={() => onNavigate('stats')}
        onOpenHelp={onOpenHelp}
      />

      <main className="safe-bottom mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-4 px-4 py-5 sm:py-8">
        {/* Hero Wordmark Banner */}
        <section className="relative overflow-hidden rounded-2xl border border-slate-800/90 bg-gradient-to-br from-slate-900 via-[#0f172a] to-slate-900 p-5 shadow-xl">
          <div className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full bg-emerald-500/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-12 -left-12 h-36 w-36 rounded-full bg-amber-500/10 blur-2xl" />

          <div className="relative flex items-center justify-between gap-3">
            <div>
              <div className="mb-2 flex gap-1.5">
                {['W', 'O', 'R', 'D', 'S'].map((ch, i) => (
                  <span
                    key={ch}
                    className={`flex h-7 w-7 items-center justify-center rounded-md font-display text-xs font-bold sm:h-8 sm:w-8 sm:text-sm ${
                      i === 0 || i === 4
                        ? 'bg-emerald-600 text-white'
                        : i === 2
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300 border border-slate-700'
                    }`}
                  >
                    {ch}
                  </span>
                ))}
              </div>
              <h2 className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
                Outsmart. Outguess. Win.
              </h2>
              <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                Sharpen your vocabulary solo or challenge a rival head-to-head.
              </p>
            </div>
          </div>
        </section>

        {/* Mode Cards */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Daily Challenge */}
          <button
            type="button"
            onClick={() => onNavigate('daily')}
            className="touch-key group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-500/15 via-slate-900 to-slate-900 p-4 text-left shadow-lg transition hover:border-amber-400/60 active:scale-[0.98]"
          >
            <div className="flex w-full items-start justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                Daily #{dailyNumber}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  isDailyDone
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                {isDailyDone ? 'Completed' : 'Ready'}
              </span>
            </div>

            <div className="mt-4">
              <h3 className="font-display text-lg font-bold text-white group-hover:text-amber-200">
                Daily Challenge
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                One global-style puzzle per day. Keep your streak alive.
              </p>
            </div>

            <div className="mt-3 flex items-center justify-between text-xs font-semibold text-amber-300">
              <span>Streak: {store.daily.currentStreak}</span>
              <span className="transition-transform group-hover:translate-x-1">Play →</span>
            </div>
          </button>

          {/* 2 Player Duel */}
          <button
            type="button"
            onClick={() => onNavigate('duel-lobby')}
            className="touch-key group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-emerald-500/35 bg-gradient-to-br from-emerald-500/15 via-slate-900 to-slate-900 p-4 text-left shadow-lg transition hover:border-emerald-400/60 active:scale-[0.98]"
          >
            <div className="flex w-full items-start justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                2P Arena
              </span>
              <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-slate-300">
                {store.duel.wins}W · {store.duel.losses}L
              </span>
            </div>

            <div className="mt-4">
              <h3 className="font-display text-lg font-bold text-white group-hover:text-emerald-200">
                2 Player Duel
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                Create a room, join with a code, or match a rival.
              </p>
            </div>

            <div className="mt-3 flex items-center justify-between text-xs font-semibold text-emerald-300">
              <span>Alternating Turns</span>
              <span className="transition-transform group-hover:translate-x-1">Enter Lobby →</span>
            </div>
          </button>

          {/* Classic Wordle */}
          <button
            type="button"
            onClick={() => onNavigate('classic')}
            className="touch-key group flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-left shadow-md transition hover:border-slate-700 hover:bg-slate-900 active:scale-[0.98]"
          >
            <div className="flex w-full items-center justify-between">
              <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300">
                Unlimited
              </span>
              <span className="text-xs font-medium text-slate-400">5×6 Grid</span>
            </div>

            <div className="mt-4">
              <h3 className="font-display text-lg font-bold text-white">Classic Wordle</h3>
              <p className="mt-0.5 text-xs text-slate-400">
                Endless 5-letter puzzles to practice and set records.
              </p>
            </div>

            <div className="mt-3 flex items-center justify-between text-xs font-semibold text-slate-300">
              <span>Win Rate: {classicWinRate}%</span>
              <span className="transition-transform group-hover:translate-x-1">Play →</span>
            </div>
          </button>

          {/* Statistics */}
          <button
            type="button"
            onClick={() => onNavigate('stats')}
            className="touch-key group flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-left shadow-md transition hover:border-slate-700 hover:bg-slate-900 active:scale-[0.98]"
          >
            <div className="flex w-full items-center justify-between">
              <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300">
                Career
              </span>
              <span className="text-xs font-medium text-slate-400">LocalStorage</span>
            </div>

            <div className="mt-4">
              <h3 className="font-display text-lg font-bold text-white">Statistics</h3>
              <p className="mt-0.5 text-xs text-slate-400">
                Win rates, streaks, and guess distribution charts.
              </p>
            </div>

            <div className="mt-3 flex items-center justify-between text-xs font-semibold text-slate-300">
              <span>{store.classic.played + store.daily.played + store.duel.played} Games</span>
              <span className="transition-transform group-hover:translate-x-1">View →</span>
            </div>
          </button>
        </section>
      </main>
    </div>
  );
}
