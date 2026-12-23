let fallbackUntil = 0;
const FALLBACK_MODEL = 'gemini-3.5-flash';
const REQUEST_TIMEOUT_MS = 12000;

// In-memory batch cache per theme so subsequent AI word requests are instant
const themeCache = new Map();

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
  }

  const configuredModel = process.env.GEMINI_MODEL || FALLBACK_MODEL;

  try {
    const body =
      typeof req.body === 'string'
        ? JSON.parse(req.body || '{}')
        : req.body || {};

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
      return res.status(200).json({
        word: picked.word,
        clue: picked.clue,
        model: picked.model,
        source: 'gemini',
        cached: true,
      });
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
    let apiRes;

    try {
      apiRes = await callGemini(activeModel);
    } catch {
      apiRes = { ok: false, status: 504 };
    }

    if (
      (!apiRes.ok &&
        (apiRes.status === 503 ||
          apiRes.status === 429 ||
          apiRes.status === 404 ||
          apiRes.status === 504)) &&
      activeModel !== FALLBACK_MODEL
    ) {
      fallbackUntil = Date.now() + 10 * 60 * 1000;
      activeModel = FALLBACK_MODEL;
      apiRes = await callGemini(activeModel);
    }

    if (!apiRes.ok) {
      const errText =
        typeof apiRes.text === 'function' ? await apiRes.text().catch(() => '') : '';
      return res.status(apiRes.status || 502).json({
        error: `Gemini API error: ${errText.slice(0, 120)}`,
      });
    }

    const data = await apiRes.json();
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
      return res.status(502).json({ error: 'Gemini returned no valid 5-letter words' });
    }

    const [first, ...rest] = validItems;
    if (rest.length > 0) {
      themeCache.set(theme, rest);
    }

    return res.status(200).json({
      word: first.word,
      clue: first.clue,
      model: activeModel,
      source: 'gemini',
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
}
