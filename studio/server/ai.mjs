import { readContext, readSettings, readTextSafe, safeResolve } from './workspace.mjs';

async function buildSystemPrompt(rootDir, lang = 'sl') {
  const [{ raw: contextRaw }, rulesRaw, sourcesRaw] = await Promise.all([
    readContext(rootDir),
    readTextSafe(safeResolve(rootDir, '_sistem', 'RULES_REFERENCE.md')),
    readTextSafe(safeResolve(rootDir, '_sistem', 'SOURCES.md')),
  ]);

  return [
    'You are Diploma OS Studio Co-Pilot — a calm, rigorous academic thesis advisor.',
    lang === 'en'
      ? 'Respond in clear, scholarly English.'
      : 'Odgovarjaj v naravni, akademski slovenščini brez generičnih AI mašil.',
    'HARD ANTI-HALLUCINATION RULE: Never invent citations, authors, DOIs, or statistics. Only cite sources explicitly present in SOURCES.md or supplied by the user.',
    'Be direct, concrete, and concise.',
    '',
    '--- PROJECT CONTEXT ---',
    contextRaw.slice(0, 3000),
    '',
    '--- RULES SUMMARY ---',
    rulesRaw.slice(0, 1500),
    '',
    '--- VERIFIED SOURCES ---',
    sourcesRaw.slice(0, 2500),
  ].join('\n');
}

async function callProvider(settings, systemPrompt, userPrompt) {
  const apiKey = settings._rawApiKey;
  if (!apiKey) {
    return {
      mode: 'sync',
      text: null,
      readyPrompt: `${userPrompt}\n\n(Diploma OS context loaded automatically from _sistem/CONTEXT.md, RULES_REFERENCE.md, and SOURCES.md.)`,
    };
  }

  if (settings.provider === 'anthropic') {
    const model = settings.model || 'claude-sonnet-4-20250514';
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        max_tokens: 2048,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || `Anthropic API error (${res.status})`);
    const text = (data.content || []).map((b) => b.text || '').join('\n').trim();
    return { mode: 'anthropic', model, text };
  }

  if (settings.provider === 'gemini') {
    const model = settings.model || 'gemini-2.5-pro';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || `Gemini API error (${res.status})`);
    const text = (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('\n').trim();
    return { mode: 'gemini', model, text };
  }

  if (settings.provider === 'openai') {
    const model = settings.model || 'gpt-4.1';
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || `OpenAI API error (${res.status})`);
    const text = data.choices?.[0]?.message?.content?.trim() || '';
    return { mode: 'openai', model, text };
  }

  return { mode: 'sync', text: null, readyPrompt: userPrompt };
}

export async function runAiChat(rootDir, { message, chapterFile, chapterContent, lang }) {
  const settings = await readSettings(rootDir);
  const systemPrompt = await buildSystemPrompt(rootDir, lang);
  const userPrompt = [
    chapterFile ? `Active chapter: ${chapterFile}` : '',
    chapterContent ? `Excerpt:\n${chapterContent.slice(0, 3500)}` : '',
    '',
    `Student request: ${message}`,
  ]
    .filter(Boolean)
    .join('\n');

  return callProvider(settings, systemPrompt, userPrompt);
}

export async function runInlineRewrite(rootDir, { selectedText, action, customInstruction, chapterFile, lang }) {
  const settings = await readSettings(rootDir);
  const systemPrompt = await buildSystemPrompt(rootDir, lang);

  const actionInstructions = {
    academic: lang === 'en'
      ? 'Rewrite in clear, formal academic prose while preserving exact meaning and citations.'
      : 'Preoblikuj v jasen, formalen akademski slog v slovenščini, ohrani pomen in citate.',
    concise: lang === 'en'
      ? 'Tighten and shorten by ~25% without losing precision or arguments.'
      : 'Skrči za približno 25 % brez izgube vsebine ali argumentacije.',
    humanize: lang === 'en'
      ? 'Remove robotic AI phrases and make sentence cadence natural and scholarly.'
      : 'Odstrani generična AI mašila in naredi ritem stavkov naraven ter strokoven.',
    expand: lang === 'en'
      ? 'Expand with sharper analytical reasoning without inventing any new facts or citations.'
      : 'Poglobi analitično razlago brez izmišljevanja novih dejstev ali virov.',
    custom: customInstruction || 'Improve clarity and academic quality.',
  };

  const directive = actionInstructions[action] || actionInstructions.academic;
  const userPrompt = [
    `Chapter: ${chapterFile || 'Current draft'}`,
    `Task: ${directive}`,
    'Return ONLY the rewritten text — no preamble, no quotes, no commentary.',
    '',
    'Selected text:',
    selectedText,
  ].join('\n');

  return callProvider(settings, systemPrompt, userPrompt);
}
