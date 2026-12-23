import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AISettingsModal from './components/AISettingsModal.jsx';
import HowToPlayModal from './components/HowToPlayModal.jsx';
import Toast from './components/Toast.jsx';
import { AppSettingsContext } from './context/AppSettingsContext.jsx';
import ClassicScreen from './screens/ClassicScreen.jsx';
import DuelGameScreen from './screens/DuelGameScreen.jsx';
import DuelLobbyScreen from './screens/DuelLobbyScreen.jsx';
import HomeScreen from './screens/HomeScreen.jsx';
import MatchResultsScreen from './screens/MatchResultsScreen.jsx';
import StatsScreen from './screens/StatsScreen.jsx';
import {
  loadStore,
  recordClassicResult,
  recordDailyResult,
  recordDuelResult,
  resetAllStats,
  saveDailyInProgress,
  saveStore,
} from './utils/storage.js';

export default function App() {
  const [screen, setScreen] = useState('home');
  const [store, setStore] = useState(() => loadStore());
  const [duelConfig, setDuelConfig] = useState(null);
  const [duelSessionId, setDuelSessionId] = useState(0);
  const [matchResult, setMatchResult] = useState(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [toast, setToast] = useState('');
  const toastTimerRef = useRef(null);

  const theme = store.preferences?.theme || 'dark';

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
    }
  }, [theme]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast('');
    }, 2200);
  }, []);

  const handleUpdatePreferences = useCallback((partialPrefs) => {
    setStore((prev) => {
      const next = {
        ...prev,
        preferences: { ...prev.preferences, ...partialPrefs },
      };
      saveStore(next);
      return next;
    });
  }, []);

  const handleRecordClassic = useCallback((won, attempts) => {
    setStore((prev) => recordClassicResult(prev, won, attempts));
  }, []);

  const handleRecordDaily = useCallback((dateKey, won, attempts, guesses) => {
    setStore((prev) => recordDailyResult(prev, dateKey, won, attempts, guesses));
  }, []);

  const handleSaveDailyProgress = useCallback((dateKey, guesses) => {
    setStore((prev) => saveDailyInProgress(prev, dateKey, guesses));
  }, []);

  const handleStartDuel = useCallback((config) => {
    setDuelConfig(config);
    setDuelSessionId((id) => id + 1);
    setScreen('duel-game');
  }, []);

  const handleMatchComplete = useCallback((result) => {
    setMatchResult(result);
    setStore((prev) => recordDuelResult(prev, result.outcome.status));
    setScreen('match-results');
  }, []);

  const handleRematch = useCallback(() => {
    if (!duelConfig) {
      setScreen('duel-lobby');
      return;
    }
    setDuelSessionId((id) => id + 1);
    setScreen('duel-game');
  }, [duelConfig]);

  const handleResetStats = useCallback(() => {
    setStore((prev) => resetAllStats(prev));
    showToast('Statistics reset');
  }, [showToast]);

  const handleToggleTheme = useCallback(() => {
    handleUpdatePreferences({ theme: theme === 'dark' ? 'light' : 'dark' });
  }, [handleUpdatePreferences, theme]);

  const settingsCtxValue = useMemo(
    () => ({
      theme,
      onToggleTheme: handleToggleTheme,
      onOpenAI: () => setAiOpen(true),
      hasGeminiKey: true,
    }),
    [theme, handleToggleTheme]
  );

  return (
    <AppSettingsContext.Provider value={settingsCtxValue}>
      <div className="min-h-dvh w-full max-w-full overflow-x-hidden bg-[#0b1120]">
      <Toast message={toast} />

      {screen === 'home' && (
        <HomeScreen
          store={store}
          onNavigate={setScreen}
          onOpenHelp={() => setHelpOpen(true)}
        />
      )}

      {(screen === 'classic' || screen === 'daily') && (
        <ClassicScreen
          key={screen}
          mode={screen}
          store={store}
          onRecordClassic={handleRecordClassic}
          onRecordDaily={handleRecordDaily}
          onSaveDailyProgress={handleSaveDailyProgress}
          onBack={() => setScreen('home')}
          onOpenStats={() => setScreen('stats')}
          onOpenHelp={() => setHelpOpen(true)}
          showToast={showToast}
        />
      )}

      {screen === 'duel-lobby' && (
        <DuelLobbyScreen
          store={store}
          onUpdatePreferences={handleUpdatePreferences}
          onStartDuel={handleStartDuel}
          onBack={() => setScreen('home')}
          onOpenHelp={() => setHelpOpen(true)}
          showToast={showToast}
        />
      )}

      {screen === 'duel-game' && duelConfig && (
        <DuelGameScreen
          key={duelSessionId}
          config={duelConfig}
          onMatchComplete={handleMatchComplete}
          onBack={() => setScreen('duel-lobby')}
          onOpenHelp={() => setHelpOpen(true)}
          showToast={showToast}
        />
      )}

      {screen === 'match-results' && (
        <MatchResultsScreen
          result={matchResult}
          onRematch={handleRematch}
          onNewDuel={() => setScreen('duel-lobby')}
          onHome={() => setScreen('home')}
          onOpenStats={() => setScreen('stats')}
        />
      )}

      {screen === 'stats' && (
        <StatsScreen
          store={store}
          onResetStats={handleResetStats}
          onBack={() => setScreen('home')}
          onOpenHelp={() => setHelpOpen(true)}
        />
      )}

      <HowToPlayModal isOpen={helpOpen} onClose={() => setHelpOpen(false)} />
      <AISettingsModal
        isOpen={aiOpen}
        onClose={() => setAiOpen(false)}
        preferences={store.preferences}
        onUpdatePreferences={handleUpdatePreferences}
        showToast={showToast}
      />
    </div>
    </AppSettingsContext.Provider>
  );
}
