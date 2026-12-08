const SCRIPT_MODELS = [
  'gemini-2.5-flash-lite',
  'gemini-2.5-flash',
  'gemini-2.0-flash',
];

async function generateNarrationScript(apiKey, fallbackScript) {
  const prompt = [
    'Write a punchy 15-second YouTube documentary narration script (32 to 40 words total) for Scene 1 of:',
    '"Animals That Break Normal Biology (And Shouldn\'t Exist)".',
    'Requirements:',
    '- First 2 seconds must be an immediate, gripping hook.',
    '- Escalate biological stakes by the end of the 15 seconds.',
    '- Output ONLY the spoken narration text, no stage directions, no markdown.',
  ].join('\n');

  for (const model of SCRIPT_MODELS) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        contents: [{parts: [{text: prompt}]}],
        generationConfig: {temperature: 0.7, maxOutputTokens: 120},
      }),
    });

    if (!res.ok) {
      const msg = await res.text();
      console.warn(`Script model ${model} returned ${res.status}: ${msg.slice(0, 160)}`);
      continue;
    }

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts
      ?.map((p) => p.text ?? '')
      .join(' ')
      .trim();

    if (text) {
      console.log(`Generated narration script using ${model}.`);
      return text;
    }
  }

  console.warn('All script models failed; using fallback script.');
  return fallbackScript;
}