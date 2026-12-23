import { useState } from 'react';
import { AI_THEMES, fetchGeminiWord } from '../utils/gemini.js';

export default function AISettingsModal({
  isOpen,
  onClose,
  preferences,
  onUpdatePreferences,
  showToast,
}) {
  const [aiTheme, setAiTheme] = useState(preferences.aiTheme || 'Random');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  if (!isOpen) return null;

  const handleSave = () => {
    onUpdatePreferences({ aiTheme });
    showToast(`AI Theme set to ${aiTheme}`);
    onClose();
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetchGeminiWord(aiTheme);
      setTestResult({
        ok: true,
        msg: `Gemini connected! Sample: ${res.word} — "${res.clue}"`,
      });
    } catch (err) {
      setTestResult({
        ok: false,
        msg: `${err.message}. Check GEMINI_API_KEY in .env / Netlify environment variables.`,
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-settings-title"
    >
      <div
        className="w-full max-w-md rounded-t-3xl border border-slate-800 bg-[#0f172a] p-5 shadow-2xl sm:rounded-2xl sm:p-6 animate-fade-up max-h-[88dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/20 text-base">
              ✨
            </span>
            <div>
              <h2 id="ai-settings-title" className="font-display text-lg font-bold text-white">
                Gemini AI Theme
              </h2>
              <p className="text-[11px] text-slate-400">
                API key &amp; model are configured server-side in .env
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="touch-key flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs text-slate-300">
            <code className="font-mono text-indigo-300">GEMINI_API_KEY</code> and{' '}
            <code className="font-mono text-indigo-300">GEMINI_MODEL</code> are read strictly
            from server-side <code className="font-mono text-indigo-300">.env</code> / Netlify
            Environment Variables.
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              AI Word Theme
            </label>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {AI_THEMES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setAiTheme(t)}
                  className={`touch-key rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
                    aiTheme === t
                      ? 'border-indigo-500 bg-indigo-500/20 text-indigo-200'
                      : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {testResult && (
            <div
              className={`rounded-xl border p-3 text-xs ${
                testResult.ok
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                  : 'border-rose-500/40 bg-rose-500/10 text-rose-300'
              }`}
            >
              {testResult.msg}
            </div>
          )}

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={handleTest}
              disabled={testing}
              className="touch-key flex-1 rounded-xl border border-slate-700 bg-slate-800 py-3 text-xs font-bold text-slate-200 transition hover:bg-slate-700 disabled:opacity-50"
            >
              {testing ? 'Testing...' : 'Test Endpoint'}
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="touch-key flex-1 rounded-xl bg-indigo-600 py-3 font-display text-xs font-bold text-white transition hover:bg-indigo-500 active:scale-[0.98]"
            >
              Save Theme
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
