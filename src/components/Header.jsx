import { useAppSettings } from '../context/AppSettingsContext.jsx';

export default function Header({
  title = 'WORD DUEL',
  subtitle,
  onBack,
  onOpenHelp,
  onOpenStats,
  rightSlot,
}) {
  const { theme, onToggleTheme, onOpenAI, hasGeminiKey } = useAppSettings();

  return (
    <header className="safe-top safe-x shrink-0 border-b border-slate-800/80 bg-[#0b1120]/90 backdrop-blur-md">
      <div className="mx-auto flex h-13 max-w-2xl items-center justify-between gap-2 sm:h-14">
        <div className="flex min-w-0 items-center gap-2">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="touch-key flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/80 text-slate-300 transition hover:border-slate-700 hover:bg-slate-800 hover:text-white active:scale-95"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 font-display text-sm font-bold text-slate-950 shadow-md shadow-emerald-500/20">
              W
            </div>
          )}

          <div className="min-w-0">
            <h1 className="truncate font-display text-base font-bold tracking-wider text-white sm:text-lg">
              {title}
            </h1>
            {subtitle && (
              <p className="truncate text-[11px] font-medium text-slate-400">{subtitle}</p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {rightSlot}
          <button
            type="button"
            onClick={onOpenAI}
            aria-label="Gemini AI Word Settings"
            title={hasGeminiKey ? 'Gemini AI Connected' : 'Configure Gemini AI'}
            className={`touch-key flex h-9 w-9 items-center justify-center rounded-xl border transition active:scale-95 ${
              hasGeminiKey
                ? 'border-indigo-500/50 bg-indigo-500/15 text-indigo-400 hover:bg-indigo-500/25'
                : 'border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-700 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <span className="text-sm">✨</span>
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="touch-key flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/80 text-slate-300 transition hover:border-slate-700 hover:bg-slate-800 hover:text-white active:scale-95"
          >
            {theme === 'dark' ? (
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="4" />
                <path strokeLinecap="round" d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41" />
              </svg>
            ) : (
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
              </svg>
            )}
          </button>
          {onOpenStats && (
            <button
              type="button"
              onClick={onOpenStats}
              aria-label="Statistics"
              className="touch-key flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/80 text-slate-300 transition hover:border-slate-700 hover:bg-slate-800 hover:text-white active:scale-95"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 20h16M7 16v-5m5 5V6m5 10v-8" />
              </svg>
            </button>
          )}
          {onOpenHelp && (
            <button
              type="button"
              onClick={onOpenHelp}
              aria-label="How to play"
              className="touch-key flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/80 text-slate-300 transition hover:border-slate-700 hover:bg-slate-800 hover:text-white active:scale-95"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="9" />
                <path strokeLinecap="round" d="M9.5 9.5a2.5 2.5 0 014.5 1.5c0 1.5-2 2-2 3.5" />
                <circle cx="12" cy="17.5" r="0.75" fill="currentColor" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
