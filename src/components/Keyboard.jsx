const KEY_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK'],
];

const KEY_STYLES = {
  correct: 'bg-emerald-600 text-white border-emerald-500 shadow-sm shadow-emerald-950/40',
  present: 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm shadow-amber-950/40',
  absent: 'bg-slate-800/80 text-slate-500 border-slate-800',
  default: 'bg-slate-700/85 text-slate-100 border-slate-600/60 hover:bg-slate-600/90',
};

export default function Keyboard({ keyStates = {}, onKey, disabled = false }) {
  return (
    <div
      className="safe-bottom w-full max-w-lg mx-auto px-1.5 pt-1 pb-2 sm:px-2"
      role="group"
      aria-label="On-screen keyboard"
    >
      <div className="flex flex-col gap-1.5">
        {KEY_ROWS.map((row, rowIdx) => (
          <div
            key={rowIdx}
            className={`flex w-full justify-center gap-1 sm:gap-1.5 ${
              rowIdx === 1 ? 'px-3 sm:px-5' : ''
            }`}
          >
            {row.map((key) => {
              const isAction = key === 'ENTER' || key === 'BACK';
              const status = keyStates[key] || 'default';
              const styleClass = isAction
                ? 'bg-slate-600/90 text-slate-100 border-slate-500/60 hover:bg-slate-500/90 px-2 sm:px-3 text-[11px] sm:text-xs font-bold tracking-wide'
                : `${KEY_STYLES[status]} text-sm sm:text-base font-semibold`;

              return (
                <button
                  key={key}
                  type="button"
                  disabled={disabled}
                  onClick={() => onKey(key)}
                  aria-label={key === 'BACK' ? 'Backspace' : key}
                  className={`touch-key compact-landscape-key flex h-11 min-w-0 items-center justify-center rounded-lg border transition duration-100 active:scale-95 disabled:opacity-50 sm:h-12 ${
                    isAction ? 'flex-[1.45]' : 'flex-1'
                  } ${styleClass}`}
                >
                  {key === 'BACK' ? (
                    <svg
                      className="h-4 w-4 sm:h-5 sm:w-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.1"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l6.414 6.414a2 2 0 001.414.586H19a2 2 0 002-2V7a2 2 0 00-2-2h-8.172a2 2 0 00-1.414.586L3 12z"
                      />
                    </svg>
                  ) : (
                    key
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
