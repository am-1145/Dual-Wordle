import { useState } from 'react';
import Header from '../components/Header.jsx';

export default function StatsScreen({ store, onResetStats, onBack, onOpenHelp }) {
  const [tab, setTab] = useState('classic'); // 'classic' | 'daily' | 'duel'
  const [confirmReset, setConfirmReset] = useState(false);

  const modeStats = tab === 'daily' ? store.daily : store.classic;
  const winRate =
    modeStats.played > 0 ? Math.round((modeStats.won / modeStats.played) * 100) : 0;

  const duel = store.duel;
  const duelWinRate =
    duel.played > 0 ? Math.round((duel.wins / duel.played) * 100) : 0;

  const distValues = Object.values(modeStats.distribution || {});
  const maxDist = Math.max(1, ...distValues);

  return (
    <div className="flex min-h-dvh flex-col bg-[#0b1120] text-slate-100">
      <Header
        title="Statistics"
        subtitle="Saved locally on this device"
        onBack={onBack}
        onOpenHelp={onOpenHelp}
      />

      <main className="safe-bottom mx-auto flex w-full max-w-xl flex-1 flex-col gap-4 px-4 py-4 sm:py-6">
        {/* Mode Filter Tabs */}
        <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-slate-800 bg-slate-900/70 p-1.5">
          {[
            { id: 'classic', label: 'Classic' },
            { id: 'daily', label: 'Daily' },
            { id: 'duel', label: '2P Duel' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`touch-key rounded-xl py-2.5 text-xs font-bold transition sm:text-sm ${
                tab === item.id
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab !== 'duel' ? (
          <>
            {/* KPI Grid */}
            <section className="grid grid-cols-4 gap-2">
              {[
                { label: 'Played', value: modeStats.played },
                { label: 'Win %', value: `${winRate}%` },
                { label: 'Streak', value: modeStats.currentStreak },
                { label: 'Best', value: modeStats.maxStreak },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/80 p-3 text-center"
                >
                  <span className="font-display text-xl font-bold text-white sm:text-2xl">
                    {stat.value}
                  </span>
                  <span className="mt-0.5 text-[11px] font-medium text-slate-400">
                    {stat.label}
                  </span>
                </div>
              ))}
            </section>

            {/* Guess Distribution */}
            <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 sm:p-5">
              <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-slate-300">
                Guess Distribution
              </h2>

              {modeStats.played === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-800 py-8 text-center text-xs text-slate-500">
                  No completed {tab} games yet. Play a round to see your distribution!
                </div>
              ) : (
                <div className="space-y-2">
                  {[1, 2, 3, 4, 5, 6].map((attempt) => {
                    const count = modeStats.distribution[attempt] || 0;
                    const widthPct = Math.max(8, Math.round((count / maxDist) * 100));
                    return (
                      <div key={attempt} className="flex items-center gap-2.5">
                        <span className="w-3 font-display text-xs font-bold text-slate-400">
                          {attempt}
                        </span>
                        <div className="flex-1">
                          <div
                            style={{ width: count > 0 ? `${widthPct}%` : '28px' }}
                            className={`flex h-7 items-center justify-end rounded-md px-2 text-xs font-bold transition-all duration-300 ${
                              count > 0
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {count}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        ) : (
          /* Duel Stats */
          <>
            <section className="grid grid-cols-4 gap-2">
              {[
                { label: 'Duels', value: duel.played },
                { label: 'Win %', value: `${duelWinRate}%` },
                { label: 'Streak', value: duel.currentStreak },
                { label: 'Best', value: duel.maxStreak },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/80 p-3 text-center"
                >
                  <span className="font-display text-xl font-bold text-white sm:text-2xl">
                    {stat.value}
                  </span>
                  <span className="mt-0.5 text-[11px] font-medium text-slate-400">
                    {stat.label}
                  </span>
                </div>
              ))}
            </section>

            <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 sm:p-5">
              <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-slate-300">
                Head-to-Head Record
              </h2>
              {duel.played === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-800 py-8 text-center text-xs text-slate-500">
                  No duels completed yet. Enter the 2P Arena to start your record!
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
                    <div className="font-display text-2xl font-bold text-emerald-400">
                      {duel.wins}
                    </div>
                    <div className="text-xs font-semibold text-slate-300">Wins</div>
                  </div>
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
                    <div className="font-display text-2xl font-bold text-amber-400">
                      {duel.draws}
                    </div>
                    <div className="text-xs font-semibold text-slate-300">Draws</div>
                  </div>
                  <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3">
                    <div className="font-display text-2xl font-bold text-rose-400">
                      {duel.losses}
                    </div>
                    <div className="text-xs font-semibold text-slate-300">Losses</div>
                  </div>
                </div>
              )}
            </section>
          </>
        )}

        {/* Reset Stats */}
        <div className="mt-auto pt-2">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="touch-key w-full rounded-xl border border-slate-800 bg-slate-900/60 py-3 text-xs font-semibold text-slate-400 transition hover:border-rose-500/40 hover:text-rose-300"
            >
              Reset All Statistics
            </button>
          ) : (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3">
              <span className="text-xs font-semibold text-rose-200">
                Clear all saved stats?
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="touch-key rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetStats();
                    setConfirmReset(false);
                  }}
                  className="touch-key rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-500"
                >
                  Confirm
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
