export const AI_THEMES = [
  'Random',
  'Nature',
  'Tech & Sci-Fi',
  'Food & Drink',
  'Space',
  'Music & Arts',
];

const clientPrefetchCache = new Map();
const inFlightPrefetch = new Map();

async function requestWordFromServer(theme, excludeWords) {
  const res = await fetch('/.netlify/functions/gemini-word', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ theme, excludeWords }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `AI endpoint error (${res.status})`);
  }

  const word = String(data.word || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z]/g, '');

  if (word.length !== 5) {
    throw new Error('AI returned an invalid word');
  }

  return {
    word,
    clue: String(data.clue || '').trim(),
    source: 'gemini',
  };
}

/**
 * Warms up a Gemini word in the background so the next user click is instant.
 */
export function prefetchGeminiWord(theme = 'Random', excludeWords = []) {
  if (clientPrefetchCache.has(theme) || inFlightPrefetch.has(theme)) return;

  const promise = requestWordFromServer(theme, excludeWords)
    .then((result) => {
      clientPrefetchCache.set(theme, result);
      return result;
    })
    .catch(() => null)
    .finally(() => {
      inFlightPrefetch.delete(theme);
    });

  inFlightPrefetch.set(theme, promise);
}

/**
 * Returns a prefetched Gemini word immediately if ready, or awaits an in-flight/new request.
 */
export async function fetchGeminiWord(theme = 'Random', excludeWords = []) {
  const cached = clientPrefetchCache.get(theme);
  if (cached && !excludeWords.includes(cached.word)) {
    clientPrefetchCache.delete(theme);
    // Warm up the next one in the background
    prefetchGeminiWord(theme, [...excludeWords, cached.word]);
    return cached;
  }

  const pending = inFlightPrefetch.get(theme);
  if (pending) {
    const res = await pending;
    if (res && !excludeWords.includes(res.word)) {
      clientPrefetchCache.delete(theme);
      prefetchGeminiWord(theme, [...excludeWords, res.word]);
      return res;
    }
  }

  const fresh = await requestWordFromServer(theme, excludeWords);
  prefetchGeminiWord(theme, [...excludeWords, fresh.word]);
  return fresh;
}
