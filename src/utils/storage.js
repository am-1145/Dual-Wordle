const STORAGE_KEY = 'word_duel_data_v1';

const createEmptyModeStats = () => ({
  played: 0,
  won: 0,
  currentStreak: 0,
  maxStreak: 0,
  distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 },
});

export const DEFAULT_STORE = {
  classic: createEmptyModeStats(),
  daily: {
    ...createEmptyModeStats(),
    lastCompletedDate: null,
    todayProgress: null, // { dateKey, guesses, status }
  },
  duel: {
    played: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    currentStreak: 0,
    maxStreak: 0,
  },
  preferences: {
    playerName: 'Player 1',
    privacyCurtain: true,
    theme: 'dark',
    aiTheme: 'Random',
  },
};

export function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STORE);
    const parsed = JSON.parse(raw);
    return {
      classic: {
        ...createEmptyModeStats(),
        ...(parsed.classic || {}),
        distribution: {
          ...createEmptyModeStats().distribution,
          ...(parsed.classic?.distribution || {}),
        },
      },
      daily: {
        ...createEmptyModeStats(),
        lastCompletedDate: null,
        todayProgress: null,
        ...(parsed.daily || {}),
        distribution: {
          ...createEmptyModeStats().distribution,
          ...(parsed.daily?.distribution || {}),
        },
      },
      duel: {
        ...DEFAULT_STORE.duel,
        ...(parsed.duel || {}),
      },
      preferences: {
        ...DEFAULT_STORE.preferences,
        ...(parsed.preferences || {}),
      },
    };
  } catch {
    return structuredClone(DEFAULT_STORE);
  }
}

export function saveStore(store) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function recordClassicResult(store, won, attempts) {
  const next = structuredClone(store);
  const s = next.classic;
  s.played += 1;
  if (won) {
    s.won += 1;
    s.currentStreak += 1;
    s.maxStreak = Math.max(s.maxStreak, s.currentStreak);
    if (attempts >= 1 && attempts <= 6) {
      s.distribution[attempts] = (s.distribution[attempts] || 0) + 1;
    }
  } else {
    s.currentStreak = 0;
  }
  saveStore(next);
  return next;
}

export function recordDailyResult(store, dateKey, won, attempts, guesses) {
  const next = structuredClone(store);
  const s = next.daily;
  // Prevent double-counting if already completed today
  if (s.lastCompletedDate !== dateKey) {
    s.played += 1;
    if (won) {
      s.won += 1;
      s.currentStreak += 1;
      s.maxStreak = Math.max(s.maxStreak, s.currentStreak);
      if (attempts >= 1 && attempts <= 6) {
        s.distribution[attempts] = (s.distribution[attempts] || 0) + 1;
      }
    } else {
      s.currentStreak = 0;
    }
    s.lastCompletedDate = dateKey;
  }
  s.todayProgress = {
    dateKey,
    guesses,
    status: won ? 'won' : 'lost',
  };
  saveStore(next);
  return next;
}

export function saveDailyInProgress(store, dateKey, guesses) {
  const next = structuredClone(store);
  next.daily.todayProgress = {
    dateKey,
    guesses,
    status: 'playing',
  };
  saveStore(next);
  return next;
}

export function recordDuelResult(store, outcome) {
  const next = structuredClone(store);
  const d = next.duel;
  d.played += 1;
  if (outcome === 'p1_win') {
    d.wins += 1;
    d.currentStreak += 1;
    d.maxStreak = Math.max(d.maxStreak, d.currentStreak);
  } else if (outcome === 'p2_win') {
    d.losses += 1;
    d.currentStreak = 0;
  } else {
    d.draws += 1;
  }
  saveStore(next);
  return next;
}

export function resetAllStats(store) {
  const next = {
    ...structuredClone(DEFAULT_STORE),
    preferences: { ...store.preferences },
  };
  saveStore(next);
  return next;
}
