let fallbackUntil = 0;
const FALLBACK_MODEL = 'gemini-3.5-flash';
const REQUEST_TIMEOUT_MS = 12000;

// In-memory batch cache per theme so subsequent AI word requests are instant
const themeCache = new Map();

export async function handler(event) {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'GEMINI_API_KEY is not configured on the server.' }),
    };
  }

  const configuredModel = process.env.GEMINI_MODEL || FALLBACK_MODEL;

  try {
    const body = JSON.parse(event.body || '{}');
    const theme = String(body.theme || 'Random').slice(0, 40);
    const excludeSet = new Set(
      Array.isArray(body.excludeWords)
        ? body.excludeWords.slice(-15).map((w) => String(w).toUpperCase())
        : []
    );

    // Return cached word immediately if available for this theme
    const cachedList = themeCache.get(theme) || [];
    const hitIndex = cachedList.findIndex((item) => !excludeSet.has(item.word));
    if (hitIndex !== -1) {
      const [picked] = cachedList.splice(hitIndex, 1);
      themeCache.set(theme, cachedList);
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          word: picked.word,
          clue: picked.clue,
          model: picked.model,
          source: 'gemini',
          cached: true,
        }),
      };
    }

    const avoidList = [...excludeSet].slice(-8).join(', ');
    const prompt = `Generate 5 different common 5-letter English words (A-Z only, no proper nouns). Theme: ${theme}.${
      avoidList ? ` Avoid: ${avoidList}.` : ''
    } Respond ONLY with JSON: {"items":[{"word":"APPLE","clue":"Crisp orchard fruit."}]}`;

    const endpointFor = (m) =>
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        m
      )}:generateContent`;

    const callGemini = async (m) =>
      fetch(`${endpointFor(m)}?key=${encodeURIComponent(apiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.9,
            responseMimeType: 'application/json',
          },
        }),
      });

    let activeModel =
      Date.now() < fallbackUntil ? FALLBACK_MODEL : configuredModel;
    let res;

    try {
      res = await callGemini(activeModel);
    } catch {
      res = { ok: false, status: 504 };
    }

    if (
      (!res.ok &&
        (res.status === 503 ||
          res.status === 429 ||
          res.status === 404 ||
          res.status === 504)) &&
      activeModel !== FALLBACK_MODEL
    ) {
      fallbackUntil = Date.now() + 10 * 60 * 1000;
      activeModel = FALLBACK_MODEL;
      res = await callGemini(activeModel);
    }

    if (!res.ok) {
      const errText = typeof res.text === 'function' ? await res.text().catch(() => '') : '';
      return {
        statusCode: res.status || 502,
        body: JSON.stringify({ error: `Gemini API error: ${errText.slice(0, 120)}` }),
      };
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = JSON.parse(rawText);
    const rawItems = Array.isArray(parsed.items) ? parsed.items : [parsed];

    const validItems = rawItems
      .map((item) => ({
        word: String(item?.word || '')
          .trim()
          .toUpperCase()
          .replace(/[^A-Z]/g, ''),
        clue: String(item?.clue || '').trim(),
        model: activeModel,
      }))
      .filter((item) => item.word.length === 5 && !excludeSet.has(item.word));

    if (validItems.length === 0) {
      return {
        statusCode: 502,
        body: JSON.stringify({ error: 'Gemini returned no valid 5-letter words' }),
      };
    }

    const [first, ...rest] = validItems;
    if (rest.length > 0) {
      themeCache.set(theme, rest);
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        word: first.word,
        clue: first.clue,
        model: activeModel,
        source: 'gemini',
      }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message || 'Internal server error' }),
    };
  }
}
