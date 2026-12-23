export default function HowToPlayModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="how-to-play-title"
    >
      <div
        className="w-full max-w-md rounded-t-3xl border border-slate-800 bg-[#0f172a] p-5 shadow-2xl sm:rounded-2xl sm:p-6 animate-fade-up max-h-[88dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 id="how-to-play-title" className="font-display text-lg font-bold text-white">
            How to Play
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="touch-key flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4 text-sm text-slate-300">
          <p>
            Guess the secret <strong>5-letter word</strong> in <strong>6 attempts</strong>. Each
            guess must be a valid English word.
          </p>

          <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-emerald-500 bg-emerald-600 font-display text-base font-bold text-white">
                W
              </div>
              <p className="text-xs sm:text-sm">
                <strong className="text-emerald-400">Green</strong> means the letter is in the word
                and in the <strong>correct spot</strong>.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-amber-500 bg-amber-500 font-display text-base font-bold text-slate-950">
                O
              </div>
              <p className="text-xs sm:text-sm">
                <strong className="text-amber-400">Yellow</strong> means the letter is in the word
                but in the <strong>wrong spot</strong>.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-slate-700 bg-slate-800 font-display text-base font-bold text-slate-300">
                R
              </div>
              <p className="text-xs sm:text-sm">
                <strong className="text-slate-200">Grey</strong> means the letter is{' '}
                <strong>not in the word</strong>.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-3.5">
            <h3 className="mb-1 font-display text-xs font-bold uppercase tracking-wider text-indigo-300">
              2-Player Duel Rules
            </h3>
            <ul className="list-disc space-y-1 pl-4 text-xs text-slate-300">
              <li>Both players race to solve the <strong>same secret word</strong>.</li>
              <li>Players take <strong>alternating turns</strong> on private boards.</li>
              <li>Fewest attempts wins. Equal attempts result in a <strong>Draw</strong>!</li>
            </ul>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full rounded-xl bg-emerald-600 py-3 font-display text-sm font-bold text-white transition hover:bg-emerald-500 active:scale-[0.98]"
        >
          Got It
        </button>
      </div>
    </div>
  );
}
